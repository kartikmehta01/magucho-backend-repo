import { Inject, Injectable, BadRequestException } from '@nestjs/common';
import { Company } from './entities/company.entity';
import { BaseFilterDto } from 'src/common/dtos/base-filter.dto';
import { PAGINATION } from 'src/common/constants';
import { ClassProperty } from 'src/common/types/common.type';
import { InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import { DeepPartial } from 'typeorm';
import { CompanyAddress, User, VendorRequest } from '../entities';
import { getfilterCondition } from 'src/common/helpers/string.helper';
import { CompanyAddressServiceInterface } from './interfaces/company-address.service.interface';
import { CompanyAddressRepositoryInterface } from './interfaces/company-address.repository.interface';
import { AddressDto } from 'src/common/dtos/address.dto';

@Injectable()
export class CompanyAddressService implements CompanyAddressServiceInterface {
  constructor(
    @Inject('CompanyAddressRepositoryInterface')
    public readonly companyAddressRepository: CompanyAddressRepositoryInterface,
    @InjectMapper() private readonly companyMapper: Mapper,
  ) {}

  async create(data: AddressDto): Promise<AddressDto> {
    var companyAddress = await this.companyMapper.mapAsync(
      data,
      AddressDto,
      CompanyAddress,
    );
    companyAddress = await this.companyAddressRepository.save(companyAddress);
    var companyAddressDto = await this.companyMapper.mapAsync(
      companyAddress,
      CompanyAddress,
      AddressDto,
    );
    return companyAddressDto;
  }

  async findAll(
    filter: BaseFilterDto<CompanyAddress>,
  ): Promise<PaginatedResponse<AddressDto>> {
    const builder = this.companyAddressRepository.advanceFilterBuilder(filter);
    const totalCount = await builder.getCount();
    const companyAddresses = await builder.getMany();
    return {
      totalCount,
      page: filter.page ?? PAGINATION.PAGE,
      limit: filter.limit ?? PAGINATION.LIMIT,
      rows: await this.companyMapper.mapArrayAsync(
        companyAddresses,
        CompanyAddress,
        AddressDto,
      ),
    };
  }

  async update(
    companyId: string,
    updatedDto: AddressDto,
    updatedByUserId: string,
  ): Promise<AddressDto> {
    //TODO: check existing email in case company is approved
    const updates: DeepPartial<Company> = {
      ...updatedDto,
      updatedById: updatedByUserId,
      id: companyId,
    };
    await this.companyAddressRepository.saveWithAudit(updates, updatedByUserId);
    return this.companyMapper.mapAsync(updates, CompanyAddress, AddressDto);
  }

  async remove(id: string): Promise<string> {
    const companyAddress =
      await this.companyAddressRepository.findOneOrThrowError({
        where: {
          id,
        },
      });

    if (!companyAddress) {
      throw new BadRequestException('Company Address not found');
    }

    const deletedCompanyAddress =
      await this.companyAddressRepository.softRemove(companyAddress);

    return deletedCompanyAddress.id;
  }

  async find(idOrSlug: string): Promise<AddressDto> {
    const companyAddress = await this.companyAddressRepository
      .advanceFilterBuilder({
        where: getfilterCondition(idOrSlug),
        relations: {
          address: true,
          vendorRequest: ['id', 'status'] as ClassProperty<VendorRequest>,
        },
      })
      .getOne();

    if (!companyAddress) {
      throw new BadRequestException('Company address not found');
    }

    return this.companyMapper.mapAsync(
      companyAddress,
      CompanyAddress,
      AddressDto,
    );
  }
}
