import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { json2csv } from 'json-2-csv';
import { InvoiceServiceInterface } from './interfaces/invoice.service.interface';
import { AuthPayload } from 'src/authentication/dto/auth-data';
import {
  Booking,
  Company,
  CompanyAddress,
  SchedularProcess,
} from '../entities';
import { BookingRepository } from 'src/repositories/booking.repository';
import { InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import { RefundRepository } from 'src/repositories/refund.repository';
import { ALIAS_KEY, MAGUCHO, MESSAGE } from 'src/common/constants';
import { Between, Brackets, In } from 'typeorm';
import { RefundStatusType } from 'src/common/types/refund-status.type';
import { Invoice } from './entities/invoice.entity';
import { InvoiceItemType, InvoiceType } from 'src/common/types/invoice.type';
import { InvoiceItem } from './entities/invoice-item.entity';
import { InvoiceRepository } from 'src/repositories/invoice.repository';
import {
  calculateInvoiceTotalsFromBookings,
  filterBookingTotalsForCustomerInvoice,
  filterBookingTotalsForVendorInvoice,
} from './invoice.helper';
import { PayoutDto } from '../payout/dtos/payout.dto';
import { HtmlHelper } from 'src/mails/html.helper';
import { PdfServiceInterface } from '../pdf/interfaces/pdf.service.interfaces';
import {
  CompanyRepository,
  ExperienceRepository,
  TrainingRepository,
} from 'src/repositories';
import { AssetType } from 'src/common/types/asset.type';
import { BookingTrainingOptionRepository } from 'src/repositories/booking-training-option.repository';
import { BookingExperienceOptionRepository } from 'src/repositories/booking-experience-option.repository';
import { BookingOption } from '../booking/entities/booking-option.entity';
import { EmailHelper } from 'src/mails/email.helper';
import { Role } from 'src/common/types/role';
import { UserService } from '../user/users.service';
import { RefundRequestStatus } from 'src/common/types/refund-request-status';
import { getNow } from 'src/common/helpers/date-time.helper';
import {
  InvoiceHtmlData,
  VendorInvoiceHtmlData,
  VendorInvoiceTotalsData,
} from './dtos/invoice-booking-total.dto';
import { ProducerService } from 'src/providers/queue/producer/producer.service';
import { EmailType } from 'src/common/types/email-type';
import { InvoiceMailStatus } from './constants';
import { AppConfigService } from 'src/config/app/config.service';
import { BookingData } from './dtos/booking-data.dto';
import { SchedularServiceInterface } from '../schedular/interfaces/schedular.service.interface';
import {
  SchedularProcessStatus,
  SchedularProcessType,
} from 'src/common/types/schedular-process.type';
import {
  BookingInvoiceStatusType,
  BookingStatusType,
} from 'src/common/types/booking-status.type';
import { InvoiceQueueMessageDto } from 'src/common/dtos/invoice-queue-message.dto';
import { ReportViewRepository } from 'src/repositories/report-view.repository';
import { headerFields, ReportDto } from './dtos/report.dto';
import { ReportView } from './entities/report-view.entity';
import { ReportFilterDto } from './dtos/report-filter.dto';
import * as moment from 'moment-timezone';

@Injectable()
export class InvoiceService implements InvoiceServiceInterface {
  constructor(
    private readonly appConfigService: AppConfigService,
    @Inject('PdfServiceInterface')
    private readonly pdfService: PdfServiceInterface,
    @Inject('UserServiceInterface')
    private readonly userService: UserService,
    @Inject('SchedularServiceInterface')
    private readonly schedulerService: SchedularServiceInterface,
    private readonly producerService: ProducerService,
    private readonly refundRepository: RefundRepository,
    private readonly bookingRepository: BookingRepository,
    private readonly invoiceRepository: InvoiceRepository,
    private readonly reportViewRepository: ReportViewRepository,
    private readonly companyRepository: CompanyRepository,
    private readonly trainingRepository: TrainingRepository,
    private readonly experienceRepository: ExperienceRepository,
    private readonly bookingTrainingOptionRepository: BookingTrainingOptionRepository,
    private readonly bookingExperienceOptionRepository: BookingExperienceOptionRepository,
    @InjectMapper() private readonly invoiceMapper: Mapper,
  ) {}

  async createBookingInvoices(data: BookingData): Promise<string[]> {
    if (data.appSecret !== this.appConfigService.secret) {
      throw new UnauthorizedException('Invalid request');
    }
    const process = await this.schedulerService.create(
      new SchedularProcess(
        SchedularProcessType.GENERATE_BOOKING_INVOICE,
        'Generating Booking Invoices',
      ),
    );
    // 1. get all bookings that are available for invoice
    //    --> invoice date is less than today
    //    --> which do not have any pending/failed refunds
    //    --> which do not have invoiceId
    //    --> which do not have any refund requests or refund requests are in (dispute closed stats) or (issue closed status and closure date is less than today)
    //    --> whose status is not in (pending, failed)

    let topBookings: Booking[] = [];
    let successfullyInvoicedBookingIds: string[] = [];
    let failedInvoicedBookingIds: string[] = [];
    let description;

    try {
      const [bookings, maguchoSignature] = await Promise.all([
        this.bookingRepository.repo
          .createQueryBuilder('bookings')
          .leftJoinAndSelect('bookings.refunds', 'refund')
          .where(
            'NOT EXISTS (SELECT 1 FROM refunds WHERE refunds.booking_id = bookings.id AND refunds.status IN (:...status))',
            { status: [RefundStatusType.PENDING, RefundStatusType.FAILED] },
          )
          .leftJoinAndSelect('bookings.refundRequest', 'refundRequest')
          .andWhere(
            new Brackets((qb) => {
              qb.where('refundRequest.status is NULL')
                .orWhere('refundRequest.status IN(:...closedStatus)', {
                  closedStatus: [
                    RefundRequestStatus.DISPUTE_CLOSED,
                    RefundRequestStatus.DISPUTE_CLOSED_WITH_REFUND,
                  ],
                })
                .orWhere(
                  new Brackets((nb) => {
                    nb.where(
                      'refundRequest.status IN(:...vendorClosedStatus)',
                      {
                        vendorClosedStatus: [
                          RefundRequestStatus.ISSUE_CLOSED,
                          RefundRequestStatus.ISSUE_CLOSED_WITH_REFUND,
                        ],
                      },
                    ).andWhere('refundRequest.closureDate < :today', {
                      today: getNow(),
                    });
                  }),
                );
            }),
          )
          .andWhere('bookings.status NOT IN (:...bookingStatus)', {
            bookingStatus: [
              BookingStatusType.PENDING,
              BookingStatusType.FAILED,
            ],
          })
          .andWhere('bookings.invoiceStatus = :invoiceStatus', {
            invoiceStatus: BookingInvoiceStatusType.PENDING,
          })
          .andWhere('bookings.invoiceDate < :today', { today: getNow() })
          .andWhere('bookings.invoiceId IS NULL')
          .leftJoinAndSelect('bookings.bookingTotal', 'bookingTotal')
          .leftJoinAndSelect('bookings.company', 'company')
          .leftJoinAndSelect('company.addresses', 'addresses')
          .leftJoinAndSelect('refund.refundTotals', 'refundTotals')
          .andWhere(
            'EXISTS (SELECT 1 FROM company_addresses WHERE bookings.company_id = company_addresses.company_id AND company_addresses.is_verified = true)',
          )
          .orderBy('bookings.createdAt', 'ASC')
          .getMany(),
        this.companyRepository.findOne({
          where: { id: MAGUCHO.COMPANY_ID },
          select: {
            id: true,
            signatureBasePath: true,
            signatureFileName: true,
          },
        }),
      ]);

      if (data.bookingNumber) {
        const booking = bookings.find(
          (booking) => booking.bookingNumber === data.bookingNumber,
        );
        if (!booking) {
          description = 'Booking not found';
        } else {
          topBookings = [booking];
        }
      } else {
        topBookings = bookings.splice(0, 20);
      }

      let queuedMessages: InvoiceQueueMessageDto[] = [];

      // 2. create invoice for each booking
      for (const booking of topBookings) {
        try {
          // 1. get all refunds for this booking
          const refunds = booking.refunds;

          // 2. Create Invoice And Invoice Items

          // create invoice items --> one for booking and one for each refund
          const invoiceItems = [
            {
              itemId: booking.id,
              itemType: InvoiceItemType.BOOKING,
              itemDate: booking.createdAt,
              totals: filterBookingTotalsForCustomerInvoice(
                booking.bookingTotal,
                booking.companyId,
              ),
              totalAmount: booking.total,
              remarks: booking.assetName,
              createdById: booking.createdById,
            } as InvoiceItem,
          ];

          let totalInvoiceAmount = booking.total;
          for (const refund of refunds) {
            invoiceItems.push({
              itemId: refund.id,
              itemType: InvoiceItemType.REFUND,
              itemDate: refund.createdAt,
              totals: refund.refundPercentage,
              totalAmount: refund.refundAmount,
              remarks: refund.refundNumber,
              createdById: refund.createdById,
              refundTotals: refund.refundTotals,
            } as InvoiceItem);
            totalInvoiceAmount -= refund.refundAmount;
          }

          // create invoice
          const invoice = new Invoice();
          invoice.invoiceNumber = `INV-${Date.now()}`;
          invoice.referenceId = booking.id;
          invoice.invoiceType = InvoiceType.BOOKING;
          invoice.invoiceDate = getNow();
          invoice.basePath = `user/${booking.userId}/invoice/`;
          invoice.fileName = `${invoice.invoiceNumber}.pdf`;

          // **************** Issuer Details  ****************
          //TODO: check if issuer should be vendor or magucho

          invoice.companyId = booking.companyId;
          invoice.companyName = booking.company.displayName;
          invoice.companyGstNumber =
            booking.company.gstNumber ?? MAGUCHO.GST_NUMBER;
          invoice.companyPanNumber = booking.company.panNumber;
          invoice.companyAddress = this.getCompanyVerifiedAddress(
            booking.company.addresses,
          );

          // **************** Customer Billing Details ****************

          invoice.billingFullName = [
            booking.billingFirstName,
            booking.billingLastName,
          ].join(' ');
          invoice.billingAddress = [
            booking.billingAddress1,
            booking.billingAddress2,
            booking.billingCity,
            booking.billingState,
            booking.billingCountry,
            booking.billingPostalCode,
          ]
            .filter(Boolean)
            .join(', ');

          invoice.totalAmount = totalInvoiceAmount;
          invoice.createdById = booking.createdById;
          invoice.invoiceItems = invoiceItems;

          await this.bookingRepository.save({
            id: booking.id,
            invoice: invoice,
            invoiceProcessDetails: {
              processId: process.id,
            },
            invoiceDate: getNow(),
            invoiceStatus: BookingInvoiceStatusType.GENERATED,
          });

          // Create Booking Invoice PDF
          const message = await this.createBookingInvoicePdf(
            invoice,
            booking,
            maguchoSignature.signatureBasePath +
              maguchoSignature.signatureFileName,
          );

          successfullyInvoicedBookingIds.push(booking.id);
          queuedMessages.push(message);
        } catch (e) {
          await this.bookingRepository.update(booking.id, {
            invoiceProcessDetails: {
              processId: process.id,
              processError: e.message,
            },
            invoiceStatus: BookingInvoiceStatusType.FAILED,
          });
          failedInvoicedBookingIds.push(booking.id);
        }
      }

      for (const message of queuedMessages) {
        try {
          await this.invoiceRepository.update(message.invoiceId, {
            mailStatus: InvoiceMailStatus.QUEUED,
          });
          await this.producerService.sendMessage(
            message.body,
            message.emailType,
            message.invoiceId,
            message.groupId,
            message.duplicationId,
          );
        } catch (error) {
          await this.invoiceRepository.update(message.invoiceId, {
            mailStatus: InvoiceMailStatus.QUEUED_FAILED,
            mailError: error.message,
          });
          console.log('Error while uploading Invoice pdf', error);
        }
      }

      await this.schedulerService.update(process.id, {
        processStatus: SchedularProcessStatus.COMPLETED,
        processDescription:
          description ??
          `Generated invoices for ${successfullyInvoicedBookingIds.length} bookings`,
        processDetails: JSON.stringify({
          successfullyInvoicedBookingIds,
          failedInvoicedBookingIds,
        }),
      });
    } catch (e) {
      await this.schedulerService.update(process.id, {
        processStatus: SchedularProcessStatus.FAILED,
        error: e.message,
        errorDetails: e.stack,
      });
    }
    return successfullyInvoicedBookingIds;
  }

  private getCompanyVerifiedAddress(addresses: CompanyAddress[]): string {
    // TODO: Check Every company must have atleast one verified address
    const verifiedAddress = addresses.find((address) => address.isVerified);
    if (!verifiedAddress) {
      throw new BadRequestException('Address not verified');
    }
    // join address fields with comma
    const companyAddress = [
      verifiedAddress.streetAddress +
        ' ' +
        verifiedAddress.city +
        ' ' +
        verifiedAddress.state,
      verifiedAddress.country + ' - ' + verifiedAddress.postalCode,
    ].join(', ');
    return companyAddress;
  }

  private getCompanyVerifiedState(addresses: CompanyAddress[]): string {
    const verifiedAddress = addresses.find((address) => address.isVerified);
    return verifiedAddress.state;
  }

  async createVendorInvoice(
    payout: PayoutDto,
    user: AuthPayload,
  ): Promise<{ invoice: Invoice; tdsAmount: number; netPayoutAmount: number }> {
    // 1. get all bookings from bookingIds
    const bookings = await this.bookingRepository.findAll({
      where: { id: In(payout.bookingIds) },
      select: {
        id: true,
        companyId: true,
        assetName: true,
        createdAt: true,
        createdById: true,
        invoiceDate: true,
        billingFirstName: true,
        billingLastName: true,
        billingAddress1: true,
        billingAddress2: true,
        billingCity: true,
        billingState: true,
        billingCountry: true,
        billingPostalCode: true,
        total: true,
        netCommission: true,
      },
      relations: {
        bookingTotal: true,
      },
    });

    // 2. get all refunds from refundIds
    const refunds = await this.refundRepository.findAll({
      where: { id: In(payout.refundIds) },
      relations: { refundTotals: true },
    });

    const company = await this.companyRepository.findOne({
      where: { id: payout.companyId },
      select: { id: true, name: true, gstNumber: true, panNumber: true },
      relations: { addresses: true },
    });

    const maguchoCompany = await this.companyRepository.findOne({
      where: { id: MAGUCHO.COMPANY_ID },
      select: {
        id: true,
        name: true,
        gstNumber: true,
        panNumber: true,
        email: true,
      },
      relations: { addresses: true },
    });

    // 3. Create Invoice And Invoice Items

    // create invoice items --> one for each booking and each refund
    const invoiceItems = [];
    // let totalInvoiceAmount = payout.totalAmount;

    for (const booking of bookings) {
      const { totals, dueAmount } = filterBookingTotalsForVendorInvoice(
        booking.bookingTotal,
        booking.companyId,
      );
      invoiceItems.push({
        itemId: booking.id,
        itemType: InvoiceItemType.BOOKING,
        itemDate: booking.createdAt,
        totals: totals,
        totalAmount: dueAmount,
        remarks: booking.assetName,
        createdById: user.id,
      } as InvoiceItem);
      // totalInvoiceAmount += booking.total;
    }

    for (const refund of refunds) {
      invoiceItems.push({
        itemId: refund.id,
        itemType: InvoiceItemType.REFUND,
        itemDate: refund.createdAt,
        totals: refund.refundPercentage,
        totalAmount: refund.refundAmount,
        remarks: refund.pgRefundId,
        createdById: user.id,
      } as InvoiceItem);
      // totalInvoiceAmount -= refund.refundAmount;
    }

    // Create Invoice
    const invoice = new Invoice();
    invoice.invoiceNumber = `INV-${Date.now()}`;
    invoice.referenceId = payout.companyId; // payoutId
    invoice.invoiceType = InvoiceType.PAYOUT;
    invoice.invoiceDate = new Date();
    invoice.basePath = `company/${payout.companyId}/invoice/`;
    invoice.fileName = `${invoice.invoiceNumber}.pdf`;

    // **************** Issuer Details ****************

    // Issuer will be MAGUCHO
    invoice.companyId = MAGUCHO.COMPANY_ID;
    invoice.companyName = maguchoCompany.name;
    invoice.companyGstNumber = maguchoCompany.gstNumber;
    invoice.companyPanNumber = maguchoCompany.panNumber;
    invoice.companyAddress = this.getCompanyVerifiedAddress(
      maguchoCompany.addresses,
    );

    // **************** Customer Billing Details ****************

    // TODO: all bookingIds must belong to same company during payout creation
    // Customer will be the company of first booking
    invoice.billingFullName = company.name;
    invoice.billingAddress = this.getCompanyVerifiedAddress(company.addresses);
    invoice.billingGstNumber = company.gstNumber;

    invoice.createdById = user.id;
    invoice.invoiceItems = invoiceItems;

    // Create Invoice Totals

    // Calculate Invoice Totals from all bookings (booking totals)
    const companyState = this.getCompanyVerifiedState(company.addresses);
    const vendorInvoiceData = calculateInvoiceTotalsFromBookings(
      bookings,
      refunds,
      payout.companyId,
      companyState,
    );

    console.log('invoiceTotals', vendorInvoiceData.invoiceTotals);

    invoice.invoiceTotals = vendorInvoiceData.invoiceTotals;
    invoice.totalAmount = vendorInvoiceData.netInvoiceAmount;

    // Vendor Email
    const vendorEmail = await this.userService.findVendorEmailByCompanyId(
      payout.companyId,
    );

    // 6. Create Vendor Invoice PDF
    await this.createVendorInvoicePdf(
      invoice,
      payout,
      vendorInvoiceData,
      vendorEmail,
      maguchoCompany,
    );

    return {
      invoice,
      tdsAmount: vendorInvoiceData.tdsAmount,
      netPayoutAmount: vendorInvoiceData.netPayoutAmount,
    };
  }

  // Testing create booking invoice pdf
  async createMockBookingInvoicePdf(invoiceId: string) {
    const invoice = await this.invoiceRepository.findOne({
      where: { id: invoiceId },
      relations: { invoiceItems: true },
    });
    if (!invoice) {
      throw new BadRequestException('Invoice not found');
    }
    const booking = await this.bookingRepository.findOne({
      where: { id: invoice.referenceId },
      relations: { company: { addresses: true } },
    });
    const maguchoCompany = await this.companyRepository.findOne({
      where: { id: MAGUCHO.COMPANY_ID },
      select: { signatureBasePath: true, signatureFileName: true },
    });
    await this.createBookingInvoicePdf(
      invoice,
      booking,
      maguchoCompany.signatureBasePath + maguchoCompany.signatureFileName,
    );
  }

  async createBookingInvoicePdf(
    invoice: Invoice,
    booking: Booking,
    maguchoSignaturePath: string = '',
  ): Promise<InvoiceQueueMessageDto> {
    // 1. Collect all Data
    // make any DataBase calls if required only here

    // Company Data
    const company = await this.companyRepository.findOne({
      where: { id: invoice.companyId },
      select: {
        signatureBasePath: true,
        signatureFileName: true,
        gstNumber: true,
      },
    });

    // Vendor Email
    const vendorEmail = await this.userService.findVendorEmailByCompanyId(
      invoice.companyId,
    );
    let isVendorGstRegistered: boolean = true;
    let companyState: string = MAGUCHO.STATE;
    // let signatureData;
    let signaturePath =
      company.signatureBasePath + company.signatureFileName ??
      maguchoSignaturePath; //TODO: Remove in Production
    if (company.gstNumber) {
      companyState = this.getCompanyVerifiedState(booking.company.addresses);

      // signatureData = await this.pdfService.getFileFromS3AsBase64(
      //   signaturePath,
      // );
    } else {
      isVendorGstRegistered = false;
      signaturePath = maguchoSignaturePath;
      // signatureData = await this.pdfService.getFileFromS3AsBase64(
      //   maguchoSignaturePath,
      // );
    }

    // Asset Data
    let assetState;
    let bookingAssetOptions: BookingOption[];
    switch (booking.assetType) {
      case AssetType.TRAINING:
        const training = await this.trainingRepository.findOne({
          where: { id: booking.assetId },
          select: { primaryLocation: { state: true } },
          relations: { primaryLocation: true },
        });
        assetState = training.primaryLocation.state;
        bookingAssetOptions =
          await this.bookingTrainingOptionRepository.findAll({
            where: { bookingId: booking.id },
          });
        break;
      case AssetType.EXPERIENCE:
        const experience = await this.experienceRepository.findOne({
          where: { id: booking.assetId },
          select: { primaryLocation: { state: true } },
          relations: { primaryLocation: true },
        });
        assetState = experience.primaryLocation.state;
        bookingAssetOptions =
          await this.bookingExperienceOptionRepository.findAll({
            where: { bookingId: booking.id },
          });
        break;
    }

    // make data transformations
    const htmlData: InvoiceHtmlData = {
      signaturePath,
      companyState,
      assetState,
      isVendorGstRegistered,
    };

    // Mock for testing only
    // ************************************************************************************************

    // try {
    //   const invoicePdf = this.generateBookingInvoicePdfAndUpload(
    //     invoice,
    //     booking,
    //     bookingAssetOptions,
    //     htmlData,
    //     vendorEmail,
    //   );
    // } catch (error) {
    //   console.log('Error while uploading Invoice pdf', error);
    // }
    // return;

    // ************************************************************************************************

    // 2. Generate Invoice HTML,PDF and Upload to S3 in Background
    let result: InvoiceQueueMessageDto;
    result = new InvoiceQueueMessageDto(
      JSON.stringify({
        invoice,
        booking,
        bookingAssetOptions,
        htmlData,
        vendorEmail,
      }),
      invoice.id,
      'invoiceMail',
      invoice.id,
    );
    return result;
  }

  async generateBookingInvoicePdfAndUpload(
    invoice: Invoice,
    booking: Booking,
    bookingAssetOptions: BookingOption[],
    htmlData: any,
    vendorEmail: string,
  ) {
    // 1. Generate Booking Invoice HTML
    const bookingInvoiceHtml =
      await HtmlHelper.getInstance().generateBookingInvoiceHtml(
        invoice,
        booking,
        bookingAssetOptions,
        htmlData,
      );

    // 2. Generate Invoice PDF and Upload to S3
    const invoicePdf = await this.pdfService.generatePdfFromHtmlAndUpload(
      bookingInvoiceHtml,
      invoice.basePath + invoice.fileName,
      {
        format: 'A4',
        margin: {
          top: '40px',
          bottom: '40px',
        },
        printBackground: true,
      },
      // `user/${booking.userId}/invoice/${invoice.invoiceNumber}.pdf`,
    );
    const hasBccEmail = true;

    // 3. Send Email with Invoice PDF To User
    await EmailHelper.getInstance().sendBookingInvoiceMail(
      invoicePdf,
      booking,
      booking.email,
      Role.CUSTOMER,
    );
    // 4. Send Email with Invoice PDF To Vendor
    await EmailHelper.getInstance().sendBookingInvoiceMail(
      invoicePdf,
      booking,
      vendorEmail,
      Role.VENDOR,
      hasBccEmail,
    );

    return bookingInvoiceHtml;
  }

  async createVendorInvoicePdf(
    invoice: Invoice,
    payout: PayoutDto,
    vendorInvoiceData: VendorInvoiceTotalsData,
    vendorEmail: string,
    maguchoCompany: Company,
  ) {
    // 1. Collect all Data
    // make any DataBase calls if required only here

    let isVendorGstRegistered: boolean = true;
    let companyState: string = MAGUCHO.STATE;

    // make data transformations
    const htmlData: VendorInvoiceHtmlData = {
      payout,
      invoiceData: vendorInvoiceData,
      companyState,
      isVendorGstRegistered,
      maguchoCompany,
    };

    // 2. Generate Invoice HTML,PDF and Upload to S3 in Background
    try {
      this.generateVendorInvoicePdfAndUpload(invoice, htmlData, vendorEmail);
    } catch (error) {
      console.log('Error while uploading Invoice pdf', error);
    }
    return;
  }

  async generateVendorInvoicePdfAndUpload(
    invoice: Invoice,
    htmlData: VendorInvoiceHtmlData,
    vendorEmail: string,
  ) {
    // 1. Generate Booking Invoice HTML
    const vendorInvoiceHtml =
      await HtmlHelper.getInstance().generateVendorInvoiceHtml(
        invoice,
        htmlData,
      );

    // 2. Generate Invoice PDF and Upload to S3
    const invoicePdf = await this.pdfService.generatePdfFromHtmlAndUpload(
      vendorInvoiceHtml,
      invoice.basePath + invoice.fileName,
      // `user/${booking.userId}/invoice/${invoice.invoiceNumber}.pdf`,
    );

    // 3. Send Email with Invoice PDF To Vendor
    await EmailHelper.getInstance().sendVendorInvoiceMail(
      invoicePdf,
      invoice,
      vendorEmail,
      Role.VENDOR,
    );

    return vendorInvoiceHtml;
  }

  async getReports(filter: ReportFilterDto): Promise<string> {
    filter.startDate = moment(filter.startDate)
      .set({ hour: 0, minute: 0, second: 0 })
      .toDate();

    filter.endDate = moment(filter.endDate)
      .set({ hour: 23, minute: 59, second: 59 })
      .toDate();

    const reportData = await this.reportViewRepository.findAll({
      where: {
        companyId: filter.companyId,
        createdAt: Between(filter.startDate, filter.endDate),
      },
      order: { createdAt: 'ASC' },
    });

    const mappedData = await this.invoiceMapper.mapArrayAsync(
      reportData,
      ReportView,
      ReportDto,
    );

    let csv: string;

    if (mappedData.length === 0) {
      csv = json2csv([{}], {
        emptyFieldValue: '',
        keys: headerFields,
      });
    } else {
      csv = json2csv(mappedData, {
        emptyFieldValue: 'N/A',
        keys: headerFields,
      });
    }

    // Save CSV to file
    // fs.writeFileSync('invoice.csv', csv);

    console.log('csv', csv);

    // Send CSV as response
    return csv;
  }
}
