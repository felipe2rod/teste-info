export const ERROR_MESSAGES = {
  // Vehicles
  VEHICLE_NOT_FOUND: (id: string) => `Veículo com ID ${id} não encontrado`,
  PLACA_ALREADY_EXISTS: 'Placa já cadastrada',
  CHASSI_ALREADY_EXISTS: 'Chassi já cadastrado',
  RENAVAM_ALREADY_EXISTS: 'Renavam já cadastrado',

  // Brands
  BRAND_NOT_FOUND: (id: string) => `Brand with ID ${id} not found`,

  // Models
  MODEL_NOT_FOUND: (id: string) => `Model with ID ${id} not found`,
} as const;
