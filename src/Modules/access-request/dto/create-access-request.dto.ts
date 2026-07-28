import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAccessRequestDto {
  @ApiProperty({ example: 'Muaaz Azhar' })
  @IsString()
  @MinLength(2)
  name: string;

  @ApiProperty({ example: 'muaaz@company.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Nova' })
  @IsString()
  @MinLength(2)
  organization: string;
}
