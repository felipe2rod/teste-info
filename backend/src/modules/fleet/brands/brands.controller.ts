import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { BrandsService } from './brands.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';

@ApiTags('brands')
@Controller('brands')
export class BrandsController {
  constructor(private readonly brandsService: BrandsService) {}

  @Post()
  @ApiOperation({ summary: 'Criar uma nova marca' })
  @ApiResponse({ status: 201, description: 'Marca criada com sucesso.' })
  create(@Body() createBrandDto: CreateBrandDto) {
    return this.brandsService.create(createBrandDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas as marcas' })
  @ApiResponse({
    status: 200,
    description: 'Lista de marcas retornada com sucesso.',
  })
  findAll() {
    return this.brandsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar uma marca pelo ID' })
  @ApiResponse({ status: 200, description: 'Marca encontrada.' })
  @ApiResponse({ status: 404, description: 'Marca não encontrada.' })
  findOne(@Param('id') id: string) {
    return this.brandsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar uma marca' })
  @ApiResponse({ status: 200, description: 'Marca atualizada com sucesso.' })
  update(@Param('id') id: string, @Body() updateBrandDto: UpdateBrandDto) {
    return this.brandsService.update(id, updateBrandDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover uma marca' })
  @ApiResponse({ status: 200, description: 'Marca removida com sucesso.' })
  remove(@Param('id') id: string) {
    return this.brandsService.remove(id);
  }
}
