import {
  Controller,
  Post,
  Put,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from '../dto/create-product.dto';
import { AdjustProductDto } from '../dto/adjust-product.dto';
import { ProductResponseDto } from '../dto/product-response.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createProductDto: CreateProductDto,
  ): Promise<ProductResponseDto> {
    const product = await this.productsService.create(createProductDto);
    return ProductResponseDto.fromEntity(product);
  }

  @Put('adjust')
  @HttpCode(HttpStatus.OK)
  async adjust(
    @Body() adjustProductDto: AdjustProductDto,
  ): Promise<ProductResponseDto> {
    const product =
      await this.productsService.adjustQuantity(adjustProductDto);
    return ProductResponseDto.fromEntity(product);
  }

  @Get('status/:productId')
  @HttpCode(HttpStatus.OK)
  async getStatus(
    @Param('productId') productId: string,
  ): Promise<ProductResponseDto> {
    const product = await this.productsService.findById(productId);
    return ProductResponseDto.fromEntity(product);
  }
}

