import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { TransactionResponseDto } from '../dto/transaction-response.dto';

@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(): Promise<TransactionResponseDto[]> {
    const transactions = await this.transactionsService.findAll();
    return transactions.map((transaction) =>
      TransactionResponseDto.fromEntity(transaction),
    );
  }
}

