/* istanbul ignore file */
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import { createMap, forMember, mapFrom, Mapper } from '@automapper/core';
import { Injectable } from '@nestjs/common';
import { ReportDto } from './dtos/report.dto';
import { ReportView } from './entities/report-view.entity';
import { getDateInStringFormat } from 'src/common/helpers/date-time.helper';
import { TransactionType } from 'src/common/types/transaction.type';

@Injectable()
export class InvoiceMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  override get profile() {
    return (mapper) => {
      createMap(
        mapper,
        ReportView,
        ReportDto,
        forMember(
          (dest) => dest.transactionDate,
          mapFrom((src) => getDateInStringFormat(src.createdAt)),
        ),
        forMember(
          (dest) => dest.invoiceDate,
          mapFrom((src) => getDateInStringFormat(src.invoiceDate)),
        ),
        forMember(
          (dest) => dest.netPgFee,
          mapFrom((src) => (isNaN(src.netPgFee) ? 0 : src.netPgFee)),
        ),
        forMember(
          (dest) => dest.netCommission,
          mapFrom((src) =>
            src.transactionType === TransactionType.REFUND
              ? src.commission + src.commissionTax
              : src.netCommission,
          ),
        ),
      );
    };
  }
}
