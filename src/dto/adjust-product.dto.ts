import { IsNotEmpty, IsNumber, IsString, IsUUID } from 'class-validator';

export class AdjustProductDto {
  @IsNotEmpty({ message: 'Product ID is required' })
  @IsUUID('4', { message: 'Product ID must be a valid UUID' })
  productId: string;

  @IsNotEmpty({ message: 'User ID is required' })
  @IsUUID('4', { message: 'User ID must be a valid UUID' })
  userId: string;

  @IsNotEmpty({ message: 'Adjustment is required' })
  @IsNumber({}, { message: 'Adjustment must be a number' })
  adjustment: number;

  @IsNotEmpty({ message: 'Reason is required' })
  @IsString({ message: 'Reason must be a string' })
  reason: string;
}

