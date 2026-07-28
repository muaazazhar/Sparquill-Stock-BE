import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AccessRequestService } from './access-request.service';
import { CreateAccessRequestDto } from './dto/create-access-request.dto';
import { UpdateAccessRequestDto } from './dto/update-access-request.dto';
import { JwtAuthGuard } from 'src/guards/Jwt.auth.guard';
import { RolesGuard } from 'src/guards/role.guard';
import { Roles } from 'src/decorators/role.decorator';
import { Role } from 'src/enums/role.enum';
import { Serialize } from 'src/decorators/serialize.decorator';
import { AccessRequestListDto } from './dto/access-request-list.dto';

@ApiTags('Access Requests')
@Controller('access-requests')
export class AccessRequestController {
  constructor(private readonly accessRequestService: AccessRequestService) {}

  /** Public: used by the Request access form. */
  @Post()
  create(@Body() dto: CreateAccessRequestDto) {
    return this.accessRequestService.create(dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SuperAdmin, Role.Admin)
  @Get('count')
  getCount() {
    return this.accessRequestService.getCount();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SuperAdmin, Role.Admin)
  @UseInterceptors(ClassSerializerInterceptor)
  @Serialize(AccessRequestListDto)
  @Get('search')
  search(@Query() query: { search?: string; status?: string }) {
    return this.accessRequestService.search(query);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SuperAdmin, Role.Admin)
  @UseInterceptors(ClassSerializerInterceptor)
  @Serialize(AccessRequestListDto)
  @Get()
  findAll(@Query('status') status?: string) {
    return this.accessRequestService.findAll(status);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SuperAdmin, Role.Admin)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.accessRequestService.findOne(+id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SuperAdmin, Role.Admin)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateAccessRequestDto) {
    return this.accessRequestService.update(+id, dto);
  }
}
