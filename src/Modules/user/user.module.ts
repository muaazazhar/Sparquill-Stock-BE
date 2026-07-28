import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from '../../auth/auth.service';
import { RoleModule } from 'src/Modules/role/role.module';
import { JwtStrategy } from 'src/auth/Jwt.strategy';
import { OrganizationModule } from 'src/Modules/organization/organization.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PhotoModule } from '../photo/photo.module';
import { DepartmentModule } from '../department/department.module';
import { MailModule } from 'src/mail/mail.module';

@Module({
  imports: [
    ConfigModule,
    RoleModule,
    OrganizationModule,
    PhotoModule,
    DepartmentModule,
    MailModule,
    TypeOrmModule.forFeature([User]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '1d',
        },
      }),
    }),
  ],
  controllers: [UserController],
  providers: [UserService, AuthService, JwtStrategy],
  exports: [UserService],
})
export class UserModule {}
