import { Test, TestingModule } from '@nestjs/testing';
import { ModelsController } from './models.controller';
import { ModelsService } from './models.service';
import { CreateModelDto } from './dto/create-model.dto';
import { UpdateModelDto } from './dto/update-model.dto';

describe('ModelsController', () => {
    let controller: ModelsController;
    let service: ModelsService;

    const mockModel = {
        id: '1',
        nome: 'Corolla',
        brandId: 'brand-1',
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockModelsService = {
        create: jest.fn(),
        findAll: jest.fn(),
        findOne: jest.fn(),
        findByBrand: jest.fn(),
        update: jest.fn(),
        remove: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [ModelsController],
            providers: [
                {
                    provide: ModelsService,
                    useValue: mockModelsService,
                },
            ],
        }).compile();

        controller = module.get<ModelsController>(ModelsController);
        service = module.get<ModelsService>(ModelsService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('create', () => {
        it('should create a new model', async () => {
            const createModelDto: CreateModelDto = {
                nome: 'Corolla',
                brandId: 'brand-1',
            };

            mockModelsService.create.mockResolvedValue(mockModel);

            const result = await controller.create(createModelDto);

            expect(result).toEqual(mockModel);
            expect(service.create).toHaveBeenCalledWith(createModelDto);
            expect(service.create).toHaveBeenCalledTimes(1);
        });
    });

    describe('findAll', () => {
        it('should return all models when no brandId is provided', async () => {
            const models = [mockModel];
            mockModelsService.findAll.mockResolvedValue(models);

            const result = await controller.findAll();

            expect(result).toEqual(models);
            expect(service.findAll).toHaveBeenCalledTimes(1);
            expect(service.findByBrand).not.toHaveBeenCalled();
        });

        it('should return models filtered by brandId when provided', async () => {
            const models = [mockModel];
            mockModelsService.findByBrand.mockResolvedValue(models);

            const result = await controller.findAll('brand-1');

            expect(result).toEqual(models);
            expect(service.findByBrand).toHaveBeenCalledWith('brand-1');
            expect(service.findByBrand).toHaveBeenCalledTimes(1);
            expect(service.findAll).not.toHaveBeenCalled();
        });

        it('should return an empty array when no models exist', async () => {
            mockModelsService.findAll.mockResolvedValue([]);

            const result = await controller.findAll();

            expect(result).toEqual([]);
            expect(service.findAll).toHaveBeenCalledTimes(1);
        });
    });

    describe('findOne', () => {
        it('should return a single model', async () => {
            mockModelsService.findOne.mockResolvedValue(mockModel);

            const result = await controller.findOne('1');

            expect(result).toEqual(mockModel);
            expect(service.findOne).toHaveBeenCalledWith('1');
            expect(service.findOne).toHaveBeenCalledTimes(1);
        });

        it('should throw NotFoundException when model does not exist', async () => {
            mockModelsService.findOne.mockRejectedValue(
                new Error('Model not found'),
            );

            await expect(controller.findOne('999')).rejects.toThrow(
                'Model not found',
            );
            expect(service.findOne).toHaveBeenCalledWith('999');
        });
    });

    describe('update', () => {
        it('should update a model', async () => {
            const updateModelDto: UpdateModelDto = {
                nome: 'Corolla Updated',
            };

            const updatedModel = { ...mockModel, ...updateModelDto };
            mockModelsService.update.mockResolvedValue(updatedModel);

            const result = await controller.update('1', updateModelDto);

            expect(result).toEqual(updatedModel);
            expect(service.update).toHaveBeenCalledWith('1', updateModelDto);
            expect(service.update).toHaveBeenCalledTimes(1);
        });

        it('should throw NotFoundException when updating non-existent model', async () => {
            const updateModelDto: UpdateModelDto = {
                nome: 'Corolla Updated',
            };

            mockModelsService.update.mockRejectedValue(
                new Error('Model not found'),
            );

            await expect(controller.update('999', updateModelDto)).rejects.toThrow(
                'Model not found',
            );
        });
    });

    describe('remove', () => {
        it('should remove a model', async () => {
            mockModelsService.remove.mockResolvedValue(undefined);

            const result = await controller.remove('1');

            expect(result).toBeUndefined();
            expect(service.remove).toHaveBeenCalledWith('1');
            expect(service.remove).toHaveBeenCalledTimes(1);
        });

        it('should throw NotFoundException when removing non-existent model', async () => {
            mockModelsService.remove.mockRejectedValue(
                new Error('Model not found'),
            );

            await expect(controller.remove('999')).rejects.toThrow(
                'Model not found',
            );
        });
    });
});
