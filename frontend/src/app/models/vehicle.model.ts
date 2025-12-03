export interface Vehicle {
    id: string;
    placa: string;
    chassi: string;
    renavam: string;
    modelo: string;
    marca: string;
    ano: number;
    createdAt: string;
    updatedAt: string;
}

export interface CreateVehicleDto {
    placa: string;
    chassi: string;
    renavam: string;
    modelo: string;
    marca: string;
    ano: number;
}

export interface UpdateVehicleDto {
    placa?: string;
    chassi?: string;
    renavam?: string;
    modelo?: string;
    marca?: string;
    ano?: number;
}
