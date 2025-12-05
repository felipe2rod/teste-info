import { Model } from './model.model';

export interface Vehicle {
    id: string;
    placa: string;
    chassi: string;
    renavam: string;
    modelId: string;
    model: Model;
    ano: number;
    createdAt: string;
    updatedAt: string;
}

export interface CreateVehicleDto {
    placa: string;
    chassi: string;
    renavam: string;
    modelId: string;
    ano: number;
}

export interface UpdateVehicleDto {
    placa?: string;
    chassi?: string;
    renavam?: string;
    modelId?: string;
    ano?: number;
}
