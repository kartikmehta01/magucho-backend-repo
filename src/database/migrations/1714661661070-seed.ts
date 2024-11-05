import {
  BookingStatus,
  Company,
  Role,
  TaxSlab,
  User,
} from '../../modules/entities';
import { Role as RoleEnum } from '../../common/types/role';
import { Tables } from '../tables.enum';
import { password } from '../../common/utility';
import { MigrationInterface, QueryRunner } from 'typeorm';
import { OrganizationType } from '../../common/types/organization.type';
import { VerificationStatus } from '../../common/types/kyc.type';
import { BookingStatusType } from '../../common/types/booking-status.type';
import { TaxSlabType } from '../../common/types/tax-slab.type';
import { ADMIN_ID, MAGUCHO_COMPANY_ID } from '../seed-constants';

export class Seed1714661661070 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Seed Roles
    await queryRunner.manager.save(
      queryRunner.manager.create<Role>(Role, [
        {
          name: RoleEnum.ADMIN,
          id: '8e443051-5c00-4230-9747-b65f2f12e246',
        },
        {
          name: RoleEnum.VENDOR,
          id: '8e443051-5c00-4230-9747-b65f2f12e247',
        },
        {
          name: RoleEnum.CUSTOMER,
          id: '8e443051-5c00-4230-9747-b65f2f12e248',
        },
      ]),
    );

    // seed admin user
    await queryRunner.manager.save(
      queryRunner.manager.create<User>(User, {
        id: ADMIN_ID,
        email: 'dev@magucho.com',
        firstName: 'Super',
        lastName: 'Admin',
        userName: 'super-admin',
        password: password('Admin@12345'),
        userRoleCompanies: [
          {
            roleId: '8e443051-5c00-4230-9747-b65f2f12e246',
          },
        ],
        isIdentityVerified: true,
        isPhoneVerified: true,
        isEmailVerified: true,
        isActive: true,
      }),
    );

    // Seed Company - Magucho
    await queryRunner.manager.save(
      queryRunner.manager.create<Company>(Company, {
        id: MAGUCHO_COMPANY_ID,
        name: 'We Can Share It Technology And Services Private Limited',
        email: 'hello@magucho.com',
        displayName: 'Magucho',
        organizationType: OrganizationType.COMPANY_PARTNERSHIP,
        website: 'https://magucho.com',
        gstNumber: '06AADCW2003K1ZL',
        panNumber: 'AADCW2003K',
        businessIndustry: 'SERVICE_AGGREGATOR',
        isActive: true,
        isAddressVerified: true,
        isApproved: true,
        isIdentityVerified: true,
        isPhoneVerified: true,
        kycStatus: VerificationStatus.APPROVED,
        countryCode: '+91',
        contactNumber: '7428595354',
        slug: 'magucho',
        createdById: ADMIN_ID,
        addresses: [
          {
            name: 'GST Verified Address',
            streetAddress:
              'GROUND FLOOR, PLOT NO. 70, WE CAN SHARE IT TECHNOLOGY AND SERVICES PRIVATE LIMITED, SOHNA, Roz Ka Meo Industrial Area,',
            city: 'Nuh',
            state: 'Haryana',
            country: 'India',
            postalCode: '122103',
            isVerified: true,
            createdById: ADMIN_ID,
          },
        ],
        contacts: [
          {
            name: 'Jhone Doe',
            countryCode: '+91',
            contactNumber: '7428595354',
            email: 'hello@magucho.com',
            isAdmin: true,
            isEmailVerified: true,
            isPhoneVerified: true,
            createdById: ADMIN_ID,
          },
        ],
      }),
    );

    // Seed Magucho Admin
    await queryRunner.manager.save(
      queryRunner.manager.create<User>(User, {
        id: '8e443051-5c00-4230-9747-b65f2f12e242',
        email: 'vendor-maguch@magucho.com',
        firstName: 'Magucho',
        lastName: 'Vendor',
        userName: 'magucho-vendor',
        password: password('Magucho@12345'),
        userRoleCompanies: [
          {
            roleId: '8e443051-5c00-4230-9747-b65f2f12e247',
            companyId: '8e443051-5c00-4230-9747-b65f2f12e243',
          },
        ],
        isIdentityVerified: true,
        isPhoneVerified: true,
        isEmailVerified: true,
        kycStatus: VerificationStatus.APPROVED,
        isActive: true,
      }),
    );

    // Seed Booking Status
    await queryRunner.manager.save(
      queryRunner.manager.create<BookingStatus>(BookingStatus, [
        {
          id: 'fa545047-c493-481d-9674-2633506de9a1',
          name: BookingStatusType.PENDING,
        },
        {
          id: 'fa545047-c493-481d-9674-2633506de9a2',
          name: BookingStatusType.CONFIRMED,
        },
        {
          id: 'fa545047-c493-481d-9674-2633506de9a3',
          name: BookingStatusType.CANCELLED,
        },
        {
          id: 'fa545047-c493-481d-9674-2633506de9a4',
          name: BookingStatusType.STARTED,
        },
        {
          id: 'fa545047-c493-481d-9674-2633506de9a5',
          name: BookingStatusType.COMPLETED,
        },
        {
          id: 'fa545047-c493-481d-9674-2633506de9a6',
          name: BookingStatusType.NO_SHOW,
        },
        {
          id: 'fa545047-c493-481d-9674-2633506de9a7',
          name: BookingStatusType.FAILED,
        },
      ]),
    );

    //Seed Tax Slabs
    await queryRunner.manager.save(
      queryRunner.manager.create<TaxSlab>(TaxSlab, [
        {
          id: '44d853d6-3614-469f-89ae-f940d8be8490',
          slab: TaxSlabType.GEN_EXEMPT,
          value: 0,
        },
        {
          id: '44d853d6-3614-469f-89ae-f940d8be8491',
          slab: TaxSlabType.GEN_MINIMUM,
          value: 0.0025,
        },
        {
          id: '44d853d6-3614-469f-89ae-f940d8be8492',
          slab: TaxSlabType.GEN_SPECIAL,
          value: 0.015,
        },
        {
          id: '44d853d6-3614-469f-89ae-f940d8be8493',
          slab: TaxSlabType.GEN_SUPERREDUCED,
          value: 0.05,
        },
        {
          id: '44d853d6-3614-469f-89ae-f940d8be8494',
          slab: TaxSlabType.GEN_REDUCED,
          value: 0.12,
        },
        {
          id: '44d853d6-3614-469f-89ae-f940d8be8495',
          slab: TaxSlabType.GEN_STANDARD,
          value: 0.18,
        },
        {
          id: '44d853d6-3614-469f-89ae-f940d8be8496',
          slab: TaxSlabType.GEN_PEAK,
          value: 0.28,
        },
      ]),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM ${Tables.TaxSlab}`);
    await queryRunner.query(`DELETE FROM ${Tables.BookingStatus}`);
    await queryRunner.query(`DELETE FROM ${Tables.UserRoleCompanies}`);
    await queryRunner.query(`DELETE FROM ${Tables.CompanyAddress}`);
    await queryRunner.query(`DELETE FROM ${Tables.CompanyContact}`);
    await queryRunner.query(`DELETE FROM ${Tables.Companies}`);
    await queryRunner.query(`DELETE FROM ${Tables.Users}`);
    await queryRunner.query(`DELETE FROM ${Tables.Roles}`);
  }
}
