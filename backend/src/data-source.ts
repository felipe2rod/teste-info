import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { Vehicle } from './modules/fleet/vehicles/entities/vehicle.entity';
import { Brand } from './modules/fleet/brands/entities/brand.entity';
import { Model } from './modules/fleet/models/entities/model.entity';

// Load environment variables
config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT ?? '5432', 10),
  username: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'vehicles_db',
  entities: [Brand, Model, Vehicle],
  migrations: ['src/migrations/*.ts'],
  synchronize: false,
  logging: true,
});
