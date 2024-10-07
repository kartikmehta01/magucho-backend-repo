import { TransactionBaseFilterDto } from 'src/common/dtos/transaction-base-filter.dto';
import { TransactionDto } from '../dtos/transaction.dto';
import { PayoutDto } from '../dtos/payout.dto';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { Payout } from '../entities/payout.entity';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';

export interface PayoutServiceInterface {
  getTransactionsReadyForSettlement(
    filter: TransactionBaseFilterDto,
  ): Promise<TransactionDto[]>;

  getSales(
    filter: TransactionBaseFilterDto,
  ): Promise<PaginatedResponse<TransactionDto>>;

  findAllPayouts(
    filter: BaseFilterDto<Payout>,
    user: AuthPayload,
  ): Promise<PaginatedResponse<PayoutDto>>;

  getPayoutDetails(id: string, user: AuthPayload): Promise<PayoutDto>;

  addPayout(payoutDto: PayoutDto, user: AuthPayload): Promise<PayoutDto>;

  updatePayout(
    id: string,
    updatePayoutDto: PayoutDto,
    user: AuthPayload,
  ): Promise<PayoutDto>;
}
