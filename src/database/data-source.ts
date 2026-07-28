import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { join } from 'path';
import { getDatabaseOptions } from '../config/database.config';
import { Role } from '../Modules/role/entities/role.entity';
import { User } from '../Modules/user/entities/user.entity';
import { Organization } from '../Modules/organization/entities/organization.entity';
import { Department } from '../Modules/department/entities/department.entity';
import { Category } from '../Modules/category/entities/category.entity';
import { Item } from '../Modules/item/entities/item.entity';
import { Vendor } from '../Modules/vendor/entities/vendor.entity';
import { Complaint } from '../Modules/complaint/entities/complaint.entity';
import { Request } from '../Modules/request/entities/request.entity';
import { Photo } from '../Modules/photo/entities/photo.entity';
import { AccessRequest } from '../Modules/access-request/entities/access-request.entity';

config();

const isCompiled = __filename.endsWith('.js');

export default new DataSource(
  getDatabaseOptions({
    entities: [
      Role,
      User,
      Organization,
      Department,
      Category,
      Item,
      Vendor,
      Complaint,
      Request,
      Photo,
      AccessRequest,
    ],
    migrations: [
      join(
        __dirname,
        '..',
        'migrations',
        isCompiled ? '*.js' : '*.ts',
      ),
    ],
  }),
);
