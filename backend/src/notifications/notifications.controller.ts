import { Controller, Inject } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { Logger } from 'winston';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import type {
    VehicleCreatedEvent,
    VehicleUpdatedEvent,
    VehicleDeletedEvent,
} from '../interfaces/events.interface';

@Controller()
export class NotificationsController {
    constructor(
        @Inject(WINSTON_MODULE_PROVIDER)
        private readonly logger: Logger,
    ) { }

    @EventPattern('vehicle.created')
    handleVehicleCreated(@Payload() data: VehicleCreatedEvent) {
        this.logger.info('Vehicle created event received', {
            vehicleId: data.id,
            placa: data.placa,
        });
    }

    @EventPattern('vehicle.updated')
    handleVehicleUpdated(@Payload() data: VehicleUpdatedEvent) {
        this.logger.info('Vehicle updated event received', {
            vehicleId: data.id,
            placa: data.placa,
        });
    }

    @EventPattern('vehicle.deleted')
    handleVehicleDeleted(@Payload() data: VehicleDeletedEvent) {
        this.logger.info('Vehicle deleted event received', { vehicleId: data.id });
    }
}
