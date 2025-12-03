import { Injectable, NotFoundException, ConflictException, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { ClientProxy } from '@nestjs/microservices';
import { Vehicle } from './entities/vehicle.entity';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';

@Injectable()
export class VehiclesService {
    constructor(
        @InjectRepository(Vehicle)
        private readonly vehicleRepository: Repository<Vehicle>,
        @Inject(CACHE_MANAGER)
        private cacheManager: Cache,
        @Inject('RABBITMQ_SERVICE')
        private readonly rabbitClient: ClientProxy,
    ) { }

    async create(createVehicleDto: CreateVehicleDto): Promise<Vehicle> {
        // Check for duplicates
        const existingVehicle = await this.vehicleRepository.findOne({
            where: [
                { placa: createVehicleDto.placa },
                { chassi: createVehicleDto.chassi },
                { renavam: createVehicleDto.renavam },
            ],
        });

        if (existingVehicle) {
            if (existingVehicle.placa === createVehicleDto.placa) {
                throw new ConflictException('Placa já cadastrada');
            }
            if (existingVehicle.chassi === createVehicleDto.chassi) {
                throw new ConflictException('Chassi já cadastrado');
            }
            if (existingVehicle.renavam === createVehicleDto.renavam) {
                throw new ConflictException('Renavam já cadastrado');
            }
        }

        const vehicle = this.vehicleRepository.create(createVehicleDto);
        const savedVehicle = await this.vehicleRepository.save(vehicle);

        // Invalidate cache
        await this.cacheManager.del('vehicles:all');

        // Send event to RabbitMQ
        this.rabbitClient.emit('vehicle.created', {
            id: savedVehicle.id,
            placa: savedVehicle.placa,
            modelo: savedVehicle.modelo,
            marca: savedVehicle.marca,
        });

        return savedVehicle;
    }

    async findAll(): Promise<Vehicle[]> {
        const cacheKey = 'vehicles:all';
        const cached = await this.cacheManager.get<Vehicle[]>(cacheKey);

        if (cached) {
            return cached;
        }

        const vehicles = await this.vehicleRepository.find({
            order: { createdAt: 'DESC' },
        });

        await this.cacheManager.set(cacheKey, vehicles, 300000); // 5 minutes
        return vehicles;
    }

    async findOne(id: string): Promise<Vehicle> {
        const cacheKey = `vehicles:${id}`;
        const cached = await this.cacheManager.get<Vehicle>(cacheKey);

        if (cached) {
            return cached;
        }

        const vehicle = await this.vehicleRepository.findOne({ where: { id } });

        if (!vehicle) {
            throw new NotFoundException(`Veículo com ID ${id} não encontrado`);
        }

        await this.cacheManager.set(cacheKey, vehicle, 300000); // 5 minutes
        return vehicle;
    }

    async update(id: string, updateVehicleDto: UpdateVehicleDto): Promise<Vehicle> {
        const vehicle = await this.findOne(id);

        // Check for duplicates if updating unique fields
        if (updateVehicleDto.placa || updateVehicleDto.chassi || updateVehicleDto.renavam) {
            const existingVehicle = await this.vehicleRepository.findOne({
                where: [
                    { placa: updateVehicleDto.placa },
                    { chassi: updateVehicleDto.chassi },
                    { renavam: updateVehicleDto.renavam },
                ],
            });

            if (existingVehicle && existingVehicle.id !== id) {
                if (existingVehicle.placa === updateVehicleDto.placa) {
                    throw new ConflictException('Placa já cadastrada');
                }
                if (existingVehicle.chassi === updateVehicleDto.chassi) {
                    throw new ConflictException('Chassi já cadastrado');
                }
                if (existingVehicle.renavam === updateVehicleDto.renavam) {
                    throw new ConflictException('Renavam já cadastrado');
                }
            }
        }

        Object.assign(vehicle, updateVehicleDto);
        const updatedVehicle = await this.vehicleRepository.save(vehicle);

        // Invalidate cache
        await this.cacheManager.del(`vehicles:${id}`);
        await this.cacheManager.del('vehicles:all');

        // Send event to RabbitMQ
        this.rabbitClient.emit('vehicle.updated', {
            id: updatedVehicle.id,
            placa: updatedVehicle.placa,
        });

        return updatedVehicle;
    }

    async remove(id: string): Promise<void> {
        const vehicle = await this.findOne(id);
        await this.vehicleRepository.remove(vehicle);

        // Invalidate cache
        await this.cacheManager.del(`vehicles:${id}`);
        await this.cacheManager.del('vehicles:all');

        // Send event to RabbitMQ
        this.rabbitClient.emit('vehicle.deleted', { id });
    }
}
