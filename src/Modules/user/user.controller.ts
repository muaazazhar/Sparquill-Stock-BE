import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  UseInterceptors,
  ClassSerializerInterceptor,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { SignInDto } from './dto/signIn-user.dto';
import { AuthService } from '../../auth/auth.service';
import { JwtAuthGuard } from 'src/guards/Jwt.auth.guard';
import { UserDecorator } from 'src/decorators/get-user-info.decorator';
import { RequestOtpDto, ResetPasswordDto } from './dto/otp-user.dto';
import { RolesGuard } from 'src/guards/role.guard';
import { Roles } from 'src/decorators/role.decorator';
import { Role } from 'src/enums/role.enum';
import { Serialize } from 'src/decorators/serialize.decorator';
import { UsersDto } from './dto/users.dto';
import { UserDetailDto } from './dto/user.details.dto';

@ApiTags('Users')
@Controller('user')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private authService: AuthService,
  ) {}

  @ApiBearerAuth()
  @Roles(Role.SuperAdmin, Role.Admin)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post('create')
  create(@Body() body: CreateUserDto, @UserDecorator() user: any) {
    return this.userService.create(body, user);
  }

  @UseInterceptors(ClassSerializerInterceptor)
  @Post('signin')
  signIn(@Body() body: SignInDto) {
    return this.authService.verifyCredentials(body.email, body.password);
  }

  @Post('otp')
  generateOtp(@Body() body: RequestOtpDto) {
    return this.userService.genOtp(body.email);
  }

  @Patch('password')
  updatePassword(@Body() body: ResetPasswordDto) {
    return this.userService.verifyOtp(body.email, body.otp, body.newPassword);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SuperAdmin, Role.Admin)
  @Get('count')
  getCounts(@UserDecorator() user: any) {
    return this.userService.getCount(user);
  }

  @ApiBearerAuth()
  @Roles(Role.SuperAdmin, Role.Admin)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UseInterceptors(ClassSerializerInterceptor)
  @Serialize(UsersDto)
  @Get()
  findUsers(@Query() query: any, @UserDecorator() user: any) {
    return this.userService.findAll(query.search, query.select, user);
  }

  @ApiBearerAuth()
  @Roles(Role.SuperAdmin, Role.Admin, Role.Employee)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UseInterceptors(ClassSerializerInterceptor)
  @Serialize(UserDetailDto)
  @Get(':id')
  findOne(@Param('id') id: string, @UserDecorator() user: any) {
    return this.userService.findOne(+id, user);
  }

  @ApiBearerAuth()
  @Roles(Role.SuperAdmin, Role.Admin, Role.Employee)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UseInterceptors(ClassSerializerInterceptor)
  @Serialize(UserDetailDto)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: UpdateUserDto,
    @UserDecorator() user: any,
  ) {
    return this.userService.update(+id, body, user);
  }

  @ApiBearerAuth()
  @Roles(Role.SuperAdmin, Role.Admin)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Delete(':id')
  remove(@Param('id') id: string, @UserDecorator() user: any) {
    return this.userService.remove(+id, user);
  }
}
