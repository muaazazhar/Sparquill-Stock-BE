import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { UserService } from '../user/user.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Category } from './entities/category.entity';
import { ItemsService } from '../item/items.service';
import { assertFound, assertOrgAccess, AuthUser } from 'src/common/access.util';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private repo: Repository<Category>,
    private userService: UserService,
    @Inject(forwardRef(() => ItemsService))
    private itemService: ItemsService,
  ) {}

  async create(data: CreateCategoryDto, loggedInUser: any) {
    const category = this.repo.create({
      name: data.name,
      organizationId: loggedInUser.organizationId,
    });
    await this.repo.save(category);

    if (data.subCategories) {
      data.subCategories.forEach(async (subCat) => {
        const subCategory = this.repo.create({
          name: subCat.name,
          parent: category,
          organizationId: loggedInUser.organizationId,
        });
        await this.repo.save(subCategory);
      });
    }
    return category;
  }

  findSelectOptions(user: any) {
    return this.repo.find({
      relations: ['childern'],
      where: { organization: { id: user.organizationId }, parent: IsNull() },
      order: {
        id: 'ASC',
      },
    });
  }

  async findAll(search: string, user: any) {
    if (!search) {
      return this.repo.find({
        relations: [
          'parent',
          'childern',
          'organization',
          'childern.vendors',
          'childern.item',
          'childern.item.assigned_to',
        ],
        where: { organization: { id: user.organizationId }, parent: IsNull() },
        order: {
          id: 'ASC',
          childern: { id: 'ASC' },
        },
      });
    } else {
      return this.repo
        .createQueryBuilder('category')
        .leftJoin('category.organization', 'organization')
        .leftJoinAndSelect('category.parent', 'parent')
        .leftJoinAndSelect('category.childern', 'childern')
        .leftJoinAndSelect('childern.vendors', 'vendors')
        .where(
          'LOWER(category.name) LIKE :search AND organization.id = :orgId',
          { search: `%${search.toLowerCase()}%`, orgId: user.organizationId },
        )
        .andWhere('category.parent Is Null')
        .orderBy('category.id', 'ASC')
        .addOrderBy('childern.id', 'ASC')
        .getMany();
    }
  }

  async findOne(id: number, authUser?: AuthUser) {
    const category = assertFound(
      await this.repo.findOne({
        where: { id },
        relations: ['parent', 'vendors', 'childern', 'organization'],
      }),
      'Category',
    );
    if (authUser) {
      assertOrgAccess(authUser, category.organization?.id, 'Category');
    }
    return category;
  }

  async update(id: number, updateData: UpdateCategoryDto, loggedInUser: any) {
    const user = await this.userService.findOne(loggedInUser.id);
    const category = await this.findOne(id, loggedInUser);

    if (updateData.subCategories) {
      for (const subCat of updateData.subCategories) {
        const subCategory = this.repo.create({
          name: subCat.name,
          parent: category,
          organization: user.organization,
        });
        await this.repo.save(subCategory);
      }
      return category;
    }
    Object.assign(category, updateData);
    return this.repo.save(category);
  }

  async remove(id: number, authUser?: AuthUser) {
    const category = await this.repo.findOne({
      where: { id },
      relations: { parent: true, organization: true },
    });
    if (authUser) {
      assertOrgAccess(authUser, category?.organization?.id, 'Category');
    }
    if (category.parent === null) {
      const categories = await this.repo.find({
        relations: { parent: true },
        where: [{ id }, { parent: { id } }],
      });
      return this.repo.remove(categories);
    }

    return this.repo.remove(category);
  }

  async getCount(user: any) {
    const date = new Date();
    let currentMonthCount = 0;
    let totalCount = 0;

    const monthlyCount = await this.repo
      .createQueryBuilder('category')
      .select(
        "TO_CHAR(TO_DATE(EXTRACT(Month from created_at)::text, 'MM'), 'Mon') AS month, EXTRACT(Month from created_at) AS month_no, count(*) :: int",
      )
      .where('category.organizationId = :organizationId', {
        organizationId: user.organizationId,
      })
      .andWhere('category.parent IS NULL')
      .groupBy('month, month_no')
      .orderBy('month_no')
      .getRawMany();

    monthlyCount.forEach((element) => {
      totalCount += element.count;
      if (+element.month_no === date.getMonth() + 1) {
        currentMonthCount = element.count;
      }
    });

    return { monthlyCount, currentMonthCount, totalCount };
  }
}
