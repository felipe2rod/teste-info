import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';

@Controller()
export class NotificationsController {
    @EventPattern('vehicle.created')
    handleVehicleCreated(@Payload() data: any) {
        console.log('🚗 [WORKER] Veículo criado:', data);
        // Here you could send emails, notifications, or process other business logic
    }

    @EventPattern('vehicle.updated')
    handleVehicleUpdated(@Payload() data: any) {
        console.log('🔄 [WORKER] Veículo atualizado:', data);
    }

    @EventPattern('vehicle.deleted')
    handleVehicleDeleted(@Payload() data: any) {
        console.log('🗑️  [WORKER] Veículo deletado:', data);
    }
}
