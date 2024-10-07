import * as sgMail from '@sendgrid/mail';
import * as fs from 'fs/promises';
import * as handlebars from 'handlebars';
import * as qrcode from 'qrcode';
import { LOGO_BLACK_URL, MAIL_CONFIG } from 'src/config/app/application.config';
import {
  Booking,
  BookingTotal,
  Experience,
  Invoice,
  Training,
} from '../modules/entities';
import {
  extractTimeFromDateString,
  formatDate,
  getDateInStringFormat,
  getDateTimeStringWithTimeZone,
  getTimeZone,
} from 'src/common/helpers/date-time.helper';
import { capitalize } from 'src/common/helpers/string.helper';
import { AssetType } from 'src/common/types/asset.type';
import {
  InvoiceItemType,
  InvoiceTotalType,
} from 'src/common/types/invoice.type';
import { BookingTotalType } from 'src/common/types/booking-total.type';
import {
  fixDecimalNumber,
  rateToPercentage,
  removeRupeeSymbol,
} from 'src/common/helpers/number.helper';
import { ToWords } from 'to-words';
import { BookingOption } from 'src/modules/booking/entities/booking-option.entity';
import { VendorInvoiceHtmlData } from 'src/modules/invoice/dtos/invoice-booking-total.dto';

class HtmlHelper {
  private static instance: HtmlHelper;

  private GENERATE_BOOKING_TEMPLATE_PATH: string;
  private compiledGenerateBookingHtmlTmplt: HandlebarsTemplateDelegate;

  private GENERATE_BOOKING_INVOICE_TEMPLATE_PATH: string;
  private compiledGenerateBookingInvoiceHtmlTmplt: HandlebarsTemplateDelegate;

  private GENERATE_VENDOR_INVOICE_TEMPLATE_PATH: string;
  private compiledGenerateVendorInvoiceHtmlTmplt: HandlebarsTemplateDelegate;

  private _initialized = false;
  private _initializingPromise: Promise<void>;

  private constructor() {
    this.GENERATE_BOOKING_TEMPLATE_PATH =
      'src/modules/order/templates/generate-booking/';
    this.GENERATE_BOOKING_INVOICE_TEMPLATE_PATH =
      'src/modules/invoice/templates/generate-booking-invoice/';
    this.GENERATE_VENDOR_INVOICE_TEMPLATE_PATH =
      'src/modules/invoice/templates/generate-vendor-invoice/';
  }

  // Create a single instance or return the existing one
  static getInstance(): HtmlHelper {
    if (!HtmlHelper.instance) {
      HtmlHelper.instance = new HtmlHelper();
      HtmlHelper.instance._initializingPromise =
        HtmlHelper.instance.initialize();
    }
    return HtmlHelper.instance;
  }

  private async initialize(): Promise<void> {
    if (!this._initialized) {
      sgMail.setApiKey(MAIL_CONFIG.sendGridAPIKey);
      // Is it necessary to initialize all templates at once ??
      // Should we do it in parallel Promise.all()
      await this._initializePartials();
      await this._initializeGenerateBookingTemplate();
      await this._initializeGenerateBookingInvoiceTemplate();
      await this._initializeGenerateVendorInvoiceTemplate();
      this._initialized = true;
    }
  }

  private async _initializePartials() {
    // Initialize Common Components(Partials)
    // Must be initialized before any other specific components
    const footerPartial = await fs.readFile(
      'src/mails/partials/footer.hbs',
      'utf-8',
    );
    const emailHeaderPartial = await fs.readFile(
      'src/mails/partials/email-header.hbs',
      'utf-8',
    );
    handlebars.registerPartial('footer', footerPartial);
    handlebars.registerPartial('emailHeader', emailHeaderPartial);
  }

  private async _initializeGenerateBookingTemplate() {
    const generateBookingHtmlTemplate = await fs.readFile(
      `${this.GENERATE_BOOKING_TEMPLATE_PATH}html-2.hbs`,
      'utf-8',
    );

    this.compiledGenerateBookingHtmlTmplt = handlebars.compile(
      generateBookingHtmlTemplate,
    );
  }

  private async _initializeGenerateBookingInvoiceTemplate() {
    const generateBookingInvoiceHtmlTemplate = await fs.readFile(
      `${this.GENERATE_BOOKING_INVOICE_TEMPLATE_PATH}html-2.hbs`,
      'utf-8',
    );

    this.compiledGenerateBookingInvoiceHtmlTmplt = handlebars.compile(
      generateBookingInvoiceHtmlTemplate,
    );
  }

