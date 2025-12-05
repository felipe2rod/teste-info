import { Module } from '@nestjs/common';
import { BrandsModule } from './brands/brands.module';
import { ModelsModule } from './models/models.module';
import { VehiclesModule } from './vehicles/vehicles.module';

@Module({
    imports: [BrandsModule, ModelsModule, VehiclesModule],
    exports: [BrandsModule, ModelsModule, VehiclesModule],
})
export class FleetModule { }
