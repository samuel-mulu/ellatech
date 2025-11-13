import { Product } from '../entities/product.entity';

export class ProductResponseDto {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  price: number;
  createdAt: Date;
  updatedAt: Date;

  static fromEntity(product: Product): ProductResponseDto {
    const response = new ProductResponseDto();
    response.id = product.id;
    response.name = product.name;
    response.sku = product.sku;
    response.quantity = product.quantity;
    response.price = Number(product.price);
    response.createdAt = product.createdAt;
    response.updatedAt = product.updatedAt;
    return response;
  }
}

