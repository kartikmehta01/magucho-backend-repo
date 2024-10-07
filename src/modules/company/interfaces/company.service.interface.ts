import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { Company } from '../../entities';
import { CreateCompanyDto } from '../dto/create-company.dto';
import { ViewCompanyDto } from '../dto/view-company.dto';
import { UpdateAssetStatusDto } from 'src/common/dtos/update-asset-status.dto';
import { CompanyProfileDto } from '../dto/company-profile.dto';
import { AddressDto } from 'src/common/dtos/address.dto';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { ContactDto } from '../dto/contact.dto';
import { BankAccountDto } from 'src/common/dtos/bank-account.dto';
import { SelectionFilterDto } from 'src/common/dtos/selection-filter.dto';
import { ValueLabelPair } from 'src/common/types/common.type';
import { CompanyStatusDto } from '../dto/company-status.dto';
import { CompanyDashboardDto } from '../dto/company-dashboard.dto';
import { Role } from 'src/common/types/role';
import { SecretAuthDto } from 'src/common/dtos/secret-auth.dto';

export interface CompanyServiceInterface {
  create(
    data: CreateCompanyDto,
    createdByUserId: string,
  ): Promise<ViewCompanyDto>;
  setRatings(data: SecretAuthDto): Promise<any>;
  update(
    companyId: string,
    updatedCompany: CreateCompanyDto,
    updateByUserId: string,
    userRole?: string,
  ): Promise<ViewCompanyDto>;
  findAll(
    options?: BaseFilterDto<Company>,
  ): Promise<PaginatedResponse<ViewCompanyDto>>;
  searchCompanies(keyword: string, user: AuthPayload): Promise<any>;
  selectCompanies(
    filter: SelectionFilterDto,
  ): Promise<ValueLabelPair<Company>[]>;
  remove(id: string, removedByUserId: string): Promise<DeleteResponse>;

  find(id: string): Promise<ViewCompanyDto>;

  updateCompanyStatus(
    companyId: string,
    updateCompanyStatusDto: CompanyStatusDto,
    updatedByUser: AuthPayload,
  ): Promise<CompanyStatusDto>;

  getProfile(id: string): Promise<CompanyProfileDto>;
  getDashboardData(id: string, role: Role): Promise<CompanyDashboardDto>;

  getAddresses(id: string): Promise<AddressDto[]>;
  getAddress(addressid: string): Promise<AddressDto>;
  createAddress(data: AddressDto, user: AuthPayload);
  updateAddress(data: AddressDto, addressId: string, user: AuthPayload);
  removeAddress(id: string, user: AuthPayload): Promise<DeleteResponse>;

  getContacts(id: string): Promise<ContactDto[]>;
  getContact(contactId: string): Promise<ContactDto>;
  createContact(data: ContactDto, user: AuthPayload);
  updateContact(data: ContactDto, contactId: string, user: AuthPayload);
  removeContact(id: string, user: AuthPayload): Promise<DeleteResponse>;

  getBankAccounts(id: string): Promise<BankAccountDto[]>;
  getBankAccount(
    bankAccountId: string,
    user: AuthPayload,
  ): Promise<BankAccountDto>;
  createBankAccount(data: BankAccountDto, user: AuthPayload);
  updateBankAccount(
    data: BankAccountDto,
    bankAccountId: string,
    user: AuthPayload,
  );
  removeBankAccount(id: string, user: AuthPayload): Promise<DeleteResponse>;
}
