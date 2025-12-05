import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ModelsService } from './models.service';
import { CreateModelDto } from './dto/create-model.dto';
import { UpdateModelDto } from './dto/update-model.dto';

@ApiTags('models')
@Controller('models')
export class ModelsController {
  constructor(private readonly modelsService: ModelsService) {}

  @Post()
  @ApiOperation({ summary: 'Criar um novo modelo' })
  @ApiResponse({ status: 201, description: 'Modelo criado com sucesso.' })
  create(@Body() createModelDto: CreateModelDto) {
    return this.modelsService.create(createModelDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos os modelos' })
  @ApiQuery({
    name: 'brandId',
    required: false,
    description: 'Filtrar modelos por ID da marca',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de modelos retornada com sucesso.',
  })
  findAll(@Query('brandId') brandId?: string) {
    if (brandId) {
      return this.modelsService.findByBrand(brandId);
    }
    return this.modelsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar um modelo pelo ID' })
  @ApiResponse({ status: 200, description: 'Modelo encontrado.' })
  @ApiResponse({ status: 404, description: 'Modelo não encontrado.' })
  findOne(@Param('id') id: string) {
    return this.modelsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar um modelo' })
  @ApiResponse({ status: 200, description: 'Modelo atualizado com sucesso.' })
  update(@Param('id') id: string, @Body() updateModelDto: UpdateModelDto) {
    return this.modelsService.update(id, updateModelDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover um modelo' })
  @ApiResponse({ status: 200, description: 'Modelo removido com sucesso.' })
  remove(@Param('id') id: string) {
    return this.modelsService.remove(id);
  }
}
