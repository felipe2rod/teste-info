import { Test, TestingModule } from '@nestjs/testing';
import { BrandsController } from './brands.controller';
import { BrandsService } from './brands.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';

describe('BrandsController', () => {
    let controller: BrandsController;
    let service: BrandsService;

    const mockBrand = {
        id: '1',
        nome: 'Toyota',
        pais: 'Japão',
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockBrandsService = {
        create: jest.fn(),
        findAll: jest.fn(),
        findOne: jest.fn(),
        update: jest.fn(),
        remove: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [BrandsController],
            providers: [
                {
                    provide: BrandsService,
                    useValue: mockBrandsService,
                },
            ],
        }).compile();

        controller = module.get<BrandsController>(BrandsController);
        service = module.get<BrandsService>(BrandsService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('create', () => {
        it('should create a new brand', async () => {
            const createBrandDto: CreateBrandDto = {
                nome: 'Toyota',
                pais: 'Japão',
            };

            mockBrandsService.create.mockResolvedValue(mockBrand);

            const result = await controller.create(createBrandDto);

            expect(result).toEqual(mockBrand);
            expect(service.create).toHaveBeenCalledWith(createBrandDto);
            expect(service.create).toHaveBeenCalledTimes(1);
        });
    });

    describe('findAll', () => {
        it('should return an array of brands', async () => {
            const brands = [mockBrand];
            mockBrandsService.findAll.mockResolvedValue(brands);

            const result = await controller.findAll();

            expect(result).toEqual(brands);
            expect(service.findAll).toHaveBeenCalledTimes(1);
        });

        it('should return an empty array when no brands exist', async () => {
            mockBrandsService.findAll.mockResolvedValue([]);

            const result = await controller.findAll();

            expect(result).toEqual([]);
            expect(service.findAll).toHaveBeenCalledTimes(1);
        });
    });

    describe('findOne', () => {
        it('should return a single brand', async () => {
            mockBrandsService.findOne.mockResolvedValue(mockBrand);

            const result = await controller.findOne('1');

            expect(result).toEqual(mockBrand);
            expect(service.findOne).toHaveBeenCalledWith('1');
            expect(service.findOne).toHaveBeenCalledTimes(1);
        });

        it('should throw NotFoundException when brand does not exist', async () => {
            mockBrandsService.findOne.mockRejectedValue(
                new Error('Brand not found'),
            );

            await expect(controller.findOne('999')).rejects.toThrow(
                'Brand not found',
            );
            expect(service.findOne).toHaveBeenCalledWith('999');
        });
    });

    describe('update', () => {
        it('should update a brand', async () => {
            const updateBrandDto: UpdateBrandDto = {
                nome: 'Toyota Updated',
            };

            const updatedBrand = { ...mockBrand, ...updateBrandDto };
            mockBrandsService.update.mockResolvedValue(updatedBrand);

            const result = await controller.update('1', updateBrandDto);

            expect(result).toEqual(updatedBrand);
            expect(service.update).toHaveBeenCalledWith('1', updateBrandDto);
            expect(service.update).toHaveBeenCalledTimes(1);
        });

        it('should throw NotFoundException when updating non-existent brand', async () => {
            const updateBrandDto: UpdateBrandDto = {
                nome: 'Toyota Updated',
            };

            mockBrandsService.update.mockRejectedValue(
                new Error('Brand not found'),
            );

            await expect(controller.update('999', updateBrandDto)).rejects.toThrow(
                'Brand not found',
            );
        });
    });

    describe('remove', () => {
        it('should remove a brand', async () => {
            mockBrandsService.remove.mockResolvedValue(undefined);

            const result = await controller.remove('1');

            expect(result).toBeUndefined();
            expect(service.remove).toHaveBeenCalledWith('1');
            expect(service.remove).toHaveBeenCalledTimes(1);
        });

        it('should throw NotFoundException when removing non-existent brand', async () => {
            mockBrandsService.remove.mockRejectedValue(
                new Error('Brand not found'),
            );

            await expect(controller.remove('999')).rejects.toThrow(
                'Brand not found',
            );
        });
    });
});
