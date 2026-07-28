import { Expose, Transform } from 'class-transformer';

export class AccessRequestListDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  email: string;

  @Expose()
  organization: string;

  @Transform(({ obj }) => {
    const date = obj.created_at ? new Date(obj.created_at) : null;
    return date ? date.toISOString().slice(0, 10) : '';
  })
  @Expose()
  submitted_at: string;

  @Expose()
  status: string;
}
