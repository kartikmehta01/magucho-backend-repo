/* istanbul ignore file */
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import {
  createMap,
  extend,
  forMember,
  mapFrom,
  Mapper,
  mapWith,
} from '@automapper/core';
import { Injectable } from '@nestjs/common';
import { Company } from './entities/company.entity';
import { ViewCompanyDto } from './dto/view-company.dto';
import { CreateCompanyDto } from './dto/create-company.dto';
import slugify from 'slugify';
import { Address } from 'src/common/entities/address.entity';
import { AddressDto } from 'src/common/dtos/address.dto';
import { CompanyAddress } from './entities/company-address.entity';
import { Role } from 'src/common/types/role';
import { CompanyProfileDto } from './dto/company-profile.dto';
import { CompanyBankAccount, Experience, Product, Training } from '../entities';
import { ViewAssetListingDto } from 'src/common/dtos/view-asset-listing-item.dto';
import { AssetImage } from 'src/common/entities/asset-image.entity';
import { CompanyContact } from './entities/company-contact.entity';
import { ContactDto } from './dto/contact.dto';
import { BankAccountDto } from 'src/common/dtos/bank-account.dto';
import { UserInfoDto } from '../user/dto/user-info.dto';

@Injectable()
export class CompanyMapperProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  createAssetMap<TAsset extends { images: AssetImage[] }>(
    mapper,
    assetClass: new () => TAsset,
  ) {
    createMap(
      mapper,
      assetClass,
      ViewAssetListingDto,
      forMember(
        (dest) => dest.primaryImagePublicUrl,
        mapFrom((src) => {
          const primaryImage = src.images.find((img) => img.isPrimary);
          return primaryImage ? primaryImage.publicUrl : null;
        }),
      ),
    );
  }

  override get profile() {
    return (mapper) => {
      createMap(
        mapper,
        Company,
        ViewCompanyDto,
        forMember(
          (dest) => dest.address,
          mapWith(AddressDto, CompanyAddress, (src) => src.addresses?.[0]),
        ),
        forMember(
          (dest) => dest.requestId,
          mapFrom((src) => src.vendorRequest?.id),
        ),
        forMember(
          (dest) => dest.logo,
          mapFrom((src) => src.logo),
        ),
        forMember(
          (dest) => dest.vendorId,
          mapFrom((src) => {
            const vendor = src.userRoleCompanies?.find(
              (item) => item.role.name === Role.VENDOR,
            )?.user;
            if (!vendor) return null;
            return vendor.id;
          }),
        ),
        forMember(
          (dest) => dest.vendorName,
          mapFrom((src) => {
            const vendor = src.userRoleCompanies?.find(
              (item) => item.role.name === Role.VENDOR,
            )?.user;
            if (!vendor) return 'Vendor Not Available';
            return `${vendor.firstName} ${vendor.lastName ?? ''}`.trim();
          }),
        ),
        forMember(
          (dest) => dest.vendorEmail,
          mapFrom((src) => {
            const vendor = src.userRoleCompanies?.find(
              (item) => item.role.name === Role.VENDOR,
            )?.user;
            if (!vendor) return 'Vendor Not Available';
            return vendor.email;
          }),
        ),
        forMember(
          (dest) => dest.profilePic,
          mapFrom((src) => {
            const vendor = src.userRoleCompanies?.find(
              (item) => item.role.name === Role.VENDOR,
            )?.user;
            if (!vendor) return 'Vendor Not Available';
            return vendor.profilePic?.publicUrl;
          }),
        ),
      );

      createMap(
        mapper,
        CreateCompanyDto,
        Company,
        forMember(
          (dest) => dest.slug,
          mapFrom((src) =>
            src?.displayName
              ? slugify(src.displayName, { lower: true })
              : undefined,
          ),
        ),
        forMember(
          (dest) => dest.addresses,
          mapWith(CompanyAddress, AddressDto, (src) => src.addresses),
        ),
        forMember(
          (dest) => dest.logo,
          mapFrom((src) => src.logo),
        ),
        forMember(
          (dest) => dest.displayName,
          mapFrom((src) => src.displayName || src.name),
        ),
      );

      createMap(mapper, CompanyAddress, AddressDto);
      createMap(mapper, AddressDto, CompanyAddress);

      createMap(mapper, CompanyContact, ContactDto);
      createMap(mapper, ContactDto, CompanyContact);

      this.createAssetMap(mapper, Training);
      this.createAssetMap(mapper, Product);
      this.createAssetMap(mapper, Experience);

      createMap(
        mapper,
        Company,
        CompanyProfileDto,
        // extend(Company, ViewCompanyDto),
        forMember(
          (dest) => dest.logo,
          mapFrom((src) => src.logo),
        ),
        forMember(
          (dest) => dest.companyContacts,
          mapWith(ContactDto, CompanyContact, (src) => {
            const primaryContact = src.contacts.find(
              (contact) => contact.isAdmin,
            );
            return primaryContact ? [primaryContact] : [];
          }),
        ),
        forMember(
          (dest) => dest.companyAddresses,
          mapWith(AddressDto, CompanyAddress, (src) => {
            const primaryAddress = src.addresses.find(
              (address) => address.isVerified,
            );
            return primaryAddress ? [primaryAddress] : [];
          }),
        ),
        // forMember(
        //   (dest) => dest.trainingsPublished,
        //   mapWith(ViewAssetListingDto, Training, (src) => src.trainings),
        // ),
      );

      createMap(mapper, CompanyBankAccount, BankAccountDto);
      createMap(
        mapper,
        BankAccountDto,
        CompanyBankAccount,
        forMember(
          (dest) => dest.ifscCode,
          mapFrom((src) => src.ifscCode?.toUpperCase()),
        ),
      );

      createMap(
        mapper,
        UserInfoDto,
        ContactDto,
        forMember(
          (dest) => dest.name,
          mapFrom((src) => [src.firstName, src.lastName].join(' ')),
        ),
      );
    };
  }
}
