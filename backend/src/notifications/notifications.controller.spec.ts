import { Test, TestingModule } from '@nestjs/testing';
import { NotificationsController } from './notifications.controller';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import type {
    VehicleCreatedEvent,
    VehicleUpdatedEvent,
    VehicleDeletedEvent,
} from '../interfaces/events.interface';

describe('NotificationsController', () => {
    let controller: NotificationsController;
    let logger: any;

    const mockLogger = {
        info: jest.fn(),
        error: jest.fn(),
        warn: jest.fn(),
        debug: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [NotificationsController],
            providers: [
                {
                    provide: WINSTON_MODULE_PROVIDER,
                    useValue: mockLogger,
                },
            ],
        }).compile();

        controller = module.get<NotificationsController>(NotificationsController);
        logger = module.get(WINSTON_MODULE_PROVIDER);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('handleVehicleCreated', () => {
        it('should log vehicle created event', () => {
            const event: VehicleCreatedEvent = {
                id: '1',
                placa: 'ABC1234',
                modelId: 'model-1',
            };

            controller.handleVehicleCreated(event);

            expect(logger.info).toHaveBeenCalledTimes(1);
            expect(logger.info).toHaveBeenCalledWith(
                'Vehicle created event received',
                {
                    vehicleId: event.id,
                    placa: event.placa,
                },
            );
        });

        it('should handle multiple vehicle created events', () => {
            const events: VehicleCreatedEvent[] = [
                { id: '1', placa: 'ABC1234', modelId: 'model-1' },
                { id: '2', placa: 'XYZ5678', modelId: 'model-2' },
            ];

            events.forEach((event) => controller.handleVehicleCreated(event));

            expect(logger.info).toHaveBeenCalledTimes(2);
        });
    });

    describe('handleVehicleUpdated', () => {
        it('should log vehicle updated event', () => {
            const event: VehicleUpdatedEvent = {
                id: '1',
                placa: 'ABC1234',
            };

            controller.handleVehicleUpdated(event);

            expect(logger.info).toHaveBeenCalledTimes(1);
            expect(logger.info).toHaveBeenCalledWith(
                'Vehicle updated event received',
                {
                    vehicleId: event.id,
                    placa: event.placa,
                },
            );
        });

        it('should handle vehicle updated event with different data', () => {
            const event: VehicleUpdatedEvent = {
                id: '999',
                placa: 'XYZ9999',
            };

            controller.handleVehicleUpdated(event);

            expect(logger.info).toHaveBeenCalledWith(
                'Vehicle updated event received',
                {
                    vehicleId: '999',
                    placa: 'XYZ9999',
                },
            );
        });
    });

    describe('handleVehicleDeleted', () => {
        it('should log vehicle deleted event', () => {
            const event: VehicleDeletedEvent = {
                id: '1',
            };

            controller.handleVehicleDeleted(event);

            expect(logger.info).toHaveBeenCalledTimes(1);
            expect(logger.info).toHaveBeenCalledWith(
                'Vehicle deleted event received',
                { vehicleId: event.id },
            );
        });

        it('should handle vehicle deleted event with different id', () => {
            const event: VehicleDeletedEvent = {
                id: '999',
            };

            controller.handleVehicleDeleted(event);

            expect(logger.info).toHaveBeenCalledWith(
                'Vehicle deleted event received',
                { vehicleId: '999' },
            );
        });

        it('should handle multiple vehicle deleted events', () => {
            const events: VehicleDeletedEvent[] = [{ id: '1' }, { id: '2' }];

            events.forEach((event) => controller.handleVehicleDeleted(event));

            expect(logger.info).toHaveBeenCalledTimes(2);
        });
    });
});
