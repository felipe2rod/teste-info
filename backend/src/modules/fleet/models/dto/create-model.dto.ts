import { IsString, IsNotEmpty, MaxLength, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateModelDto {
  @ApiProperty({ example: 'Corolla', description: 'Nome do modelo' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nome: string;

  @ApiProperty({
    example: 'uuid-da-marca',
    description: 'ID da marca associada',
  })
  @IsUUID()
  @IsNotEmpty()
  brandId: string;
}
