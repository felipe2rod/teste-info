import { IsString, IsInt, Length, Min, Max, Matches } from 'class-validator';

export class CreateVehicleDto {
    @IsString()
    @Length(7, 7, { message: 'Placa deve ter exatamente 7 caracteres' })
    @Matches(/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/, {
        message: 'Placa deve estar no formato válido (ex: ABC1234 ou ABC1D23)',
    })
    placa: string;

    @IsString()
    @Length(17, 17, { message: 'Chassi deve ter exatamente 17 caracteres' })
    @Matches(/^[A-HJ-NPR-Z0-9]{17}$/, {
        message: 'Chassi deve conter apenas letras (exceto I, O, Q) e números',
    })
    chassi: string;

    @IsString()
    @Length(11, 11, { message: 'Renavam deve ter exatamente 11 caracteres' })
    @Matches(/^[0-9]{11}$/, { message: 'Renavam deve conter apenas números' })
    renavam: string;

    @IsString()
    @Length(1, 100, { message: 'Modelo deve ter entre 1 e 100 caracteres' })
    modelo: string;

    @IsString()
    @Length(1, 50, { message: 'Marca deve ter entre 1 e 50 caracteres' })
    marca: string;

    @IsInt({ message: 'Ano deve ser um número inteiro' })
    @Min(1900, { message: 'Ano deve ser maior ou igual a 1900' })
    @Max(new Date().getFullYear() + 1, {
        message: `Ano deve ser menor ou igual a ${new Date().getFullYear() + 1}`,
    })
    ano: number;
}
