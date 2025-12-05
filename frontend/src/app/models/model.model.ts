import { Brand } from './brand.model';

export interface Model {
    id: string;
    nome: string;
    brandId: string;
    brand: Brand;
    createdAt: string;
    updatedAt: string;
}
