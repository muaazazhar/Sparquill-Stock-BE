import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { DemoModeInterceptor } from '../common/demo/demo-mode.interceptor';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { RoleModule } from './role/role.module';
import { UserModule } from './user/user.module';
import { OrganizationModule } from './organization/organization.module';
import { ComplaintsModule } from './complaint/complaints.module';
import { ItemsModule } from './item/items.module';
import { CategoryModule } from './category/category.module';
import { VendorsModule } from './vendor/vendors.module';
import { RequestModule } from './request/request.module';
import { DepartmentModule } from './department/department.module';
import { PhotoModule } from './photo/photo.module';
import { HealthModule } from './health/health.module';
import { AccessRequestModule } from './access-request/access-request.module';
import { envValidationSchema } from '../config/env.validation';
import {
  getDatabaseOptions,
  getSynchronizeFlag,
} from '../config/database.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env',
      isGlobal: true,
      validationSchema: envValidationSchema,
      validationOptions: {
        abortEarly: false,
        allowUnknown: true,
      },
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: () => ({
        ...getDatabaseOptions(),
        autoLoadEntities: true,
        synchronize: getSynchronizeFlag(),
      }),
    }),
    UserModule,
    RoleModule,
    OrganizationModule,
    ComplaintsModule,
    ItemsModule,
    CategoryModule,
    VendorsModule,
    RequestModule,
    DepartmentModule,
    PhotoModule,
    HealthModule,
    AccessRequestModule,
  ],
  controllers: [],
  providers: [{ provide: APP_INTERCEPTOR, useClass: DemoModeInterceptor }],
})
export class AppModule {}
