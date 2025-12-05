export interface VehicleCreatedEvent {
  id: string;
  placa: string;
  modelId: string;
}

export interface VehicleUpdatedEvent {
  id: string;
  placa: string;
}

export interface VehicleDeletedEvent {
  id: string;
}