  private async _initializeGenerateVendorInvoiceTemplate() {
    const generateVendorInvoiceHtmlTemplate = await fs.readFile(
      `${this.GENERATE_VENDOR_INVOICE_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );

    this.compiledGenerateVendorInvoiceHtmlTmplt = handlebars.compile(
      generateVendorInvoiceHtmlTemplate,
    );
  }

  async waitForInitialization(): Promise<void> {
    if (!this._initialized) {
      await this._initializingPromise;
    }
  }

  async generateBookingHtml(
    asset: Training | Experience,
    booking: Booking,
    bookingOptions: BookingOption[],
    paymentMethod: string,
  ): Promise<string> {
    await this.waitForInitialization();

    // Generate QR Code URL
    const url = booking.bookingNumber;
    const qrCodeUrl = await qrcode.toDataURL(url);

    // Format Data
    const bookingDate = getDateTimeStringWithTimeZone(booking.createdAt);

    let startDate: string;
    let endDate: string;
    let startTime: string;
    let endTime: string;

    switch (booking.assetType) {
      case AssetType.TRAINING:
        startDate = formatDate(booking.trainingSchedule.startDate);
        endDate = formatDate(booking.trainingSchedule.endDate);
        startTime = booking.trainingSchedule.startTime;
        endTime = booking.trainingSchedule.endTime;
        break;
      case AssetType.EXPERIENCE:
        startDate = formatDate(booking.experienceSchedule.startDate);
        endDate = formatDate(booking.experienceSchedule.endDate);
        startTime = booking.experienceSchedule.startTime;
        endTime = booking.experienceSchedule.endTime;
        break;
    }

    const bookingData = {
      asset,
      booking,
      bookingOptions,
      paymentMethod: capitalize(paymentMethod),
      bookingDate,
      startDate,
      endDate,
      startTime,
      endTime,
      qrCodeUrl,
      logoUrl: LOGO_BLACK_URL,
    };

    const bookingHtml = this.compiledGenerateBookingHtmlTmplt(bookingData);

    return bookingHtml;
  }

  async generateBookingInvoiceHtml(
    invoice: Invoice,
    booking: Booking,
    bookingAssetOptions: BookingOption[],
    htmlData: any,
  ): Promise<string> {
    await this.waitForInitialization();

    // const subjectMap = {
    //   SUCCESSFULL_KYC: 'Magucho | KYC Process Completed',
    // };

    // Format Data
    const bookingDate = getDateTimeStringWithTimeZone(booking.createdAt);
    const invoiceDate = getDateInStringFormat(invoice.invoiceDate);
    const amountInWords = new ToWords().convert(invoice.totalAmount, {
      currency: true,
    });
    const assetOptions = bookingAssetOptions
      .map(
        (option) => `- ${option.name} @ ₹${option.price} x ${option.quantity}`,
      )
      .join('<br/>');

    const bookingInvoiceItem = invoice.invoiceItems.find(
      (item) => item.itemType === InvoiceItemType.BOOKING,
    );

    const bookingInvoiceItemTotals =
      bookingInvoiceItem.totals as BookingTotal[];

    const taxDescription = bookingInvoiceItemTotals
      .filter((total) => total.type === BookingTotalType.TAX)
      .map(
        (total) =>
          `${total.description} @${rateToPercentage(total.rate)}% (₹${
            total.amount
          })`,
      )
      .join('<br/> ');

    const bookingTaxTotal = bookingInvoiceItemTotals
      .filter((total) => total.type === BookingTotalType.TAX)
      .reduce((acc, total) => acc + total.amount, 0);

    // Create Row Data for Invoice Items Table
    let serial = 0;
    // 1. Add Booking Row
    const bookingRow = {
      serial: ++serial,
      description: bookingInvoiceItem.remarks + '<br/>' + assetOptions,
      subTotal: `₹${
        bookingInvoiceItemTotals.find(
          (total) => total.type === BookingTotalType.SUB_TOTAL,
        )?.amount
      }`,
      taxDescription: taxDescription,
      totalTax: `₹${bookingTaxTotal}`,
      totalAmount: `₹${booking.total}`,
    };

    const rows = [bookingRow];

    // 2. Add Refund Rows
    invoice.invoiceItems
      .filter((item) => item.itemType === InvoiceItemType.REFUND)
      .forEach((item) => {
        rows.push({
          serial: ++serial,
          description: `Refund-${item.remarks} @${item.totals}%`,
          subTotal: `-₹${-item.refundTotals?.find(
            (total) => total.type === BookingTotalType.SUB_TOTAL,
          )?.amount}`,
          taxDescription: '',
          totalTax: `-₹${item.refundTotals
            ?.filter((total) => total.type === BookingTotalType.TAX)
            ?.reduce((acc, total) => acc - total.amount, 0)}`,
          totalAmount: `-₹${item.totalAmount}`,
        });
      });

    // Get Aggregate Data of Rows
    const { netSubTotal, netTaxTotal } = rows.reduce(
      (acc, row) => {
        acc.netSubTotal += removeRupeeSymbol(row.subTotal);
        acc.netTaxTotal += removeRupeeSymbol(row.totalTax);
        return acc;
      },
      { netSubTotal: 0, netTaxTotal: 0 },
    );

    invoice.totalAmount = fixDecimalNumber(invoice.totalAmount, 2);

    const bookingInvoiceData = {
      invoice,
      booking,
      bookingDate,
      invoiceDate,
      rows,
      netTaxTotal: fixDecimalNumber(netTaxTotal, 2),
      netSubTotal: fixDecimalNumber(netSubTotal, 2),
      amountInWords,
      signatureData: htmlData.signatureData,
      companyState: htmlData.companyState,
      assetState: htmlData.assetState,
      isVendorGstRegistered: htmlData.isVendorGstRegistered,
      logoUrl: LOGO_BLACK_URL,
    };

    const bookingInvoiceHtml =
      this.compiledGenerateBookingInvoiceHtmlTmplt(bookingInvoiceData);

    return bookingInvoiceHtml;
  }

  async generateVendorInvoiceHtml(
    invoice: Invoice,
    // booking: Booking,
    htmlData: VendorInvoiceHtmlData,
  ): Promise<string> {
    await this.waitForInitialization();

    // Format Data
    const magucho = {
      name: htmlData.maguchoCompany.name,
      address: htmlData.maguchoCompany.addresses.find(
        (address) => address.isVerified,
      ),
      email: htmlData.maguchoCompany.email,
      gst: htmlData.maguchoCompany.gstNumber,
      supportEmail: MAIL_CONFIG.supportEmail,
    };

    const invoiceDate = getDateInStringFormat(invoice.invoiceDate);
    const amountInWords = new ToWords().convert(invoice.totalAmount, {
      currency: true,
    });

    const commission = invoice.invoiceTotals.find(
      (total) => total.type === InvoiceTotalType.COMMISSION,
    )?.amount;

    const invoiceTotalsTax = invoice.invoiceTotals
      .filter((total) => total.type === InvoiceTotalType.TAX)
      .map((total) => {
        return {
          ...total,
          description: `${total.description} (${rateToPercentage(
            total.rate,
          )}%)`,
          amount: fixDecimalNumber(total.amount, 2),
        };
      });

    const invoiceTotals = invoice.invoiceTotals
      .filter(
        (total) =>
          total.type !== InvoiceTotalType.TAX &&
          total.type !== InvoiceTotalType.TDS,
      )
      .sort((a, b) => a.order - b.order)
      .map((total) => {
        if (total.type === InvoiceTotalType.COMMISSION) {
          return {
            ...total,
            amount: fixDecimalNumber(total.amount, 2),
            invoiceTotalsTax: invoiceTotalsTax,
          };
        } else {
          return {
            ...total,
            amount: fixDecimalNumber(total.amount, 2),
          };
        }
      });

    const tdsAmount = invoice.invoiceTotals.find(
      (total) => total.type === InvoiceTotalType.TDS,
    )?.amount;

    const companyAddress = invoice.billingAddress.replace(/, /g, '<br/>');

    const vendorInvoiceData = {
      invoice,
      invoiceTotals,
      companyAddress,
      payout: htmlData.payout,
      numberOfBookings: htmlData.payout.bookingIds.length,
      numberOfRefunds: htmlData.payout.refundIds.length,
      totalBookingAmount: fixDecimalNumber(
        htmlData.invoiceData.totalBookingAmount,
        2,
      ),
      totalRefundAmount: fixDecimalNumber(
        htmlData.invoiceData.totalRefundAmount,
        2,
      ),
      deductionsBeforeTds: fixDecimalNumber(
        htmlData.invoiceData.deductionsBeforeTds,
        2,
      ),
      tdsAmount: fixDecimalNumber(tdsAmount, 2),
      netInvoiceAmount: fixDecimalNumber(
        htmlData.invoiceData.netInvoiceAmount,
        2,
      ),
      vendorDue: fixDecimalNumber(htmlData.invoiceData.vendorDue, 2),
      netPayoutAmount: fixDecimalNumber(
        htmlData.invoiceData.netPayoutAmount,
        2,
      ),
      commission,
      invoiceDate,
      amountInWords,
      companyState: htmlData.companyState,
      isVendorGstRegistered: htmlData.isVendorGstRegistered,
      magucho,
      logoUrl: LOGO_BLACK_URL,
    };

    const vendorInvoiceHtml =
      this.compiledGenerateVendorInvoiceHtmlTmplt(vendorInvoiceData);

    return vendorInvoiceHtml;
  }
}

export { HtmlHelper };
