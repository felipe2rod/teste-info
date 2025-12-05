import {
  Injectable,
  NotFoundException,
  ConflictException,
  Inject,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { ClientProxy } from '@nestjs/microservices';
import { Logger } from 'winston';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Vehicle } from './entities/vehicle.entity';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { Model } from '../models/entities/model.entity';
import { CACHE_TTL, CACHE_KEYS } from '../../../constants/cache.constants';
import { ERROR_MESSAGES } from '../../../constants/messages.constants';
import {
  VehicleCreatedEvent,
  VehicleUpdatedEvent,
  VehicleDeletedEvent,
} from '../../../interfaces/events.interface';

@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,
    @InjectRepository(Model)
    private readonly modelRepository: Repository<Model>,
    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,
    @Inject('RABBITMQ_SERVICE')
    private readonly rabbitClient: ClientProxy,
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
  ) { }

  async create(createVehicleDto: CreateVehicleDto): Promise<Vehicle> {
    this.logger.info('Creating new vehicle', { placa: createVehicleDto.placa });

    // Validate model exists
    const model = await this.modelRepository.findOne({
      where: { id: createVehicleDto.modelId },
    });
    if (!model) {
      this.logger.warn('Model not found', {
        modelId: createVehicleDto.modelId,
      });
      throw new NotFoundException(
        ERROR_MESSAGES.MODEL_NOT_FOUND(createVehicleDto.modelId),
      );
    }

    // Check for duplicates
    await this.checkDuplicates(createVehicleDto);

    const vehicle = this.vehicleRepository.create(createVehicleDto);
    const savedVehicle = await this.vehicleRepository.save(vehicle);

    // Invalidate cache
    await this.cacheManager.del(CACHE_KEYS.VEHICLES_ALL);

    // Send event to RabbitMQ
    const event: VehicleCreatedEvent = {
      id: savedVehicle.id,
      placa: savedVehicle.placa,
      modelId: savedVehicle.modelId,
    };
    this.rabbitClient.emit('vehicle.created', event);

    this.logger.info('Vehicle created successfully', {
      vehicleId: savedVehicle.id,
    });
    return savedVehicle;
  }

  async findAll(): Promise<Vehicle[]> {
    const cacheKey = CACHE_KEYS.VEHICLES_ALL;
    const cached = await this.cacheManager.get<Vehicle[]>(cacheKey);

    if (cached) {
      this.logger.debug('Returning cached vehicles');
      return cached;
    }

    const vehicles = await this.vehicleRepository.find({
      order: { createdAt: 'DESC' },
    });

    await this.cacheManager.set(cacheKey, vehicles, CACHE_TTL.VEHICLES);
    this.logger.info('Fetched vehicles from database', {
      count: vehicles.length,
    });
    return vehicles;
  }

  async findOne(id: string): Promise<Vehicle> {
    const cacheKey = CACHE_KEYS.VEHICLE_BY_ID(id);
    const cached = await this.cacheManager.get<Vehicle>(cacheKey);

    if (cached) {
      return cached;
    }

    const vehicle = await this.vehicleRepository.findOne({ where: { id } });

    if (!vehicle) {
      throw new NotFoundException(ERROR_MESSAGES.VEHICLE_NOT_FOUND(id));
    }

    await this.cacheManager.set(cacheKey, vehicle, CACHE_TTL.VEHICLES);
    return vehicle;
  }

  async update(
    id: string,
    updateVehicleDto: UpdateVehicleDto,
  ): Promise<Vehicle> {
    const vehicle = await this.findOne(id);

    // Check for duplicates if updating unique fields
    if (
      updateVehicleDto.placa ||
      updateVehicleDto.chassi ||
      updateVehicleDto.renavam
    ) {
      await this.checkDuplicates(updateVehicleDto, id);
    }

    Object.assign(vehicle, updateVehicleDto);
    const updatedVehicle = await this.vehicleRepository.save(vehicle);

    // Invalidate cache
    await this.cacheManager.del(CACHE_KEYS.VEHICLE_BY_ID(id));
    await this.cacheManager.del(CACHE_KEYS.VEHICLES_ALL);

    // Send event to RabbitMQ
    const event: VehicleUpdatedEvent = {
      id: updatedVehicle.id,
      placa: updatedVehicle.placa,
    };
    this.rabbitClient.emit('vehicle.updated', event);

    this.logger.info('Vehicle updated', { vehicleId: id });
    return updatedVehicle;
  }

  async remove(id: string): Promise<void> {
    const vehicle = await this.findOne(id);
    await this.vehicleRepository.remove(vehicle);

    // Invalidate cache
    await this.cacheManager.del(CACHE_KEYS.VEHICLE_BY_ID(id));
    await this.cacheManager.del(CACHE_KEYS.VEHICLES_ALL);

    // Send event to RabbitMQ
    const event: VehicleDeletedEvent = { id };
    this.rabbitClient.emit('vehicle.deleted', event);

    this.logger.info('Vehicle deleted', { vehicleId: id });
  }

  /**
   * Check for duplicate placa, chassi, or renavam
   * @private
   */
  private async checkDuplicates(
    dto: CreateVehicleDto | UpdateVehicleDto,
    excludeId?: string,
  ): Promise<void> {
    const existingVehicle = await this.vehicleRepository.findOne({
      where: [
        { placa: dto.placa },
        { chassi: dto.chassi },
        { renavam: dto.renavam },
      ],
    });

    if (existingVehicle && existingVehicle.id !== excludeId) {
      if (existingVehicle.placa === dto.placa) {
        throw new ConflictException(ERROR_MESSAGES.PLACA_ALREADY_EXISTS);
      }
      if (existingVehicle.chassi === dto.chassi) {
        throw new ConflictException(ERROR_MESSAGES.CHASSI_ALREADY_EXISTS);
      }
      if (existingVehicle.renavam === dto.renavam) {
        throw new ConflictException(ERROR_MESSAGES.RENAVAM_ALREADY_EXISTS);
      }
    }
  }
}
