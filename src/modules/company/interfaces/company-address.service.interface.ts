import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { Company, CompanyAddress } from '../../entities';
import { CreateCompanyDto } from '../dto/create-company.dto';
import { ViewCompanyDto } from '../dto/view-company.dto';
import { UUID } from 'crypto';
import { AddressDto } from 'src/common/dtos/address.dto';

export interface CompanyAddressServiceInterface {
  create(data: AddressDto): Promise<AddressDto>;

  update(
    companyAddressId: string,
    updatedCompanyAddress: AddressDto,
    updateByUserId: string,
  ): Promise<AddressDto>;

  findAll(
    options?: BaseFilterDto<CompanyAddress>,
  ): Promise<PaginatedResponse<AddressDto>>;

  remove(id: string): Promise<string>;

  find(id: string): Promise<AddressDto>;
}
