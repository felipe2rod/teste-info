import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { VehiclesService } from './vehicles.service';
import { Vehicle } from './entities/vehicle.entity';
import { Model } from '../models/entities/model.entity';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';

describe('VehiclesService', () => {
  let service: VehiclesService;
  let mockRepository: any;
  let mockModelRepository: any;
  let mockCacheManager: any;
  let mockRabbitClient: any;
  let mockLogger: any;

  const mockVehicle: Vehicle = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    placa: 'ABC1234',
    chassi: '9BWZZZ377VT004251',
    renavam: '12345678901',
    modelId: '123e4567-e89b-12d3-a456-426614174001',
    model: {
      id: '123e4567-e89b-12d3-a456-426614174001',
      nome: 'Civic',
      brand: { nome: 'Honda' },
    } as any,
    ano: 2023,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockModel = {
    id: '123e4567-e89b-12d3-a456-426614174001',
    nome: 'Civic',
    brandId: '123e4567-e89b-12d3-a456-426614174000',
  };

  beforeEach(async () => {
    mockRepository = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      remove: jest.fn(),
    };

    mockModelRepository = {
      findOne: jest.fn(),
    };

    mockCacheManager = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    };

    mockRabbitClient = {
      emit: jest.fn(),
    };

    mockLogger = {
      info: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
      error: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VehiclesService,
        {
          provide: getRepositoryToken(Vehicle),
          useValue: mockRepository,
        },
        {
          provide: getRepositoryToken(Model),
          useValue: mockModelRepository,
        },
        {
          provide: CACHE_MANAGER,
          useValue: mockCacheManager,
        },
        {
          provide: 'RABBITMQ_SERVICE',
          useValue: mockRabbitClient,
        },
        {
          provide: WINSTON_MODULE_PROVIDER,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<VehiclesService>(VehiclesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createVehicleDto: CreateVehicleDto = {
      placa: 'ABC1234',
      chassi: '9BWZZZ377VT004251',
      renavam: '12345678901',
      modelId: '123e4567-e89b-12d3-a456-426614174001',
      ano: 2023,
    };

    it('should create a vehicle successfully', async () => {
      mockModelRepository.findOne.mockResolvedValue(mockModel);
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockVehicle);
      mockRepository.save.mockResolvedValue(mockVehicle);

      const result = await service.create(createVehicleDto);

      expect(result).toEqual(mockVehicle);
      expect(mockModelRepository.findOne).toHaveBeenCalledWith({
        where: { id: createVehicleDto.modelId },
      });
      expect(mockRepository.create).toHaveBeenCalledWith(createVehicleDto);
      expect(mockRepository.save).toHaveBeenCalledWith(mockVehicle);
      expect(mockCacheManager.del).toHaveBeenCalled();
      expect(mockRabbitClient.emit).toHaveBeenCalledWith('vehicle.created', {
        id: mockVehicle.id,
        placa: mockVehicle.placa,
        modelId: mockVehicle.modelId,
      });
    });

    it('should throw NotFoundException if model not found', async () => {
      mockModelRepository.findOne.mockResolvedValue(null);

      await expect(service.create(createVehicleDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ConflictException if placa already exists', async () => {
      mockModelRepository.findOne.mockResolvedValue(mockModel);
      mockRepository.findOne.mockResolvedValue(mockVehicle);

      await expect(service.create(createVehicleDto)).rejects.toThrow(
        new ConflictException('Placa já cadastrada'),
      );
    });

    it('should throw ConflictException if chassi already exists', async () => {
      const existingVehicle = { ...mockVehicle, placa: 'XYZ9876' };
      mockModelRepository.findOne.mockResolvedValue(mockModel);
      mockRepository.findOne.mockResolvedValue(existingVehicle);

      await expect(service.create(createVehicleDto)).rejects.toThrow(
        new ConflictException('Chassi já cadastrado'),
      );
    });

    it('should throw ConflictException if renavam already exists', async () => {
      const existingVehicle = {
        ...mockVehicle,
        placa: 'XYZ9876',
        chassi: '1HGBH41JXMN109186',
      };
      mockModelRepository.findOne.mockResolvedValue(mockModel);
      mockRepository.findOne.mockResolvedValue(existingVehicle);

      await expect(service.create(createVehicleDto)).rejects.toThrow(
        new ConflictException('Renavam já cadastrado'),
      );
    });
  });

  describe('findAll', () => {
    it('should return cached vehicles if available', async () => {
      const vehicles = [mockVehicle];
      mockCacheManager.get.mockResolvedValue(vehicles);

      const result = await service.findAll();

      expect(result).toEqual(vehicles);
      expect(mockCacheManager.get).toHaveBeenCalledWith('vehicles:all');
      expect(mockRepository.find).not.toHaveBeenCalled();
    });

    it('should fetch from database and cache if not cached', async () => {
      const vehicles = [mockVehicle];
      mockCacheManager.get.mockResolvedValue(null);
      mockRepository.find.mockResolvedValue(vehicles);

      const result = await service.findAll();

      expect(result).toEqual(vehicles);
      expect(mockRepository.find).toHaveBeenCalledWith({
        order: { createdAt: 'DESC' },
      });
      expect(mockCacheManager.set).toHaveBeenCalledWith(
        'vehicles:all',
        vehicles,
        300000,
      );
    });
  });

  describe('findOne', () => {
    it('should return cached vehicle if available', async () => {
      mockCacheManager.get.mockResolvedValue(mockVehicle);

      const result = await service.findOne(mockVehicle.id);

      expect(result).toEqual(mockVehicle);
      expect(mockCacheManager.get).toHaveBeenCalledWith(
        `vehicles:${mockVehicle.id}`,
      );
      expect(mockRepository.findOne).not.toHaveBeenCalled();
    });

    it('should fetch from database and cache if not cached', async () => {
      mockCacheManager.get.mockResolvedValue(null);
      mockRepository.findOne.mockResolvedValue(mockVehicle);

      const result = await service.findOne(mockVehicle.id);

      expect(result).toEqual(mockVehicle);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockVehicle.id },
      });
      expect(mockCacheManager.set).toHaveBeenCalledWith(
        `vehicles:${mockVehicle.id}`,
        mockVehicle,
        300000,
      );
    });

    it('should throw NotFoundException if vehicle not found', async () => {
      mockCacheManager.get.mockResolvedValue(null);
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        new NotFoundException('Veículo com ID non-existent-id não encontrado'),
      );
    });
  });

  describe('update', () => {
    const updateVehicleDto: UpdateVehicleDto = {
      modelId: '123e4567-e89b-12d3-a456-426614174002',
      ano: 2024,
    };

    it('should update a vehicle successfully', async () => {
      const updatedVehicle = { ...mockVehicle, ...updateVehicleDto };
      mockCacheManager.get.mockResolvedValue(mockVehicle);
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.save.mockResolvedValue(updatedVehicle);

      const result = await service.update(mockVehicle.id, updateVehicleDto);

      expect(result).toEqual(updatedVehicle);
      expect(mockRepository.save).toHaveBeenCalled();
      expect(mockCacheManager.del).toHaveBeenCalledWith(
        `vehicles:${mockVehicle.id}`,
      );
      expect(mockCacheManager.del).toHaveBeenCalledWith('vehicles:all');
      expect(mockRabbitClient.emit).toHaveBeenCalledWith('vehicle.updated', {
        id: updatedVehicle.id,
        placa: updatedVehicle.placa,
      });
    });

    it('should update vehicle with placa and check for duplicates', async () => {
      const updateDto: UpdateVehicleDto = {
        placa: 'XYZ9999',
      };
      const updatedVehicle = { ...mockVehicle, placa: 'XYZ9999' };
      mockCacheManager.get.mockResolvedValue(mockVehicle);
      mockRepository.findOne.mockResolvedValue(null); // No duplicates
      mockRepository.save.mockResolvedValue(updatedVehicle);

      const result = await service.update(mockVehicle.id, updateDto);

      expect(result).toEqual(updatedVehicle);
      expect(mockRepository.findOne).toHaveBeenCalled(); // checkDuplicates was called
    });

    it('should update vehicle with chassi and check for duplicates', async () => {
      const updateDto: UpdateVehicleDto = {
        chassi: '1HGBH41JXMN109186',
      };
      const updatedVehicle = { ...mockVehicle, chassi: '1HGBH41JXMN109186' };
      mockCacheManager.get.mockResolvedValue(mockVehicle);
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.save.mockResolvedValue(updatedVehicle);

      const result = await service.update(mockVehicle.id, updateDto);

      expect(result).toEqual(updatedVehicle);
      expect(mockRepository.findOne).toHaveBeenCalled();
    });

    it('should update vehicle with renavam and check for duplicates', async () => {
      const updateDto: UpdateVehicleDto = {
        renavam: '98765432109',
      };
      const updatedVehicle = { ...mockVehicle, renavam: '98765432109' };
      mockCacheManager.get.mockResolvedValue(mockVehicle);
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.save.mockResolvedValue(updatedVehicle);

      const result = await service.update(mockVehicle.id, updateDto);

      expect(result).toEqual(updatedVehicle);
      expect(mockRepository.findOne).toHaveBeenCalled();
    });

    it('should throw NotFoundException if vehicle not found', async () => {
      mockCacheManager.get.mockResolvedValue(null);
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update('non-existent-id', updateVehicleDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove a vehicle successfully', async () => {
      mockCacheManager.get.mockResolvedValue(mockVehicle);
      mockRepository.remove.mockResolvedValue(mockVehicle);

      await service.remove(mockVehicle.id);

      expect(mockRepository.remove).toHaveBeenCalledWith(mockVehicle);
      expect(mockCacheManager.del).toHaveBeenCalledWith(
        `vehicles:${mockVehicle.id}`,
      );
      expect(mockCacheManager.del).toHaveBeenCalledWith('vehicles:all');
      expect(mockRabbitClient.emit).toHaveBeenCalledWith('vehicle.deleted', {
        id: mockVehicle.id,
      });
    });

    it('should throw NotFoundException if vehicle not found', async () => {
      mockCacheManager.get.mockResolvedValue(null);
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
