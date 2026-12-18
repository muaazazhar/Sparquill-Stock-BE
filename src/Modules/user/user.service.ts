import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';
import { RoleService } from 'src/Modules/role/role.service';
import { AuthService } from '../../auth/auth.service';
import { OrganizationService } from 'src/Modules/organization/organization.service';
import { PhotoService } from '../photo/photo.service';
import { DepartmentService } from '../department/department.service';
import * as otpGenerator from 'otp-generator';
import {
  assertFound,
  assertOrgAccess,
  assertSelfOrElevated,
  AuthUser,
} from 'src/common/access.util';
import { MailService } from 'src/mail/mail.service';

const OTP_TTL_MS = 10 * 60 * 1000;

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private repo: Repository<User>,
    private roleService: RoleService,
    private authService: AuthService,
    private orgService: OrganizationService,
    private photoService: PhotoService,
    private dprtService: DepartmentService,
    private mailService: MailService,
  ) {}

  async create(userData: CreateUserDto, logInUser: any) {
    try {
      const searchRole = logInUser.role === 'superadmin' ? 'admin' : 'employee';
      const role = await this.roleService.findOne(searchRole);
      const temporaryPassword = userData.password;

      if (userData.privateEmail) {
        await this.mailService.sendWelcomeAccount({
          to: userData.privateEmail,
          name: userData.name,
          loginEmail: userData.email,
          temporaryPassword,
        });
      }

      userData.password = await this.hashPassword(userData.password);

      const user = this.repo.create({ ...userData, role });

      if (userData.image) {
        const photo = await this.photoService.create({ image: userData.image });
        user.photo = photo;
      }

      switch (logInUser.role) {
        case 'superadmin': {
          const adminOrg = await this.orgService.findOne(
            userData.organizationId,
          );
          user.organization = adminOrg;
          break;
        }
        case 'admin': {
          const employeeOrg = await this.orgService.findOne(
            logInUser.organizationId,
          );
          const department = await this.dprtService.findOne(
            userData.departmentId,
          );
          user.organization = employeeOrg;
          user.department = department;
          break;
        }
        default:
          break;
      }

      return this.repo.save(user);
    } catch (err) {
      if (err.code === '23505')
        throw new ConflictException('Email already registered');
      throw err;
    }
  }

  async findAll(search: string, select: string, user: any) {
    const searchRole = await this.roleService.getIdByRole(user.role);
    if (!search && !select) {
      return this.repo.find({
        relations: ['organization', 'department', 'role', 'photo'],
        where: { role: { id: searchRole } },
      });
    } else {
      const users = search
        ? await this.repo
            .createQueryBuilder('user')
            .leftJoinAndSelect('user.organization', 'organization')
            .leftJoinAndSelect('user.department', 'department')
            .leftJoinAndSelect('user.role', 'role')
            .leftJoinAndSelect('user.photo', 'photo')
            .where('LOWER(user.name) LIKE :search AND user.role = :role', {
              search: `%${search.toLowerCase()}%`,
              role: searchRole,
            })
            .orWhere('LOWER(user.email) LIKE :search AND user.role = :role', {
              search: `%${search.toLowerCase()}%`,
              role: searchRole,
            })
            .orWhere(
              'LOWER(organization.name) LIKE :search AND user.role = :role',
              { search: `%${search.toLowerCase()}%`, role: searchRole },
            )
            .orWhere(
              'LOWER(department.name) LIKE :search AND user.role = :role',
              { search: `%${search.toLowerCase()}%`, role: searchRole },
            )
            .getMany()
        : user.role === 'superadmin'
        ? await this.repo.find({
            relations: ['organization', 'department', 'role', 'photo'],
            where: { organization: { name: select }, role: { id: searchRole } },
          })
        : await this.repo.find({
            relations: ['department', 'role', 'photo'],
            where: { department: { name: select }, role: { id: searchRole } },
          });
      return users;
    }
  }

  async findOne(id: number, authUser?: AuthUser) {
    const user = await this.repo.findOne({
      where: { id },
      relations: [
        'role',
        'organization',
        'photo',
        'department',
        'organization.photo',
        'item',
        'request',
        'request.user',
        'request.item',
        'request.item.category',
        'request.item.category.parent',
        'item.category',
        'item.category.parent',
        'item.assigned_to',
        'item.assigned_by',
      ],
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (authUser) {
      assertSelfOrElevated(authUser, user.id);
      if (authUser.role === 'admin') {
        assertOrgAccess(authUser, user.organization?.id, 'User');
      }
    }
    return user;
  }

  async findByEmail(email: string) {
    return this.repo.findOneBy({ email: email.toLowerCase() });
  }

  async update(id: number, updateData: UpdateUserDto, authUser?: AuthUser) {
    const user = await this.findOne(id, authUser);

    if (authUser?.role === 'employee' && authUser.id !== id) {
      throw new ForbiddenException('You can only update your own profile');
    }

    if (updateData.password) {
      updateData.password = await this.hashPassword(updateData.password);
    }
    if (updateData.image !== user.photo?.image && user.photo) {
      await this.photoService.update(user.photo.id, {
        image: updateData.image,
      });
    } else if (!user.photo && updateData.image) {
      user.photo = await this.photoService.create({ image: updateData.image });
    }
    if (
      updateData.departmentId &&
      updateData.departmentId !== user.department?.id
    ) {
      user.department = await this.dprtService.findOne(updateData.departmentId);
    }

    Object.assign(user, updateData);
    return this.repo.save(user);
  }

  async remove(id: number, authUser: AuthUser) {
    await this.findOne(id, authUser); // org admins may only delete users in their own organization
    const user = assertFound(
      await this.repo.findOne({
        relations: { complaint: true, photo: true },
        where: { id },
      }),
      'User',
    );
    user.complaint = null;
    user.request = null;
    await this.repo.save(user);
    if (user.photo?.id) {
      await this.photoService.remove(user.photo.id);
    }
    return this.repo.remove(user);
  }

  async getCount(user: any) {
    const date = new Date();
    let currentMonthCount = 0,
      totalCount = 0;

    const roleId = await this.roleService.getIdByRole(user.role);
    const query = this.repo
      .createQueryBuilder('user')
      .select(
        "TO_CHAR(TO_DATE(EXTRACT(Month from user.created_at)::text, 'MM'), 'Mon') AS month, EXTRACT(Month from user.created_at) AS month_no, count(*) :: int",
      )
      .where('user.roleId = :roleId', { roleId });

    if (user.role !== 'superadmin') {
      query.andWhere('user.organizationId = :organizationId', {
        organizationId: user.organizationId,
      });
    }

    const monthlyCount = await query
      .groupBy('month, month_no')
      .orderBy('month_no', 'ASC')
      .getRawMany();

    monthlyCount.forEach((element) => {
      totalCount += element.count;
      if (+element.month_no === date.getMonth() + 1) {
        currentMonthCount = element.count;
      }
    });

    return { monthlyCount, currentMonthCount, totalCount };
  }

  async genOtp(email: string) {
    const generic = {
      success: true,
      message:
        'If this email is registered, a Sparquill Stock verification code has been sent to your inbox.',
    };
    const user = await this.findByEmail(email);
    // Demo logins are shared: never issue reset codes for them.
    if (!user || user.isDemo) {
      return generic;
    }

    const otp = otpGenerator.generate(6, {
      specialChars: false,
      lowerCaseAlphabets: false,
    });
    const hash = await bcrypt.hash(otp.toUpperCase(), 8);
    const expiresAt = Date.now() + OTP_TTL_MS;
    user.otp = `${hash}|${expiresAt}`;

    const sent = await this.mailService.sendPasswordResetOtp({
      to: user.email,
      name: user.name,
      otp,
    });
    if (!sent && process.env.NODE_ENV !== 'production') {
      console.log(`[Sparquill Stock] Password reset OTP for ${user.email}: ${otp}`);
    }
    await this.repo.save(user);
    return generic;
  }

  async verifyOtp(email: string, otp: string, newPassword: string) {
    if (!otp || !newPassword) {
      throw new BadRequestException('OTP and new password are required');
    }
    const user = await this.findByEmail(email);
    if (!user?.otp || user.isDemo) {
      throw new BadRequestException('Invalid or expired verification code');
    }

    const [hash, expiresRaw] = user.otp.split('|');
    const expiresAt = Number(expiresRaw);
    if (!hash || !expiresAt || Date.now() > expiresAt) {
      user.otp = null;
      await this.repo.save(user);
      throw new BadRequestException('Invalid or expired verification code');
    }

    const valid = await bcrypt.compare(otp.toUpperCase(), hash);
    if (!valid) {
      throw new BadRequestException('Invalid or expired verification code');
    }

    user.otp = null;
    user.password = await this.hashPassword(newPassword);
    return this.repo.save(user);
  }

  async hashPassword(password: string) {
    const salt = await bcrypt.genSalt();
    return bcrypt.hash(password, salt);
  }
}
