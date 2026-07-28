import { Expose, Transform } from 'class-transformer';

export class AllItemsDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  description: string;

  @Transform(({ obj }) => obj.category?.parent?.name ?? null)
  @Expose()
  category: string;

  @Transform(({ obj }) => obj.category?.name ?? null)
  @Expose()
  subCategory: string;

  @Expose()
  price: number;
}
