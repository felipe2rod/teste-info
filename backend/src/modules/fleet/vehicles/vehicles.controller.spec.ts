import { Test, TestingModule } from '@nestjs/testing';
import { VehiclesController } from './vehicles.controller';
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';

describe('VehiclesController', () => {
  let controller: VehiclesController;
  let service: VehiclesService;

  const mockVehicle = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    placa: 'ABC1234',
    chassi: '9BWZZZ377VT004251',
    renavam: '12345678901',
    modelId: '123e4567-e89b-12d3-a456-426614174001',
    ano: 2023,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [VehiclesController],
      providers: [
        {
          provide: VehiclesService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<VehiclesController>(VehiclesController);
    service = module.get<VehiclesService>(VehiclesService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a vehicle', async () => {
      const createDto: CreateVehicleDto = {
        placa: 'ABC1234',
        chassi: '9BWZZZ377VT004251',
        renavam: '12345678901',
        modelId: '123e4567-e89b-12d3-a456-426614174001',
        ano: 2023,
      };

      mockService.create.mockResolvedValue(mockVehicle);

      const result = await controller.create(createDto);

      expect(result).toEqual(mockVehicle);
      expect(service.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('findAll', () => {
    it('should return an array of vehicles', async () => {
      const vehicles = [mockVehicle];
      mockService.findAll.mockResolvedValue(vehicles);

      const result = await controller.findAll();

      expect(result).toEqual(vehicles);
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a single vehicle', async () => {
      mockService.findOne.mockResolvedValue(mockVehicle);

      const result = await controller.findOne(mockVehicle.id);

      expect(result).toEqual(mockVehicle);
      expect(service.findOne).toHaveBeenCalledWith(mockVehicle.id);
    });
  });

  describe('update', () => {
    it('should update a vehicle', async () => {
      const updateDto: UpdateVehicleDto = { ano: 2024 };
      const updatedVehicle = { ...mockVehicle, ano: 2024 };
      mockService.update.mockResolvedValue(updatedVehicle);

      const result = await controller.update(mockVehicle.id, updateDto);

      expect(result).toEqual(updatedVehicle);
      expect(service.update).toHaveBeenCalledWith(mockVehicle.id, updateDto);
    });
  });

  describe('remove', () => {
    it('should remove a vehicle', async () => {
      mockService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(mockVehicle.id);

      expect(result).toBeUndefined();
      expect(service.remove).toHaveBeenCalledWith(mockVehicle.id);
    });
  });
});
