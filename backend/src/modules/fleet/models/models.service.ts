import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Model } from './entities/model.entity';
import { CreateModelDto } from './dto/create-model.dto';
import { UpdateModelDto } from './dto/update-model.dto';

@Injectable()
export class ModelsService {
  constructor(
    @InjectRepository(Model)
    private modelsRepository: Repository<Model>,
  ) {}

  async create(createModelDto: CreateModelDto): Promise<Model> {
    const model = this.modelsRepository.create(createModelDto);
    return await this.modelsRepository.save(model);
  }

  async findAll(): Promise<Model[]> {
    return await this.modelsRepository.find({
      relations: ['brand', 'vehicles'],
      order: { nome: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Model> {
    const model = await this.modelsRepository.findOne({
      where: { id },
      relations: ['brand', 'vehicles'],
    });

    if (!model) {
      throw new NotFoundException(`Model with ID ${id} not found`);
    }

    return model;
  }

  async findByBrand(brandId: string): Promise<Model[]> {
    return await this.modelsRepository.find({
      where: { brandId },
      relations: ['brand'],
      order: { nome: 'ASC' },
    });
  }

  async update(id: string, updateModelDto: UpdateModelDto): Promise<Model> {
    const model = await this.findOne(id);
    Object.assign(model, updateModelDto);
    return await this.modelsRepository.save(model);
  }

  async remove(id: string): Promise<void> {
    const model = await this.findOne(id);
    await this.modelsRepository.remove(model);
  }
}
