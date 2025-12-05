import { IsString, IsNotEmpty, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBrandDto {
  @ApiProperty({ example: 'Toyota', description: 'Nome da marca' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  nome: string;

  @ApiProperty({ example: 'Japão', description: 'País de origem da marca' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  pais: string;
}
