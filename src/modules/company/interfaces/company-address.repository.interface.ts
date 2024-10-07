import { BaseRepositoryInterface } from 'src/repositories/base/base.interface.repository';
import { Company, CompanyAddress } from '../../entities';

export interface CompanyAddressRepositoryInterface
  extends BaseRepositoryInterface<CompanyAddress> { }
