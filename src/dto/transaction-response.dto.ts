import { Transaction } from '../entities/transaction.entity';

export class TransactionResponseDto {
  id: string;
  productId: string;
  productName: string;
  userId: string;
  userName: string;
  quantityBefore: number;
  quantityAfter: number;
  quantityChanged: number;
  reason: string;
  timestamp: Date;

  static fromEntity(transaction: Transaction): TransactionResponseDto {
    const response = new TransactionResponseDto();
    response.id = transaction.id;
    response.productId = transaction.productId;
    response.productName = transaction.product?.name || 'N/A';
    response.userId = transaction.userId;
    response.userName = transaction.user?.name || 'N/A';
    response.quantityBefore = transaction.quantityBefore;
    response.quantityAfter = transaction.quantityAfter;
    response.quantityChanged = transaction.quantityChanged;
    response.reason = transaction.reason;
    response.timestamp = transaction.timestamp;
    return response;
  }
}

