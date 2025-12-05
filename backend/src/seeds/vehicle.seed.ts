import { AppDataSource } from '../data-source';
import { Vehicle } from '../modules/fleet/vehicles/entities/vehicle.entity';
import { Brand } from '../modules/fleet/brands/entities/brand.entity';
import { Model } from '../modules/fleet/models/entities/model.entity';

// Brand data
const brandSeedData = [
  { nome: 'Volkswagen', pais: 'Alemanha' },
  { nome: 'Fiat', pais: 'Itália' },
  { nome: 'Chevrolet', pais: 'Estados Unidos' },
  { nome: 'Toyota', pais: 'Japão' },
  { nome: 'Honda', pais: 'Japão' },
  { nome: 'Hyundai', pais: 'Coreia do Sul' },
  { nome: 'Renault', pais: 'França' },
  { nome: 'Jeep', pais: 'Estados Unidos' },
];

// Model data (will be associated with brands)
const modelSeedData = [
  { nome: 'Gol', brandNome: 'Volkswagen' },
  { nome: 'Polo', brandNome: 'Volkswagen' },
  { nome: 'T-Cross', brandNome: 'Volkswagen' },
  { nome: 'Virtus', brandNome: 'Volkswagen' },
  { nome: 'Uno', brandNome: 'Fiat' },
  { nome: 'Argo', brandNome: 'Fiat' },
  { nome: 'Onix', brandNome: 'Chevrolet' },
  { nome: 'Tracker', brandNome: 'Chevrolet' },
  { nome: 'Corolla', brandNome: 'Toyota' },
  { nome: 'Yaris', brandNome: 'Toyota' },
  { nome: 'Civic', brandNome: 'Honda' },
  { nome: 'HR-V', brandNome: 'Honda' },
  { nome: 'HB20', brandNome: 'Hyundai' },
  { nome: 'Kwid', brandNome: 'Renault' },
  { nome: 'Compass', brandNome: 'Jeep' },
];

// Vehicle data (will be associated with models)
const vehicleSeedData = [
  {
    placa: 'ABC1234',
    chassi: '9BWZZZ377VT004251',
    renavam: '12345678901',
    modelNome: 'Gol',
    ano: 2020,
  },
  {
    placa: 'DEF5678',
    chassi: '8AFZZZ54A7W123456',
    renavam: '23456789012',
    modelNome: 'Uno',
    ano: 2019,
  },
  {
    placa: 'GHJ1K23',
    chassi: '9BGRD08X04G117974',
    renavam: '34567890123',
    modelNome: 'Onix',
    ano: 2021,
  },
  {
    placa: 'XYZ9A87',
    chassi: '93Y3SRD68FJ123789',
    renavam: '45678901234',
    modelNome: 'Corolla',
    ano: 2022,
  },
  {
    placa: 'LMN2B34',
    chassi: 'JHMZE2H58ES123456',
    renavam: '56789012345',
    modelNome: 'Civic',
    ano: 2023,
  },
  {
    placa: 'PQR3C45',
    chassi: '8AWZZZ54A9W987654',
    renavam: '67890123456',
    modelNome: 'HB20',
    ano: 2021,
  },
  {
    placa: 'STU4D56',
    chassi: '9BFZF55B0P8123456',
    renavam: '78901234567',
    modelNome: 'Kwid',
    ano: 2020,
  },
  {
    placa: 'VWX5E67',
    chassi: '9BD15CEJXE1234567',
    renavam: '89012345678',
    modelNome: 'Argo',
    ano: 2022,
  },
  {
    placa: 'YZA6F78',
    chassi: '9BWAA05U0PT123456',
    renavam: '90123456789',
    modelNome: 'Polo',
    ano: 2023,
  },
  {
    placa: 'BCD7G89',
    chassi: '8AP195746LE654321',
    renavam: '01234567890',
    modelNome: 'Compass',
    ano: 2024,
  },
  {
    placa: 'EFG8H90',
    chassi: '9BWHE21J0P4567890',
    renavam: '11223344556',
    modelNome: 'T-Cross',
    ano: 2024,
  },
  {
    placa: 'HJK9J01',
    chassi: '93YESRD68FJ987654',
    renavam: '22334455667',
    modelNome: 'Yaris',
    ano: 2023,
  },
  {
    placa: 'MNP1K12',
    chassi: '9BWDB45U3PT456789',
    renavam: '33445566778',
    modelNome: 'Virtus',
    ano: 2025,
  },
  {
    placa: 'QRS2L23',
    chassi: 'JHMGK5H50ES789012',
    renavam: '44556677889',
    modelNome: 'HR-V',
    ano: 2024,
  },
  {
    placa: 'TUV3M34',
    chassi: '9BGKS69X0MG345678',
    renavam: '55667788990',
    modelNome: 'Tracker',
    ano: 2025,
  },
];

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seed...');

    // Initialize the data source
    await AppDataSource.initialize();
    console.log('✅ Data source initialized');

    const brandRepository = AppDataSource.getRepository(Brand);
    const modelRepository = AppDataSource.getRepository(Model);
    const vehicleRepository = AppDataSource.getRepository(Vehicle);

    // Clear existing data (using TRUNCATE CASCADE to handle foreign keys)
    console.log('🗑️  Clearing existing data...');
    await AppDataSource.query(
      'TRUNCATE TABLE vehicles, models, brands RESTART IDENTITY CASCADE',
    );
    console.log('✅ Cleared existing data');

    // Create brands
    console.log('\n📦 Creating brands...');
    const brandMap = new Map<string, Brand>();
    for (const brandData of brandSeedData) {
      const brand = brandRepository.create(brandData);
      const savedBrand = await brandRepository.save(brand);
      brandMap.set(savedBrand.nome, savedBrand);
      console.log(`✅ Created brand: ${savedBrand.nome} (${savedBrand.pais})`);
    }

    // Create models
    console.log('\n🚗 Creating models...');
    const modelMap = new Map<string, Model>();
    for (const modelData of modelSeedData) {
      const brand = brandMap.get(modelData.brandNome);
      if (!brand) {
        console.error(`❌ Brand not found: ${modelData.brandNome}`);
        continue;
      }

      const model = modelRepository.create({
        nome: modelData.nome,
        brandId: brand.id,
      });
      const savedModel = await modelRepository.save(model);
      modelMap.set(savedModel.nome, savedModel);
      console.log(`✅ Created model: ${savedModel.nome} (${brand.nome})`);
    }

    // Create vehicles
    console.log('\n🚙 Creating vehicles...');
    for (const vehicleData of vehicleSeedData) {
      const model = modelMap.get(vehicleData.modelNome);
      if (!model) {
        console.error(`❌ Model not found: ${vehicleData.modelNome}`);
        continue;
      }

      const vehicle = vehicleRepository.create({
        placa: vehicleData.placa,
        chassi: vehicleData.chassi,
        renavam: vehicleData.renavam,
        modelId: model.id,
        ano: vehicleData.ano,
      });
      await vehicleRepository.save(vehicle);
      console.log(`✅ Created vehicle: ${model.nome} (${vehicleData.placa})`);
    }

    console.log(`\n🎉 Successfully seeded database!`);
    console.log(`   - ${brandSeedData.length} brands`);
    console.log(`   - ${modelSeedData.length} models`);
    console.log(`   - ${vehicleSeedData.length} vehicles`);

    await AppDataSource.destroy();
    console.log('✅ Data source closed');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed
seedDatabase();
