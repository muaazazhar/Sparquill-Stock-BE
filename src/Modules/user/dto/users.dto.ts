import { Expose, Transform } from 'class-transformer';
import { Photo } from 'src/Modules/photo/entities/photo.entity';

export class UsersDto {
  @Expose()
  id: number;

  @Transform(({ value }) => (value ? value.image : null))
  @Expose()
  photo: Photo;

  @Expose()
  name: string;

  @Transform(({ obj }) => {
    return obj?.department?.name ?? obj?.organization?.name ?? null;
  })
  @Expose()
  relation: string;

  @Expose()
  email: string;

  @Expose()
  contactNo: string;
}
