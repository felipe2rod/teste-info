import {
  IsString,
  IsInt,
  Length,
  Min,
  Max,
  Matches,
  IsUUID,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateVehicleDto {
  @ApiProperty({
    example: 'ABC1234',
    description: 'Placa do veículo (formato Mercosul ou antigo)',
  })
  @IsString()
  @Length(7, 7, { message: 'Placa deve ter exatamente 7 caracteres' })
  @Matches(/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/, {
    message: 'Placa deve estar no formato válido (ex: ABC1234 ou ABC1D23)',
  })
  placa: string;

  @ApiProperty({
    example: '9BWZZZ377VT004251',
    description: 'Número do chassi (17 caracteres)',
  })
  @IsString()
  @Length(17, 17, { message: 'Chassi deve ter exatamente 17 caracteres' })
  @Matches(/^[A-HJ-NPR-Z0-9]{17}$/, {
    message: 'Chassi deve conter apenas letras (exceto I, O, Q) e números',
  })
  chassi: string;

  @ApiProperty({
    example: '12345678901',
    description: 'Número do Renavam (11 dígitos)',
  })
  @IsString()
  @Length(11, 11, { message: 'Renavam deve ter exatamente 11 caracteres' })
  @Matches(/^[0-9]{11}$/, { message: 'Renavam deve conter apenas números' })
  renavam: string;

  @ApiProperty({
    example: 'uuid-do-modelo',
    description: 'ID do modelo do veículo',
  })
  @IsUUID('4', { message: 'Model ID deve ser um UUID válido' })
  modelId: string;

  @ApiProperty({ example: 2024, description: 'Ano de fabricação do veículo' })
  @IsInt({ message: 'Ano deve ser um número inteiro' })
  @Min(1900, { message: 'Ano deve ser maior ou igual a 1900' })
  @Max(new Date().getFullYear() + 1, {
    message: `Ano deve ser menor ou igual a ${new Date().getFullYear() + 1}`,
  })
  ano: number;
}
