import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { OrganizationService } from '../organization/organization.service';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { Department } from './entities/department.entity';
import { assertFound, assertOrgAccess, AuthUser } from 'src/common/access.util';

@Injectable()
export class DepartmentService {
  constructor(
    @InjectRepository(Department)
    private repo: Repository<Department>,
    private orgService: OrganizationService,
  ) {}

  async create(createDepartmentDto: CreateDepartmentDto, loggedInUser: any) {
    const organization = await this.orgService.findOne(
      loggedInUser.organizationId,
    );
    const department = this.repo.create({
      ...createDepartmentDto,
      organization,
    });
    return this.repo.save(department);
  }

  findAll(search: string, loggedInUser: any) {
    if (search) {
      return this.repo
        .createQueryBuilder('department')
        .leftJoinAndSelect('department.organization', 'organization')
        .where('department.organization = :organization_id', {
          organization_id: loggedInUser.organizationId,
        })
        .andWhere(
          new Brackets((qb) => {
            qb.where('LOWER(department.name) LIKE :search', {
              search: `%${search.toLowerCase()}%`,
            }).orWhere('LOWER(department.email) LIKE :search', {
              search: `%${search.toLowerCase()}%`,
            });
          }),
        )
        .getMany();
    }
    return this.repo.find({
      relations: ['organization'],
      where: { organization: { id: loggedInUser.organizationId } },
      order: {
        id: 'ASC',
      },
    });
  }

  async findOne(id: number, authUser?: AuthUser) {
    const department = assertFound(
      await this.repo.findOne({
        where: { id },
        relations: ['organization'],
      }),
      'Department',
    );
    if (authUser) {
      assertOrgAccess(authUser, department.organization?.id, 'Department');
    }
    return department;
  }

  async update(
    id: number,
    updateDepartmentDto: UpdateDepartmentDto,
    authUser?: AuthUser,
  ) {
    const department = await this.findOne(id, authUser);
    Object.assign(department, updateDepartmentDto);
    return this.repo.save(department);
  }

  async remove(id: number, authUser?: AuthUser) {
    await this.findOne(id, authUser);
    return this.repo.delete({ id });
  }
}
