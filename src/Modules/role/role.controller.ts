import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CreateRoleDto } from './dtos/create-role.dto';
import { RoleService } from './role.service';
import { JwtAuthGuard } from 'src/guards/Jwt.auth.guard';
import { RolesGuard } from 'src/guards/role.guard';
import { Roles } from 'src/decorators/role.decorator';
import { Role } from 'src/enums/role.enum';

@ApiTags('Roles')
@ApiBearerAuth()
@Controller('role')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RoleController {
  constructor(private roleService: RoleService) {}

  @Post()
  @Roles(Role.SuperAdmin)
  create(@Body() body: CreateRoleDto) {
    return this.roleService.create(body);
  }
}
