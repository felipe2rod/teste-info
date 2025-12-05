import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { BrandsService } from './brands.service';
import { Brand } from './entities/brand.entity';

describe('BrandsService', () => {
  let service: BrandsService;
  let mockRepository: any;

  const mockBrand: Brand = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    nome: 'Honda',
    pais: 'Japão',
    models: [],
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
        BrandsService,
        {
          provide: getRepositoryToken(Brand),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<BrandsService>(BrandsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a brand successfully', async () => {
      const createBrandDto = { nome: 'Honda', pais: 'Japão' };
      mockRepository.create.mockReturnValue(mockBrand);
      mockRepository.save.mockResolvedValue(mockBrand);

      const result = await service.create(createBrandDto);

      expect(result).toEqual(mockBrand);
      expect(mockRepository.create).toHaveBeenCalledWith(createBrandDto);
      expect(mockRepository.save).toHaveBeenCalledWith(mockBrand);
    });
  });

  describe('findAll', () => {
    it('should return all brands with models', async () => {
      const brands = [mockBrand];
      mockRepository.find.mockResolvedValue(brands);

      const result = await service.findAll();

      expect(result).toEqual(brands);
      expect(mockRepository.find).toHaveBeenCalledWith({
        relations: ['models'],
        order: { nome: 'ASC' },
      });
    });
  });

  describe('findOne', () => {
    it('should return a brand by id', async () => {
      mockRepository.findOne.mockResolvedValue(mockBrand);

      const result = await service.findOne(mockBrand.id);

      expect(result).toEqual(mockBrand);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockBrand.id },
        relations: ['models'],
      });
    });

    it('should throw NotFoundException when brand not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        new NotFoundException('Brand with ID non-existent-id not found'),
      );
    });
  });

  describe('update', () => {
    it('should update a brand successfully', async () => {
      const updateBrandDto = { nome: 'Honda Motors' };
      const updatedBrand = { ...mockBrand, ...updateBrandDto };
      mockRepository.findOne.mockResolvedValue(mockBrand);
      mockRepository.save.mockResolvedValue(updatedBrand);

      const result = await service.update(mockBrand.id, updateBrandDto);

      expect(result).toEqual(updatedBrand);
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException when brand not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update('non-existent-id', { nome: 'Test' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove a brand successfully', async () => {
      mockRepository.findOne.mockResolvedValue(mockBrand);
      mockRepository.remove.mockResolvedValue(mockBrand);

      await service.remove(mockBrand.id);

      expect(mockRepository.remove).toHaveBeenCalledWith(mockBrand);
    });

    it('should throw NotFoundException when brand not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
