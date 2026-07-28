import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PhotoService } from './photo.service';
import { CreatePhotoDto } from './dto/create-photo.dto';
import { UpdatePhotoDto } from './dto/update-photo.dto';
import { JwtAuthGuard } from 'src/guards/Jwt.auth.guard';
import { RolesGuard } from 'src/guards/role.guard';
import { Roles } from 'src/decorators/role.decorator';
import { Role } from 'src/enums/role.enum';

@ApiTags('Photos')
@ApiBearerAuth()
@Controller('photo')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PhotoController {
  constructor(private readonly photoService: PhotoService) {}

  @Post()
  @Roles(Role.SuperAdmin, Role.Admin, Role.Employee)
  create(@Body() createPhotoDto: CreatePhotoDto) {
    return this.photoService.create(createPhotoDto);
  }

  @Get()
  @Roles(Role.SuperAdmin, Role.Admin)
  findAll() {
    return this.photoService.findAll();
  }

  @Get(':id')
  @Roles(Role.SuperAdmin, Role.Admin, Role.Employee)
  findOne(@Param('id') id: string) {
    return this.photoService.findOne(+id);
  }

  @Patch(':id')
  @Roles(Role.SuperAdmin, Role.Admin, Role.Employee)
  update(@Param('id') id: string, @Body() updatePhotoDto: UpdatePhotoDto) {
    return this.photoService.update(+id, updatePhotoDto);
  }

  @Delete(':id')
  @Roles(Role.SuperAdmin, Role.Admin)
  remove(@Param('id') id: string) {
    return this.photoService.remove(+id);
  }
}
