import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CertificateServiceInterface } from './interfaces/certificate.service.interface';
import { InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import { CertificateRepository } from 'src/repositories/certificate.repository';
import { CertificateHelper } from './certificate.helper';
import { ViewCertificateDto } from './dtos/view-certificate.dto';
import { CertificateDto } from './dtos/certificate.dto';
import {
  BookingRepository,
  CompanyRepository,
  ExperienceRepository,
  ProductRepository,
  TrainingRepository,
  UserRepository,
} from 'src/repositories';
import { Certificate } from './entities/certificate.entity';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import { AssetType } from 'src/common/types/asset.type';
import { TrainingCertificateOptionRepository } from 'src/repositories/training-certificate-options.repository';
import { ExperienceCertificateOptionRepository } from 'src/repositories/experience-certificate-options.repository';
import { CertificateOptionsDto } from './dtos/certificate-options.dto';
import {
  CertificateOption,
  ExperienceCertificateOption,
  TrainingCertificateOption,
} from '../entities';
import { PdfServiceInterface } from '../pdf/interfaces/pdf.service.interfaces';
import { BookingStatusType } from 'src/common/types/booking-status.type';
import { BookingServiceInterface } from '../booking/interfaces/booking.service.interface';
import { formatDate, getNow } from 'src/common/helpers/date-time.helper';
import { PublicFileDto } from 'src/common/dtos/file.dto';

@Injectable()
export class CertificateService implements CertificateServiceInterface {
  constructor(
    @Inject('PdfServiceInterface')
    private readonly pdfService: PdfServiceInterface,
    @Inject('BookingServiceInterface')
    private readonly bookingService: BookingServiceInterface,
    private readonly certificateRepository: CertificateRepository,
    private readonly trainingCertificateOptionRepository: TrainingCertificateOptionRepository,
    private readonly experienceCertificateOptionRepository: ExperienceCertificateOptionRepository,
    private readonly bookingRepository: BookingRepository,
    private readonly companyRepository: CompanyRepository,
    private readonly productRepository: ProductRepository,
    private readonly trainingRepository: TrainingRepository,
    private readonly experienceRepository: ExperienceRepository,
    @InjectMapper() private readonly certificateMapper: Mapper,
  ) {}

  async findAllAssetCertificates(
    assetId: string,
    assetType: AssetType,
  ): Promise<any> {
    const certificates = await this.certificateRepository.findAll({
      where: { assetId: assetId },
      select: { booking: { id: true, bookingNumber: true } },
      relations: { booking: true },
      order: { createdAt: 'DESC' },
    });

    if (!certificates) {
      throw new BadRequestException('Certificates not found');
    }

    const mappedCertificates = await this.certificateMapper.mapArrayAsync(
      certificates,
      Certificate,
      CertificateDto,
    );

    const totalCount = mappedCertificates.length;
    return {
      totalCount,
      rows: mappedCertificates,
    };
  }

  async getBookingCertificate(bookingId: string): Promise<any> {
    const certificates = await this.certificateRepository.findAll({
      where: { bookingId: bookingId },
      select: {
        id: true,
        createdAt: true,
        certificateNumber: true,
        assetName: true,
        fullName: true,
        remarks: true,
        isDownloadable: true,
        isPublic: true,
        basePath: true,
        fileName: true,
      },
      order: { createdAt: 'DESC' },
    });

    if (!certificates) {
      throw new BadRequestException('Certificate not found');
    }

    return certificates;
  }

  async find(id: string): Promise<ViewCertificateDto> {
    const certificateData =
      await this.certificateRepository.findOneOrThrowError({
        where: { id: id },
      });

    if (!certificateData) {
      throw new BadRequestException('Certificate not found');
    }

    // Get Certificate Options
    const options = await this.findAssetCertificateOptions(
      certificateData.assetId,
      certificateData.assetType,
    );

    // Generate Certificate
    const certificateHtml =
      await CertificateHelper.getInstance().generateCertificate(
        certificateData.companyName,
        certificateData.assetName,
        certificateData.assetType,
        certificateData.fullName,
        certificateData.createdAt.toDateString(),
        certificateData.remarks,
        options.map((opt) => opt.logo),
      );
    return {
      certificate: certificateHtml,
      isDownloadable: certificateData.isDownloadable,
      isPublic: certificateData.isPublic,
    };
  }

  async create(
    data: CertificateDto,
    vendor: AuthPayload,
  ): Promise<CertificateDto> {
    const booking = await this.bookingRepository.findOneOrThrowError({
      where: { id: data.bookingId },
      select: {
        id: true,
        userId: true,
        assetId: true,
        assetType: true,
        assetName: true,
        companyId: true,
        status: true,
        history: { id: true, status: { name: true }, createdAt: true },
      },
      relations: { history: { status: true } },
    });
    // Check Validations
    if (booking.status !== BookingStatusType.COMPLETED) {
      throw new BadRequestException('Booking is not yet completed');
    }

    const bookingSchedule = await this.bookingService.getBookingSchedule(
      booking.id,
      booking.assetType,
    );
    const completedHistory = booking.history.find(
      (h) => h.status.name === BookingStatusType.COMPLETED,
    );
    const endDate = formatDate(completedHistory.createdAt);

    const company = await this.companyRepository.findOneOrThrowError({
      where: { id: booking.companyId },
      select: { displayName: true },
    });

    // Get Certificate Options
    const options = await this.findAssetCertificateOptions(
      booking.assetId,
      booking.assetType,
    );

    // Create new Certificate
    const certificate = new Certificate();
    certificate.certificateNumber = `CERT-${getNow().valueOf()}`;
    certificate.bookingId = data.bookingId;
    certificate.fullName = data.fullName;
    certificate.remarks = data.remarks;
    certificate.isDownloadable = data.isDownloadable;
    certificate.isPublic = data.isPublic;

    certificate.assetId = booking.assetId;
    certificate.assetType = booking.assetType;
    certificate.userId = booking.userId;
    certificate.assetName = booking.assetName;

    certificate.companyName = company.displayName;
    certificate.createdById = vendor.id;
    certificate.basePath = `user/${booking.userId}/certificate/`;
    certificate.fileName = `${certificate.certificateNumber}.pdf`;

    await this.certificateRepository.repo.insert(certificate);

    // Generate Certificate HTML, PDF and Upload to S3 in Background
    // Now We are awaiting. But later we can use Queues for this
    const certificatePdf = await this.generateCertificatePdfAndUpload(
      certificate,
      endDate,
      options.map((opt) => opt.logo),
    );

    return data;
  }

  async generateCertificatePdfAndUpload(
    certificate: Certificate,
    endDate: string,
    logo: PublicFileDto[],
  ): Promise<any> {
    // Generate Certificate HTML
    const certificateHtml =
      await CertificateHelper.getInstance().generateCertificate(
        certificate.companyName,
        certificate.assetName,
        certificate.assetType,
        certificate.fullName,
        endDate,
        certificate.remarks,
        logo,
      );

    // Generate Certificate PDF and Upload to S3
    const certificatePdf = await this.pdfService.generatePdfFromHtmlAndUpload(
      certificateHtml,
      certificate.basePath + certificate.fileName,
      {
        // format: 'letter',
        printBackground: true,
        landscape: true,
        scale: 0.87,
        preferCSSPageSize: true,
      },
    );

    return certificatePdf;
  }

  async findAssetCertificateOptions(
    assetId: string,
    assetType: AssetType,
  ): Promise<CertificateOption[]> {
    let options: CertificateOption[];

    switch (assetType) {
      case AssetType.TRAINING:
        options = await this.trainingCertificateOptionRepository.findAll({
          where: { trainingId: assetId },
          order: { updatedAt: 'ASC' },
        });
        break;
      case AssetType.EXPERIENCE:
        options = await this.experienceCertificateOptionRepository.findAll({
          where: { experienceId: assetId },
          order: { updatedAt: 'ASC' },
        });
        break;
    }

    return options;
  }

  async createCertificateOption(
    data: CertificateOptionsDto,
    createdByUser: AuthPayload,
  ): Promise<CertificateOptionsDto> {
    // Create new Certificate Option
    switch (data.assetType) {
      case AssetType.TRAINING:
        const trainingCertificateOption = new TrainingCertificateOption();

        trainingCertificateOption.trainingId = data.assetId;
        trainingCertificateOption.name = data.name;
        trainingCertificateOption.logo = data.logo;
        trainingCertificateOption.createdById = createdByUser.id;

        await this.trainingCertificateOptionRepository.repo.insert(
          trainingCertificateOption,
        );
        break;
      case AssetType.EXPERIENCE:
        const experienceCertificateOption = new ExperienceCertificateOption();

        experienceCertificateOption.experienceId = data.assetId;
        experienceCertificateOption.name = data.name;
        experienceCertificateOption.logo = data.logo;
        experienceCertificateOption.createdById = createdByUser.id;

        await this.experienceCertificateOptionRepository.repo.insert(
          experienceCertificateOption,
        );
        break;
    }

    return data;
  }

  async removeCertificateOption(
    id: string,
    assetType: AssetType,
    removedByUserId: string,
  ): Promise<DeleteResponse> {
    let deletedOption;
    let option;
    switch (assetType) {
      case AssetType.TRAINING:
        option =
          await this.trainingCertificateOptionRepository.findOneOrThrowError({
            where: {
              id,
            },
          });
        if (!option) {
          throw new BadRequestException('Certificate option not found');
        }
        deletedOption =
          await this.trainingCertificateOptionRepository.softRemoveWithAudit(
            { id, createdById: removedByUserId },
            removedByUserId,
          );
        break;
      case AssetType.EXPERIENCE:
        option =
          await this.experienceCertificateOptionRepository.findOneOrThrowError({
            where: {
              id,
            },
          });
        if (!option) {
          throw new BadRequestException('Certificate option not found');
        }
        deletedOption =
          await this.experienceCertificateOptionRepository.softRemoveWithAudit(
            { id, createdById: removedByUserId },
            removedByUserId,
          );
        break;
    }

    return { deletedId: deletedOption.id };
  }

  // TODO: Remove after Demo. also remove all Dependency related work from imports
  async getCertificatePreview(
    slug: string,
    assetType: AssetType,
  ): Promise<ViewCertificateDto> {
    let asset;
    switch (assetType) {
      case AssetType.PRODUCT:
        asset = await this.productRepository.findOneOrThrowError({
          where: { slug },
          select: { id: true, name: true, company: { name: true } },
          relations: { company: true },
        });
        break;
      case AssetType.TRAINING:
        asset = await this.trainingRepository.findOneOrThrowError({
          where: { slug },
          select: { id: true, name: true, company: { name: true } },
          relations: { company: true },
        });
        break;
      case AssetType.EXPERIENCE:
        asset = await this.experienceRepository.findOneOrThrowError({
          where: { slug },
          select: { id: true, name: true, company: { name: true } },
          relations: { company: true },
        });
        break;
    }

    // Generate Certificate
    const certificateHtml =
      await CertificateHelper.getInstance().generateCertificate(
        asset.company.name,
        asset.name,
        assetType,
        ['User', 'Name'].join(' '),
        '01 Jun 2024',
        'Outstanding Performance',
      );
    return {
      certificate: certificateHtml,
      isDownloadable: true,
      isPublic: true,
    };
  }
}
