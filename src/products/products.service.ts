import {
  Injectable,
  ConflictException,
  NotFoundException,
  UnprocessableEntityException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Product } from '../entities/product.entity';
import { Transaction } from '../entities/transaction.entity';
import { CreateProductDto } from '../dto/create-product.dto';
import { AdjustProductDto } from '../dto/adjust-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
    private readonly dataSource: DataSource,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    // Check if product with SKU already exists
    const existingProduct = await this.productRepository.findOne({
      where: { sku: createProductDto.sku },
    });

    if (existingProduct) {
      throw new ConflictException(
        `Product with SKU ${createProductDto.sku} already exists`,
      );
    }

    try {
      const product = this.productRepository.create(createProductDto);
      return await this.productRepository.save(product);
    } catch (error) {
      throw new InternalServerErrorException('Failed to create product');
    }
  }

  async findById(id: string): Promise<Product> {
    const product = await this.productRepository.findOne({ where: { id } });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    return product;
  }

  async adjustQuantity(adjustProductDto: AdjustProductDto): Promise<Product> {
    const { productId, userId, adjustment, reason } = adjustProductDto;

    // Start a database transaction with query runner for transaction safety
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Lock the product row to prevent concurrent modifications (pessimistic locking)
      const product = await queryRunner.manager.findOne(Product, {
        where: { id: productId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!product) {
        throw new NotFoundException(`Product with ID ${productId} not found`);
      }

      // Calculate new quantity
      const quantityBefore = product.quantity;
      const quantityAfter = quantityBefore + adjustment;

      // Validate that quantity doesn't go negative
      if (quantityAfter < 0) {
        throw new UnprocessableEntityException(
          `Insufficient stock. Current quantity: ${quantityBefore}, Adjustment: ${adjustment}`,
        );
      }

      // Update product quantity
      product.quantity = quantityAfter;
      await queryRunner.manager.save(Product, product);

      // Create transaction record
      const transaction = queryRunner.manager.create(Transaction, {
        productId,
        userId,
        quantityBefore,
        quantityAfter,
        quantityChanged: adjustment,
        reason,
      });
      await queryRunner.manager.save(Transaction, transaction);

      // Commit the transaction
      await queryRunner.commitTransaction();

      return product;
    } catch (error) {
      // Rollback transaction on error
      await queryRunner.rollbackTransaction();

      // Re-throw known exceptions
      if (
        error instanceof NotFoundException ||
        error instanceof UnprocessableEntityException
      ) {
        throw error;
      }

      // Handle unexpected errors
      throw new InternalServerErrorException(
        'Failed to adjust product quantity',
      );
    } finally {
      // Release the query runner
      await queryRunner.release();
    }
  }
}
