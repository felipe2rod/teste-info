export const CACHE_TTL = {
  VEHICLES: 5 * 60 * 1000, // 5 minutes
  BRANDS: 10 * 60 * 1000, // 10 minutes
  MODELS: 10 * 60 * 1000, // 10 minutes
} as const;

export const CACHE_KEYS = {
  VEHICLES_ALL: 'vehicles:all',
  VEHICLE_BY_ID: (id: string) => `vehicles:${id}`,
  BRANDS_ALL: 'brands:all',
  BRAND_BY_ID: (id: string) => `brands:${id}`,
  MODELS_ALL: 'models:all',
  MODEL_BY_ID: (id: string) => `models:${id}`,
  MODELS_BY_BRAND: (brandId: string) => `models:brand:${brandId}`,
} as const;
