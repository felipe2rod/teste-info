import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { ModelsService } from './models.service';
import { Model } from './entities/model.entity';

describe('ModelsService', () => {
  let service: ModelsService;
  let mockRepository: any;

  const mockModel: Model = {
    id: '123e4567-e89b-12d3-a456-426614174001',
    nome: 'Civic',
    brandId: '123e4567-e89b-12d3-a456-426614174000',
    brand: { nome: 'Honda' } as any,
    vehicles: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    mockRepository = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ModelsService,
        {
          provide: getRepositoryToken(Model),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<ModelsService>(ModelsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a model successfully', async () => {
      const createModelDto = { nome: 'Civic', brandId: mockModel.brandId };
      mockRepository.create.mockReturnValue(mockModel);
      mockRepository.save.mockResolvedValue(mockModel);

      const result = await service.create(createModelDto);

      expect(result).toEqual(mockModel);
      expect(mockRepository.create).toHaveBeenCalledWith(createModelDto);
      expect(mockRepository.save).toHaveBeenCalledWith(mockModel);
    });
  });

  describe('findAll', () => {
    it('should return all models with relations', async () => {
      const models = [mockModel];
      mockRepository.find.mockResolvedValue(models);

      const result = await service.findAll();

      expect(result).toEqual(models);
      expect(mockRepository.find).toHaveBeenCalledWith({
        relations: ['brand', 'vehicles'],
        order: { nome: 'ASC' },
      });
    });
  });

  describe('findOne', () => {
    it('should return a model by id', async () => {
      mockRepository.findOne.mockResolvedValue(mockModel);

      const result = await service.findOne(mockModel.id);

      expect(result).toEqual(mockModel);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockModel.id },
        relations: ['brand', 'vehicles'],
      });
    });

    it('should throw NotFoundException when model not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        new NotFoundException('Model with ID non-existent-id not found'),
      );
    });
  });

  describe('findByBrand', () => {
    it('should return models by brand id', async () => {
      const models = [mockModel];
      mockRepository.find.mockResolvedValue(models);

      const result = await service.findByBrand(mockModel.brandId);

      expect(result).toEqual(models);
      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { brandId: mockModel.brandId },
        relations: ['brand'],
        order: { nome: 'ASC' },
      });
    });
  });

  describe('update', () => {
    it('should update a model successfully', async () => {
      const updateModelDto = { nome: 'Civic Type R' };
      const updatedModel = { ...mockModel, ...updateModelDto };
      mockRepository.findOne.mockResolvedValue(mockModel);
      mockRepository.save.mockResolvedValue(updatedModel);

      const result = await service.update(mockModel.id, updateModelDto);

      expect(result).toEqual(updatedModel);
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException when model not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update('non-existent-id', { nome: 'Test' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove a model successfully', async () => {
      mockRepository.findOne.mockResolvedValue(mockModel);
      mockRepository.remove.mockResolvedValue(mockModel);

      await service.remove(mockModel.id);

      expect(mockRepository.remove).toHaveBeenCalledWith(mockModel);
    });

    it('should throw NotFoundException when model not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
