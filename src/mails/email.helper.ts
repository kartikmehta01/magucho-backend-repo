import * as fs from 'fs/promises';
import * as handlebars from 'handlebars';
import * as sgMail from '@sendgrid/mail';

import {
  ADMIN_PORTAL_URL,
  FRONTEND_URL,
  LOGO_WHITE_URL,
  MAIL_CONFIG,
  VENDOR_PORTAL_URL,
} from 'src/config/app/application.config';
import {
  Booking,
  Experience,
  ExperienceCustomSlot,
  ExperienceSchedule,
  Invoice,
  Refund,
  RefundRequest,
  SupportRequest,
  Training,
  TrainingCustomSlot,
  TrainingSchedule,
  VendorRequest,
} from 'src/modules/entities';
import { KycStep, KycType } from 'src/common/types/kyc.type';
import {
  capitalize,
  snakeCaseToCapitalCase,
} from 'src/common/helpers/string.helper';
import {
  formatDate,
  get12HourFormat,
  getDateTimeStringWithTimeZone,
} from 'src/common/helpers/date-time.helper';

import { AssetType } from 'src/common/types/asset.type';
import { AuthVerificationLinkDto } from 'src/authentication/dto/verify.dto';
import { BookingSchedule } from 'src/modules/booking/entities/booking-schedule.entity';
import { BookingStatusType } from 'src/common/types/booking-status.type';
import { ConciergeRequest } from 'src/modules/support/entities/concierge-request.entity';
import { ConciergeRequestStatus } from 'src/common/types/concierge-request-status';
import { InviteVendorDto } from 'src/modules/vendor/dto/invite-vendor.dto';
import { Logger } from '@nestjs/common';
import { MailData } from './dtos/mail-data.dto';
import { OrganizationTypeList } from 'src/common/types/organization.type';
import { ReferralRequestStatus } from 'src/common/types/referral-request-status';
import { RefundRequestStatus } from 'src/common/types/refund-request-status';
import { RefundStatusType } from 'src/common/types/refund-status.type';
import { RefundType } from 'src/common/types/refund.type';
import { Role } from 'src/common/types/role';

class EmailHelper {
  private static instance: EmailHelper;
  private CONFIRM_EMAIL_TEMPLATE_PATH: string;
  private compiledConfirmEmailHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledConfirmEmailTextTmplt: HandlebarsTemplateDelegate;

  private RESET_PASSWORD_TEMPLATE_PATH: string;
  private compiledResetPswdHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledResetPswdTextTmplt: HandlebarsTemplateDelegate;

  private VENDOR_REQUEST_TEMPLATE_PATH: string;
  private compiledVendorRequestHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledVendorRequestTextTmplt: HandlebarsTemplateDelegate;

  private SUPPORT_REQUEST_TEMPLATE_PATH: string;
  private compiledSupportRequestHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledSupportRequestTextTmplt: HandlebarsTemplateDelegate;

  private CONCIERGE_REQUEST_TEMPLATE_PATH: string;
  private compiledConciergeRequestHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledConciergeRequestTextTmplt: HandlebarsTemplateDelegate;

  private INVITE_VENDOR_TEMPLATE_PATH: string;
  private compiledInviteVendorHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledInviteVendorTextTmplt: HandlebarsTemplateDelegate;

  private UPDATE_STATUS_TEMPLATE_PATH: string;
  private compiledUpdateStatusHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledUpdateStatusTextTmplt: HandlebarsTemplateDelegate;

  private KYC_MAX_ATTEMPT_TEMPLATE_PATH: string;
  private compiledKycMaxAttemptHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledKycMaxAttemptTextTmplt: HandlebarsTemplateDelegate;

  private KYC_RESET_COUNT_TEMPLATE_PATH: string;
  private compiledKycResetCountHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledKycResetCountTextTmplt: HandlebarsTemplateDelegate;

  private KYC_SUCCESS_TEMPLATE_PATH: string;
  private compiledKycSuccessHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledKycSuccessTextTmplt: HandlebarsTemplateDelegate;

  private REFERRAL_REQUEST_TEMPLATE_PATH: string;
  private compiledReferralRequestHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledReferralRequestTextTmplt: HandlebarsTemplateDelegate;

  private REFUND_REQUEST_TEMPLATE_PATH: string;
  private compiledRefundRequestHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledRefundRequestTextTmplt: HandlebarsTemplateDelegate;

  private BOOKING_UPDATE_STATUS_TEMPLATE_PATH: string;
  private compiledBookingUpdateStatusHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledBookingUpdateStatusTextTmplt: HandlebarsTemplateDelegate;

  private REFUND_SUCCESS_TEMPLATE_PATH: string;
  private compiledRefundSuccessHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledRefundSuccessTextTmplt: HandlebarsTemplateDelegate;

  private REFUND_FAIL_TEMPLATE_PATH: string;
  private compiledRefundFailHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledRefundFailTextTmplt: HandlebarsTemplateDelegate;

  private BOOKING_CONFIRMATION_TEMPLATE_PATH: string;
  private compiledBookingConfirmationHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledBookingConfirmationTextTmplt: HandlebarsTemplateDelegate;

  private BOOKING_INVOICE_TEMPLATE_PATH: string;
  private compiledBookingInvoiceHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledBookingInvoiceTextTmplt: HandlebarsTemplateDelegate;

  private VENDOR_INVOICE_TEMPLATE_PATH: string;
  private compiledVendorInvoiceHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledVendorInvoiceTextTmplt: HandlebarsTemplateDelegate;

  private WAITLIST_TEMPLATE_PATH: string;
  private compiledWaitlistHtmlTmplt: HandlebarsTemplateDelegate;
  private compiledWaitlistTextTmplt: HandlebarsTemplateDelegate;

  private _initialized = false;
  private _initializingPromise: Promise<void>;

  private constructor() {
    this.CONFIRM_EMAIL_TEMPLATE_PATH = 'src/mails/templates/confirm-email/';
    this.RESET_PASSWORD_TEMPLATE_PATH = 'src/mails/templates/reset-password/';
    this.VENDOR_REQUEST_TEMPLATE_PATH = 'src/mails/templates/vendor-request/';
    this.SUPPORT_REQUEST_TEMPLATE_PATH = 'src/mails/templates/support-request/';
    this.CONCIERGE_REQUEST_TEMPLATE_PATH =
      'src/mails/templates/concierge-request/';
    this.INVITE_VENDOR_TEMPLATE_PATH = 'src/mails/templates/invite-vendor/';
    this.UPDATE_STATUS_TEMPLATE_PATH = 'src/mails/templates/update-status/';
    this.KYC_MAX_ATTEMPT_TEMPLATE_PATH = 'src/mails/templates/kyc-max-attempt/';
    this.KYC_RESET_COUNT_TEMPLATE_PATH = 'src/mails/templates/kyc-reset-count/';
    this.KYC_SUCCESS_TEMPLATE_PATH = 'src/mails/templates/kyc-success/';
    this.REFERRAL_REQUEST_TEMPLATE_PATH =
      'src/mails/templates/referral-request/';
    this.REFUND_REQUEST_TEMPLATE_PATH = 'src/mails/templates/refund-request/';
    this.BOOKING_UPDATE_STATUS_TEMPLATE_PATH =
      'src/mails/templates/booking-update-status/';
    this.REFUND_SUCCESS_TEMPLATE_PATH = 'src/mails/templates/refund-success/';
    this.REFUND_FAIL_TEMPLATE_PATH = 'src/mails/templates/refund-fail/';
    this.BOOKING_CONFIRMATION_TEMPLATE_PATH =
      'src/mails/templates/booking-confirmation/';
    this.BOOKING_INVOICE_TEMPLATE_PATH = 'src/mails/templates/booking-invoice/';
    this.VENDOR_INVOICE_TEMPLATE_PATH = 'src/mails/templates/vendor-invoice/';
    this.WAITLIST_TEMPLATE_PATH = 'src/mails/templates/waitlist/';
  }

  // Create a single instance or return the existing one
  static getInstance(): EmailHelper {
    if (!EmailHelper.instance) {
      EmailHelper.instance = new EmailHelper();
      EmailHelper.instance._initializingPromise =
        EmailHelper.instance.initialize();
    }
    return EmailHelper.instance;
  }

  private async initialize(): Promise<void> {
    if (!this._initialized) {
      sgMail.setApiKey(MAIL_CONFIG.sendGridAPIKey);
      // Is it necessary to initialize all templates at once ??
      // Should we do it in parallel Promise.all()
      await this._initializePartials();
      await this._initializeConfirmEmailTemplate();
      await this._initializeResetPswdTemplate();
      await this._initializeVendorRequestTemplate();
      await this._initializeSupportRequestTemplate();
      await this._initializeConciergeRequestTemplate();
      await this._initializeInviteVendorTemplate();
      await this._initializeUpdateStatusTemplate();
      await this._initializeKycMaxAttemptTemplate();
      await this._initializeKycResetCountTemplate();
      await this._initializeKycSuccessTemplate();
      await this._initializeReferralRequestTemplate();
      await this._initializeRefundRequestTemplate();
      await this._initializeBookingUpdateStatusTemplate();
      await this._initializeRefundSuccessTemplate();
      await this._initializeRefundFailTemplate();
      await this._initializeBookingConfirmationTemplate();
      await this._initializeBookingInvoiceTemplate();
      await this._initializeVendorInvoiceTemplate();
      await this._initializeWaitlistTemplate();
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
    const masterTopPartial = await fs.readFile(
      'src/mails/partials/master-top.hbs',
      'utf-8',
    );
    const masterBottomPartial = await fs.readFile(
      'src/mails/partials/master-bottom.hbs',
      'utf-8',
    );
    handlebars.registerPartial('footer', footerPartial);
    handlebars.registerPartial('emailHeader', emailHeaderPartial);
    handlebars.registerPartial('masterTop', masterTopPartial);
    handlebars.registerPartial('masterBottom', masterBottomPartial);
  }

  private async _initializeResetPswdTemplate() {
    const resetPasswordHtmlTemplate = await fs.readFile(
      `${this.RESET_PASSWORD_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );
    const resetPasswordTextTemplate = await fs.readFile(
      `${this.RESET_PASSWORD_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );

    this.compiledResetPswdHtmlTmplt = handlebars.compile(
      resetPasswordHtmlTemplate,
    );
    this.compiledResetPswdTextTmplt = handlebars.compile(
      resetPasswordTextTemplate,
    );
  }

  private async _initializeConfirmEmailTemplate() {
    const confirmationHtmlTemplate = await fs.readFile(
      `${this.CONFIRM_EMAIL_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );
    const confirmationTextTemplate = await fs.readFile(
      `${this.CONFIRM_EMAIL_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );

    this.compiledConfirmEmailHtmlTmplt = handlebars.compile(
      confirmationHtmlTemplate,
    );
    this.compiledConfirmEmailTextTmplt = handlebars.compile(
      confirmationTextTemplate,
    );
  }

  private async _initializeVendorRequestTemplate() {
    const vendorRequestHtmlTemplate = await fs.readFile(
      `${this.VENDOR_REQUEST_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );
    const vendorRequestTextTemplate = await fs.readFile(
      `${this.VENDOR_REQUEST_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );

    this.compiledVendorRequestHtmlTmplt = handlebars.compile(
      vendorRequestHtmlTemplate,
    );
    this.compiledVendorRequestTextTmplt = handlebars.compile(
      vendorRequestTextTemplate,
    );
  }

  private async _initializeSupportRequestTemplate() {
    const supportRequestHtmlTemplate = await fs.readFile(
      `${this.SUPPORT_REQUEST_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );
    const supportRequestTextTemplate = await fs.readFile(
      `${this.SUPPORT_REQUEST_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );

    this.compiledSupportRequestHtmlTmplt = handlebars.compile(
      supportRequestHtmlTemplate,
    );
    this.compiledSupportRequestTextTmplt = handlebars.compile(
      supportRequestTextTemplate,
    );
  }

  private async _initializeConciergeRequestTemplate() {
    const conciergeRequestHtmlTemplate = await fs.readFile(
      `${this.CONCIERGE_REQUEST_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );
    const conciergeRequestTextTemplate = await fs.readFile(
      `${this.CONCIERGE_REQUEST_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );

    this.compiledConciergeRequestHtmlTmplt = handlebars.compile(
      conciergeRequestHtmlTemplate,
    );
    this.compiledConciergeRequestTextTmplt = handlebars.compile(
      conciergeRequestTextTemplate,
    );
  }

  private async _initializeInviteVendorTemplate() {
    const inviteVendorHtmlTemplate = await fs.readFile(
      `${this.INVITE_VENDOR_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );

    const inviteVendorTextTemplate = await fs.readFile(
      `${this.INVITE_VENDOR_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );
    this.compiledInviteVendorHtmlTmplt = handlebars.compile(
      inviteVendorHtmlTemplate,
    );
    this.compiledInviteVendorTextTmplt = handlebars.compile(
      inviteVendorTextTemplate,
    );
  }

  private async _initializeUpdateStatusTemplate() {
    const updateStatusHtmlTemplate = await fs.readFile(
      `${this.UPDATE_STATUS_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );
    const updateStatusTextTemplate = await fs.readFile(
      `${this.UPDATE_STATUS_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );

    this.compiledUpdateStatusHtmlTmplt = handlebars.compile(
      updateStatusHtmlTemplate,
    );
    this.compiledUpdateStatusTextTmplt = handlebars.compile(
      updateStatusTextTemplate,
    );
  }

  private async _initializeKycMaxAttemptTemplate() {
    const kycMaxAttemptHtmlTemplate = await fs.readFile(
      `${this.KYC_MAX_ATTEMPT_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );
    const kycMaxAttemptTextTemplate = await fs.readFile(
      `${this.KYC_MAX_ATTEMPT_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );

    this.compiledKycMaxAttemptHtmlTmplt = handlebars.compile(
      kycMaxAttemptHtmlTemplate,
    );
    this.compiledKycMaxAttemptTextTmplt = handlebars.compile(
      kycMaxAttemptTextTemplate,
    );
  }

  private async _initializeKycResetCountTemplate() {
    const kycResetCountHtmlTemplate = await fs.readFile(
      `${this.KYC_RESET_COUNT_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );
    const kycResetCountTextTemplate = await fs.readFile(
      `${this.KYC_RESET_COUNT_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );

    this.compiledKycResetCountHtmlTmplt = handlebars.compile(
      kycResetCountHtmlTemplate,
    );
    this.compiledKycResetCountTextTmplt = handlebars.compile(
      kycResetCountTextTemplate,
    );
  }

  private async _initializeKycSuccessTemplate() {
    const kycSuccessHtmlTemplate = await fs.readFile(
      `${this.KYC_SUCCESS_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );
    const kycSuccessTextTemplate = await fs.readFile(
      `${this.KYC_SUCCESS_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );

    this.compiledKycSuccessHtmlTmplt = handlebars.compile(
      kycSuccessHtmlTemplate,
    );
    this.compiledKycSuccessTextTmplt = handlebars.compile(
      kycSuccessTextTemplate,
    );
  }

  private async _initializeReferralRequestTemplate() {
    const referralRequestHtmlTemplate = await fs.readFile(
      `${this.REFERRAL_REQUEST_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );
    const referralRequestTextTemplate = await fs.readFile(
      `${this.REFERRAL_REQUEST_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );

    this.compiledReferralRequestHtmlTmplt = handlebars.compile(
      referralRequestHtmlTemplate,
    );
    this.compiledReferralRequestTextTmplt = handlebars.compile(
      referralRequestTextTemplate,
    );
  }

  private async _initializeRefundRequestTemplate() {
    const refundRequestHtmlTemplate = await fs.readFile(
      `${this.REFUND_REQUEST_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );
    const refundRequestTextTemplate = await fs.readFile(
      `${this.REFUND_REQUEST_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );

    this.compiledRefundRequestHtmlTmplt = handlebars.compile(
      refundRequestHtmlTemplate,
    );
    this.compiledRefundRequestTextTmplt = handlebars.compile(
      refundRequestTextTemplate,
    );
  }

  private async _initializeBookingUpdateStatusTemplate() {
    const bookingUpdateStatusHtmlTemplate = await fs.readFile(
      `${this.BOOKING_UPDATE_STATUS_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );
    const bookingUpdateStatusTextTemplate = await fs.readFile(
      `${this.BOOKING_UPDATE_STATUS_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );

    this.compiledBookingUpdateStatusHtmlTmplt = handlebars.compile(
      bookingUpdateStatusHtmlTemplate,
    );
    this.compiledBookingUpdateStatusTextTmplt = handlebars.compile(
      bookingUpdateStatusTextTemplate,
    );
  }

  private async _initializeRefundSuccessTemplate() {
    const refundSuccessHtmlTemplate = await fs.readFile(
      `${this.REFUND_SUCCESS_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );
    const refundSuccessTextTemplate = await fs.readFile(
      `${this.REFUND_SUCCESS_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );

    this.compiledRefundSuccessHtmlTmplt = handlebars.compile(
      refundSuccessHtmlTemplate,
    );
    this.compiledRefundSuccessTextTmplt = handlebars.compile(
      refundSuccessTextTemplate,
    );
  }

  private async _initializeRefundFailTemplate() {
    const refundFailHtmlTemplate = await fs.readFile(
      `${this.REFUND_FAIL_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );
    const refundFailTextTemplate = await fs.readFile(
      `${this.REFUND_FAIL_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );

    this.compiledRefundFailHtmlTmplt = handlebars.compile(
      refundFailHtmlTemplate,
    );
    this.compiledRefundFailTextTmplt = handlebars.compile(
      refundFailTextTemplate,
    );
  }

  private async _initializeBookingConfirmationTemplate() {
    const bookingConfirmationHtmlTemplate = await fs.readFile(
      `${this.BOOKING_CONFIRMATION_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );
    const bookingConfirmationTextTemplate = await fs.readFile(
      `${this.BOOKING_CONFIRMATION_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );

    this.compiledBookingConfirmationHtmlTmplt = handlebars.compile(
      bookingConfirmationHtmlTemplate,
    );
    this.compiledBookingConfirmationTextTmplt = handlebars.compile(
      bookingConfirmationTextTemplate,
    );
  }

  private async _initializeBookingInvoiceTemplate() {
    const bookingInvoiceHtmlTemplate = await fs.readFile(
      `${this.BOOKING_INVOICE_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );
    const bookingInvoiceTextTemplate = await fs.readFile(
      `${this.BOOKING_INVOICE_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );

    this.compiledBookingInvoiceHtmlTmplt = handlebars.compile(
      bookingInvoiceHtmlTemplate,
    );
    this.compiledBookingInvoiceTextTmplt = handlebars.compile(
      bookingInvoiceTextTemplate,
    );
  }

  private async _initializeVendorInvoiceTemplate() {
    const vendorInvoiceHtmlTemplate = await fs.readFile(
      `${this.VENDOR_INVOICE_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );
    const vendorInvoiceTextTemplate = await fs.readFile(
      `${this.VENDOR_INVOICE_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );

    this.compiledVendorInvoiceHtmlTmplt = handlebars.compile(
      vendorInvoiceHtmlTemplate,
    );
    this.compiledVendorInvoiceTextTmplt = handlebars.compile(
      vendorInvoiceTextTemplate,
    );
  }

  private async _initializeWaitlistTemplate() {
    const waitlistHtmlTemplate = await fs.readFile(
      `${this.WAITLIST_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );
    const waitlistTextTemplate = await fs.readFile(
      `${this.WAITLIST_TEMPLATE_PATH}text.hbs`,
      'utf-8',
    );

    this.compiledWaitlistHtmlTmplt = handlebars.compile(waitlistHtmlTemplate);
    this.compiledWaitlistTextTmplt = handlebars.compile(waitlistTextTemplate);
  }

  async waitForInitialization(): Promise<void> {
    if (!this._initialized) {
      await this._initializingPromise;
    }
  }

  async sendMail(data: MailData): Promise<void> {
    await this.waitForInitialization();

    // Remove duplicate emails from to, cc, bcc
    if (Array.isArray(data.to)) {
      data.to = [...new Set(data.to)];
    }
    if (Array.isArray(data.cc)) {
      data.cc = [...new Set(data.cc)];
    }
    if (Array.isArray(data.bcc)) {
      data.bcc = [...new Set(data.bcc)];
    }

    // If cc contains the same email as to, remove it from cc
    if (Array.isArray(data.cc) && Array.isArray(data.to)) {
      data.cc = data.cc.filter((email) => !data.to.includes(email));
    }
    // If bcc contains the same email as to, remove it from bcc
    if (Array.isArray(data.bcc) && Array.isArray(data.to)) {
      data.bcc = data.bcc.filter((email) => !data.to.includes(email));
    }
    // If bcc contains the same email as cc, remove it from bcc
    if (Array.isArray(data.bcc) && Array.isArray(data.cc)) {
      data.bcc = data.bcc.filter((email) => !data.cc.includes(email));
    }

    const msg = {
      to: data.to,
      from: data.from ?? MAIL_CONFIG.fromEmail,
      subject: data.subject,
      text: data.text,
      html: data.html,
      cc: data.cc,
      bcc: data.bcc,
      attachments: data.attachments,
    };

    try {
      await sgMail.send(msg);
    } catch (error) {
      // TODO: Add error handling and Retry Sending Mail again
      console.error('Error sending mail:', error);
      Logger.error('Error sending mail:', error);
      return error; // Rethrow the error to handle it at a higher level
    }
  }

  // ************  AUTH MAILS   ********************************

  async sendVerificationLinkMail(data: AuthVerificationLinkDto): Promise<void> {
    await this.waitForInitialization();

    const confirmationLink = `${FRONTEND_URL}/verify-email?token=${data.token}`;

    const emailHtml = this.compiledConfirmEmailHtmlTmplt({
      username: data.email,
      firstName: data.firstName,
      confirmationLink,
      logoUrl: LOGO_WHITE_URL,
    });

    const emailText = this.compiledConfirmEmailTextTmplt({
      username: data.email,
      firstName: data.firstName,
      confirmationLink,
      logoUrl: LOGO_WHITE_URL,
    });

    await this.sendMail({
      to: data.email,
      subject: 'Magucho | Verify your Email',
      html: emailHtml,
      text: emailText,
    });
  }

  async sendResetPasswordLink(
    data: AuthVerificationLinkDto,
    role: Role,
  ): Promise<void> {
    await this.waitForInitialization();
    var baseLink: string = FRONTEND_URL;
    switch (role) {
      case Role.ADMIN:
        baseLink = ADMIN_PORTAL_URL;
        break;
      case Role.VENDOR:
        baseLink = VENDOR_PORTAL_URL;
        break;
      default:
        baseLink = FRONTEND_URL;
        break;
    }

    const resetLink = `${baseLink}/reset-password?token=${data.token}`;

    const emailHtml = this.compiledResetPswdHtmlTmplt({
      username: data.email,
      firstName: data.firstName,
      resetLink,
      logoUrl: LOGO_WHITE_URL,
    });

    const emailText = this.compiledResetPswdTextTmplt({
      username: data.email,
      firstName: data.firstName,
      resetLink,
      logoUrl: LOGO_WHITE_URL,
    });

    await this.sendMail({
      to: data.email,
      subject: 'Magucho | Reset Password',
      html: emailHtml,
      text: emailText,
    });
  }

  // ************  VENDOR MAILS   ********************************

  async sendVendorRequestMail(data: VendorRequest, user: Role): Promise<void> {
    await this.waitForInitialization();

    const emailData = {
      user: user === Role.ADMIN ? 'Admin' : data.name,
      isAdmin: user === Role.ADMIN,
      name: data.name,
      email: data.email,
      countryCode: data.countryCode,
      contactNumber: data.contactNumber,
      description: data.description,
      website: data.website,
      businessIndustry: snakeCaseToCapitalCase(data.businessIndustry),
      organizationType: OrganizationTypeList.find(
        (itm) => itm.value === data.organizationType,
      ).label,
      logoUrl: LOGO_WHITE_URL,
    };

    const emailHtml = this.compiledVendorRequestHtmlTmplt(emailData);
    const emailText = this.compiledVendorRequestTextTmplt(emailData);

    await this.sendMail({
      to: user === Role.ADMIN ? MAIL_CONFIG.adminEmail : data.email,
      subject: 'Magucho | New Partnership Request',
      html: emailHtml,
      text: emailText,
    });
  }

  async sendInviteVendorMail(data: InviteVendorDto): Promise<void> {
    await this.waitForInitialization();
    const emailHtml = this.compiledInviteVendorHtmlTmplt({
      username: data.username,
      firstName: data.firstName,
      email: data.email,
      password: data.password,
      vendorPortal: VENDOR_PORTAL_URL,
      logoUrl: LOGO_WHITE_URL,
    });

    const emailText = this.compiledInviteVendorTextTmplt({
      username: data.username,
      firstName: data.firstName,
      email: data.email,
      password: data.password,
      vendorPortal: VENDOR_PORTAL_URL,
      logoUrl: LOGO_WHITE_URL,
    });

    await this.sendMail({
      to: data.email,
      subject: 'Magucho | New Vendor Account Created',
      html: emailHtml,
      text: emailText,
    });
  }

  async sendUpdateStatusMail(
    status: string,
    role: Role,
    entity: string,
    vendorEmail: string,
    companyName: string,
    firstName?: string,
  ): Promise<void> {
    await this.waitForInitialization();

    let to: string = vendorEmail;
    let bcc: string = MAIL_CONFIG.adminEmail;

    const subjectMap = {
      IN_PROCESS: 'Magucho | Onboarding Process Started', // TODO: this email doesn't seem to be triggered
      SUBMITTED: 'Magucho | Vendor Application Submitted',
      REJECTED: 'Magucho | Vendor Application Rejected',
      APPROVED: 'Magucho | Vendor Application Approved',
    };

    const messageHeaderMap = {
      // IN_PROCESS: 'Your onboarding process has started.',
      SUBMITTED: 'Your vendor application has been submitted successfully.',
      REJECTED:
        'After a thorough review, we regret to inform you that we are unable to proceed with activating your account at this time. We appreciate your interest in partnering with us and your efforts in submitting the application.',
      APPROVED:
        "Congratulations! Your vendor account has been approved. We're excited to have you on board and look forward to seeing the unique offerings you add to our platform.",
    };

    const messageFooterMap = {
      SUBMITTED: 'We will review your application and get back to you shortly.',
      REJECTED: `Thank you for considering Magucho. If you have any questions, please reach out to us at <a href="mailto:${MAIL_CONFIG.supportEmail}">${MAIL_CONFIG.supportEmail}</a>`,
      APPROVED: `Please Log in to start setting up your profile and listings. If you have any questions, please reach out to us at <a href="mailto:${MAIL_CONFIG.supportEmail}">${MAIL_CONFIG.supportEmail}</a>`,
    };

    const emailData = {
      firstName: firstName,
      requestType: 'Vendor Application',
      entity: capitalize(entity),
      entityName: companyName,
      status: snakeCaseToCapitalCase(status),
      messageHeader: messageHeaderMap[status],
      messageFooter: messageFooterMap[status],
      logoUrl: LOGO_WHITE_URL,
    };

    const emailHtml = this.compiledUpdateStatusHtmlTmplt(emailData);
    const emailText = this.compiledUpdateStatusTextTmplt(emailData);

    await this.sendMail({
      to,
      bcc,
      subject: subjectMap[status],
      html: emailHtml,
      text: emailText,
    });
  }

  // ************  ASSET MAILS   ********************************

  async sendUpdateAssetStatusMail(
    status: string,
    role: Role,
    entity: string,
    vendorEmail: string,
    assetName: string,
    remarks?: string,
  ): Promise<void> {
    await this.waitForInitialization();

    let to: string = vendorEmail;
    let bcc: string = MAIL_CONFIG.adminEmail;

    const assetTitle = capitalize(entity);

    const subjectMap = {
      DRAFT: `Magucho | ${assetTitle} Onboarding Process Started`,
      PENDING: `Magucho | ${assetTitle} Onboarding Process Pending`,
      APPROVED: `Magucho | ${assetTitle} Approved`,
      REVIEW_REQUESTED: `Magucho | Request To Review ${assetTitle} Application`,
      PUBLISHED: `Magucho | ${assetTitle} Published`,
      UNLISTED: `Magucho | ${assetTitle} Unlisted`,
    };

    const messageHeaderMap = {
      DRAFT:
        'Your listing has been saved as a draft. Feel free to continue editing and updating it before submitting for review.',
      PENDING:
        'Your listing is now pending review. Our team will review it shortly and get back to you with the next steps.',
      APPROVED:
        'Congratulations! Your listing has been approved. <br /> The next step is to add schedule & pricing to make this service go LIVE.',
      REVIEW_REQUESTED:
        'A review has been requested for your listing. Please check the comments and make the necessary adjustments.',
      PUBLISHED:
        'Great news! Your listing is now published and live on our platform. We look forward to your success.',
      UNLISTED:
        'Your listing has been unlisted and is no longer visible to customers. You can edit and republish it anytime.',
    };

    const messageFooterMap = {
      DRAFT: '',
      PENDING: '',
      APPROVED: '',
      REVIEW_REQUESTED: '',
      PUBLISHED: '',
      UNLISTED: '',
    };

    const requestTypeMap = {
      DRAFT: 'Asset Application',
      PENDING: 'Asset Application',
      APPROVED: 'Approve Asset',
      REVIEW_REQUESTED: 'Asset Application',
      PUBLISHED: 'Publish Asset',
      UNLISTED: 'Unlist Asset',
    };

    const emailData = {
      firstName: vendorEmail,
      requestType: requestTypeMap[status],
      entity: capitalize(entity),
      entityName: assetName,
      status: snakeCaseToCapitalCase(status),
      messageHeader: messageHeaderMap[status],
      messageFooter: messageFooterMap[status],
      remarks: remarks,
      logoUrl: LOGO_WHITE_URL,
    };

    const emailHtml = this.compiledUpdateStatusHtmlTmplt(emailData);
    const emailText = this.compiledUpdateStatusTextTmplt(emailData);

    await this.sendMail({
      to,
      bcc,
      subject: subjectMap[status],
      html: emailHtml,
      text: emailText,
    });
  }

  // ************  KYC MAILS   ********************************

  async sendKycMaxAttemptMail(
    status: string,
    kycStep: KycStep,
    kycType: KycType,
    vendorEmail: string,
  ): Promise<void> {
    await this.waitForInitialization();

    let to: string = vendorEmail;
    let bcc: string = MAIL_CONFIG.adminEmail;

    const subjectMap = {
      MAX_ATTEMPTS: 'Magucho | Unsuccessful KYC Attempts Limit Reached',
    };

    const emailData = {
      email: vendorEmail,
      kycStep: kycStep,
      kycType: kycType,
      logoUrl: LOGO_WHITE_URL,
      supportEmail: `<a href="mailto:${MAIL_CONFIG.supportEmail}">${MAIL_CONFIG.supportEmail}</a>`,
    };

    const emailHtml = this.compiledKycMaxAttemptHtmlTmplt(emailData);
    const emailText = this.compiledKycMaxAttemptTextTmplt(emailData);

    await this.sendMail({
      to,
      bcc,
      subject: subjectMap[status],
      html: emailHtml,
      text: emailText,
    });
  }

  async sendKycResetCountMail(
    status: string,
    kycType: KycType,
    email: string,
  ): Promise<void> {
    await this.waitForInitialization();

    let to: string = email;
    let bcc: string = MAIL_CONFIG.adminEmail;

    const subjectMap = {
      RESET_COUNT:
        'Magucho | KYC Verification Attempts Reset - Please Try Again',
    };

    const emailData = {
      email: email,
      kycType: kycType,
      logoUrl: LOGO_WHITE_URL,
    };

    const emailHtml = this.compiledKycResetCountHtmlTmplt(emailData);
    const emailText = this.compiledKycResetCountTextTmplt(emailData);

    await this.sendMail({
      to,
      bcc,
      subject: subjectMap[status],
      html: emailHtml,
      text: emailText,
    });
  }

  async sendKycSuccessMail(
    status: string,
    isAdmin: boolean,
    kycType: KycType,
    itemVerified: string,
    vendorEmail: string,
  ): Promise<void> {
    await this.waitForInitialization();

    let to: string = vendorEmail;
    let bcc: string = MAIL_CONFIG.adminEmail;

    const subjectMap = {
      SUCCESSFULL_KYC: 'Magucho | KYC Verification Successful',
    };

    const emailData = {
      email: vendorEmail,
      isAdmin: isAdmin,
      kycType: kycType,
      itemVerified: itemVerified,
      logoUrl: LOGO_WHITE_URL,
    };

    const emailHtml = this.compiledKycSuccessHtmlTmplt(emailData);
    const emailText = this.compiledKycSuccessTextTmplt(emailData);

    await this.sendMail({
      to,
      bcc,
      subject: subjectMap[status],
      html: emailHtml,
      text: emailText,
    });
  }

  // ************ REFERRAL REQUEST STATUS MAILS ****************

  async sendReferralRequestStatusMail(
    status: string,
    assetType: string,
    email: string,
    assetName: string,
    requestorEmail: string,
    role: Role,
  ): Promise<void> {
    await this.waitForInitialization();

    let to: string = email;

    const subjectMap = {
      REFERRAL_REQUESTED: 'Magucho | New Referral Request for Your Listing',
      REFERRAL_USER: `Magucho | Request to Unlock ${capitalize(
        assetType,
      )} Received`,
    };

    const messageHeaderMap = {
      REFERRAL_REQUESTED: `You have received a new request to unlock access for your ${assetType} listing.`,
      REFERRAL_USER: `Thank you for your interest in the ${assetType} listed on Magucho.`,
    };

    const messageFooterMap = {
      REFERRAL_REQUESTED:
        "Please review the request and approve it only if you are confident in the user's credentials.",
      REFERRAL_USER: `Your request to unlock access has been sent to the ${assetType} provider. You will receive a notification once your request is reviewed.`,
    };

    const remarksMap = {
      REFERRAL_REQUESTED: '',
      REFERRAL_USER: '',
    };

    const emailData = {
      firstName: email,
      isVendor: role === Role.VENDOR,
      entity: capitalize(assetType),
      entityName: assetName,
      requestorEmail: requestorEmail,
      messageHeader: messageHeaderMap[status],
      messageFooter: messageFooterMap[status],
      logoUrl: LOGO_WHITE_URL,
    };

    const emailHtml = this.compiledReferralRequestHtmlTmplt(emailData);
    const emailText = this.compiledReferralRequestTextTmplt(emailData);

    await this.sendMail({
      to,
      subject: subjectMap[status],
      html: emailHtml,
      text: emailText,
    });
  }

  async sendUpdateReferralRequestStatusMail(
    status: ReferralRequestStatus,
    entity: string,
    userEmail: string,
    assetName: string,
    assetUrl: string,
    role: Role,
  ): Promise<void> {
    await this.waitForInitialization();

    let to: string = userEmail;
    const prefix = role === Role.CUSTOMER ? 'Your ' : 'The';

    const subjectMap = {
      APPROVED: 'Magucho | Access Request Approved',
      REJECTED: 'Magucho | Access Request Rejected',
    };

    const messageHeaderMap = {
      APPROVED: `Good news! ${prefix} request to access the privately shared listing on Magucho has been approved.`,
      REJECTED: `We regret to inform you that ${prefix} request to access the privately shared listing on Magucho has been rejected.`,
      //  Please feel free to reach out if you have any questions.
    };

    const messageFooterMap = {
      APPROVED:
        role === Role.CUSTOMER
          ? `You can now proceed with your booking. 
            <p
              style="font-size: 13px; line-height: 22px; font-weight: 400; color: #000000;"
            ><a 
                href="${assetUrl}"
                style="display: inline-block; background-color: #000; color: #fff; text-decoration: none; padding: 15px 30px; font-size: 12px; border-radius: 4px; font-weight: 800;"
              >Book Now</a>
            </p>  
            <p
              style="
                margin: 0 0 0 0;
                font-size: 13px;
                line-height: 22px;
                font-weight: 400;
                color: #000000;
                word-break: break-all;
              "
            >
              If the link above doesn't work, please copy and paste
              the following URL into your browser:
              ${assetUrl}
            </p>
            `
          : '',
      REJECTED:
        role === Role.CUSTOMER
          ? 'Please feel free to reach out if you have any questions.'
          : '',
    };

    const emailData = {
      firstName: userEmail,
      requestType: 'Access Request',
      entity: capitalize(entity),
      entityName: assetName,
      status: snakeCaseToCapitalCase(status),
      messageHeader: messageHeaderMap[status],
      messageFooter: messageFooterMap[status],
      logoUrl: LOGO_WHITE_URL,
    };

    const emailHtml = this.compiledUpdateStatusHtmlTmplt(emailData);
    const emailText = this.compiledUpdateStatusTextTmplt(emailData);

    await this.sendMail({
      to,
      subject: subjectMap[status],
      html: emailHtml,
      text: emailText,
    });
  }

  // ************ BOOKING STATUS MAILS  ************************

  async sendUpdateBookingStatusMail(
    status: BookingStatusType,
    booking: Booking,
    bookingSchedule: BookingSchedule,
    toEmail: string[],
    role: Role,
    isCancelledByVendor: boolean,
    vendorComment?: string,
  ): Promise<void> {
    await this.waitForInitialization();

    let to: string[] = toEmail;
    const prefix = role === Role.CUSTOMER ? 'Your ' : 'The';

    // Format Data
    const startDate = formatDate(bookingSchedule.startDate);
    const endDate = formatDate(bookingSchedule.endDate);
    const startTime = get12HourFormat(bookingSchedule?.startTime);
    const endTime = get12HourFormat(bookingSchedule?.endTime);

    const subjectMap = {
      COMPLETED: `Magucho | Thank You for Attending "${capitalize(
        booking.assetType,
      )}"!`,
      CANCELLED: 'Magucho | Booking Cancelled',
    };

    const messageHeaderMap = {
      COMPLETED: `Thank you for attending "${booking.assetName}" with us! We hope you had a wonderful time and found the experience valuable.`,
      CANCELLED: `${prefix} booking has been cancelled.`,
    };

    const messageFooterMap = {
      COMPLETED:
        'We appreciate your participation and look forward to seeing you at future events.',
      CANCELLED:
        role === Role.CUSTOMER
          ? "If you qualify for a refund according to the refund policy, you will receive it shortly. For any questions or further assistance, please don't hesitate to contact us."
          : '',
    };

    const remarksMap = {
      COMPLETED: 'Thank you once again for choosing Magucho!',
      CANCELLED: isCancelledByVendor
        ? `Reason for cancellation: ${vendorComment}`
        : '',
    };

    const emailData = {
      firstName: role === Role.CUSTOMER ? booking.billingFirstName : toEmail[0],
      bookingNumber: booking.bookingNumber,
      startDate,
      endDate,
      startTime,
      endTime,
      entity: capitalize(booking.assetType),
      entityName: booking.assetName,
      messageHeader: messageHeaderMap[status],
      messageFooter: messageFooterMap[status],
      remarks: remarksMap[status],
      logoUrl: LOGO_WHITE_URL,
    };

    const emailHtml = this.compiledBookingUpdateStatusHtmlTmplt(emailData);
    const emailText = this.compiledBookingUpdateStatusTextTmplt(emailData);

    await this.sendMail({
      to,
      subject: subjectMap[status],
      html: emailHtml,
      text: emailText,
    });
  }

  async sendBookingConfirmationMail(
    pdf: Buffer,
    booking: Booking,
    toEmail: string[],
    role: Role,
  ): Promise<void> {
    await this.waitForInitialization();

    let to: string[] = toEmail;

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

    const subjectMap = {
      CONFIRMED: 'Magucho | Booking Confirmation',
    };

    const emailData = {
      firstName: role === Role.CUSTOMER ? booking.billingFirstName : toEmail[0],
      prefix: role === Role.CUSTOMER ? 'your' : 'the ',
      isUser: role === Role.CUSTOMER,
      bookingNumber: booking.bookingNumber,
      bookingDate,
      startDate,
      endDate,
      startTime,
      endTime,
      entity: capitalize(booking.assetType),
      entityName: booking.assetName,
      logoUrl: LOGO_WHITE_URL,
    };

    const emailHtml = this.compiledBookingConfirmationHtmlTmplt(emailData);
    const emailText = this.compiledBookingConfirmationTextTmplt(emailData);

    await this.sendMail({
      to,
      subject: subjectMap['CONFIRMED'],
      html: emailHtml,
      text: emailText,
      attachments: [
        {
          content: pdf.toString('base64'),
          filename: `Booking_${booking.bookingNumber}.pdf`,
          type: 'application/pdf',
          disposition: 'attachment',
        },
      ],
    });
  }

  async sendBookingInvoiceMail(
    pdf: Buffer,
    booking: Booking,
    email: string,
    role: Role,
    hasBcc: boolean = false,
  ): Promise<void> {
    await this.waitForInitialization();

    let to: string = email;
    let bcc: string;
    if (hasBcc) {
      bcc = MAIL_CONFIG.adminEmail;
    }

    // Format Data
    const bookingDate = getDateTimeStringWithTimeZone(booking.createdAt);

    const subjectMap = {
      INVOICE: 'Magucho | Booking Invoice',
    };

    const emailData = {
      firstName: role === Role.CUSTOMER ? booking.billingFirstName : email,
      prefix: role === Role.CUSTOMER ? 'your' : 'the ',
      bookingNumber: booking.bookingNumber,
      bookingDate,
      logoUrl: LOGO_WHITE_URL,
    };

    const emailHtml = this.compiledBookingInvoiceHtmlTmplt(emailData);
    const emailText = this.compiledBookingInvoiceTextTmplt(emailData);

    await this.sendMail({
      to,
      bcc,
      subject: subjectMap['INVOICE'],
      html: emailHtml,
      text: emailText,
      attachments: [
        {
          content: pdf.toString('base64'),
          filename: `Invoice_Booking_${booking.bookingNumber}.pdf`,
          type: 'application/pdf',
          disposition: 'attachment',
        },
      ],
    });
  }

  async sendVendorInvoiceMail(
    pdf: Buffer,
    invoice: Invoice,
    email: string,
    role: Role,
  ): Promise<void> {
    await this.waitForInitialization();

    let to: string = email;

    // Format Data
    const invoiceDate = getDateTimeStringWithTimeZone(invoice.createdAt);

    const subjectMap = {
      INVOICE: 'Magucho | Vendor Invoice',
    };

    const emailData = {
      firstName: email,
      prefix: role === Role.CUSTOMER ? 'your' : 'the ',
      invoiceNumber: invoice.invoiceNumber,
      invoiceDate,
      logoUrl: LOGO_WHITE_URL,
    };

    const emailHtml = this.compiledVendorInvoiceHtmlTmplt(emailData);
    const emailText = this.compiledVendorInvoiceTextTmplt(emailData);

    await this.sendMail({
      to,
      bcc: MAIL_CONFIG.adminEmail,
      subject: subjectMap['INVOICE'],
      html: emailHtml,
      text: emailText,
      attachments: [
        {
          content: pdf.toString('base64'),
          filename: `Invoice_Vendor_${invoice.invoiceNumber}.pdf`,
          type: 'application/pdf',
          disposition: 'attachment',
        },
      ],
    });
  }

  // ************ REFUND REQUEST STATUS MAILS ******************

  async sendIssueRaiseMail(
    status: RefundRequestStatus,
    refundRequest: RefundRequest,
    bookingNumber: string,
    assetType: string,
    raisedDate: Date,
    toEmail: string[],
    userEmail: string,
    assetName: string,
    role: Role,
  ): Promise<void> {
    await this.waitForInitialization();

    let to: string[] = toEmail;
    const prefix = role === Role.CUSTOMER ? 'Your' : 'User';
    const issueType = status.includes('ISSUE') ? 'Issue' : 'Dispute';

    const subjectMap = {
      [RefundRequestStatus.ISSUE_RAISED]: {
        [Role.VENDOR]: `Magucho | New Issue Raised for ${capitalize(
          assetType,
        )}`,
        [Role.CUSTOMER]: `Magucho | Issue Submission Confirmation`,
      },
    };

    const messageHeaderMap = {
      [RefundRequestStatus.ISSUE_RAISED]: {
        [Role.VENDOR]: `A user has raised an issue regarding their recent booking for your ${assetType}.`,
        [Role.CUSTOMER]: `Thank you for reaching out to us. We have received your issue submission.`,
      },
    };

    const messageFooterMap = {
      [RefundRequestStatus.ISSUE_RAISED]: {
        [Role.VENDOR]: 'Please review the issue and take appropriate action.',
        [Role.CUSTOMER]: `The ${assetType} provider has been notified and will review your issue shortly.`,
      },
    };

    const remarksMap = {
      [RefundRequestStatus.ISSUE_RAISED]: {
        [Role.VENDOR]: '',
        [Role.CUSTOMER]: '',
      },
    };

    const emailData = {
      firstName: toEmail[0],
      isVendor: role === Role.VENDOR,
      prefix,
      issueNumber: refundRequest.requestNumber,
      bookingNumber,
      userEmail,
      message: refundRequest.message,
      entity: capitalize(assetType),
      entityName: assetName,
      issueType,
      raisedDate: formatDate(raisedDate),
      issueStatus: snakeCaseToCapitalCase(status),
      messageHeader: messageHeaderMap[status][role],
      messageFooter: messageFooterMap[status][role],
      logoUrl: LOGO_WHITE_URL,
    };

    const emailHtml = this.compiledRefundRequestHtmlTmplt(emailData);
    const emailText = this.compiledRefundRequestTextTmplt(emailData);

    await this.sendMail({
      to,
      subject: subjectMap[status][role],
      html: emailHtml,
      text: emailText,
    });
  }

  async sendUpdateIssueStatusMail(
    status: RefundRequestStatus,
    refundRequest: RefundRequest,
    bookingNumber: string,
    assetType: AssetType,
    raisedDate: Date,
    userMessage: string,
    messageComment: string,
    toEmail: string[],
    userEmail: string,
    assetName: string,
    role: Role,
  ): Promise<void> {
    await this.waitForInitialization();

    let to: string[] = toEmail;
    const prefix = role === Role.CUSTOMER ? 'Your' : 'User';
    const issueType = status.includes('ISSUE') ? 'Issue' : 'Dispute';

    if (status === RefundRequestStatus.DISPUTE_RAISED) {
      messageComment = '';
    }
    if (status === RefundRequestStatus.ISSUE_CLOSED_AWAITING_REFUND) {
      status = RefundRequestStatus.ISSUE_CLOSED_WITH_REFUND;
    }
    if (status === RefundRequestStatus.DISPUTE_CLOSED_AWAITING_REFUND) {
      status = RefundRequestStatus.DISPUTE_CLOSED_WITH_REFUND;
    }

    const subjectMap = {
      [RefundRequestStatus.ISSUE_CLOSED]: 'Magucho | Issue Closed Confirmation',
      [RefundRequestStatus.ISSUE_CLOSED_WITH_REFUND]:
        'Magucho | Issue Closed Confirmation',
      [RefundRequestStatus.DISPUTE_RAISED]: 'Magucho | Dispute Raised',
      [RefundRequestStatus.DISPUTE_CLOSED]:
        'Magucho | Dispute Closed Confirmation',
      [RefundRequestStatus.DISPUTE_CLOSED_WITH_REFUND]:
        'Magucho | Dispute Closed Confirmation',
    };

    const messageHeaderMap = {
      [RefundRequestStatus.ISSUE_CLOSED]: {
        [Role.VENDOR]: `The issue raised for the following ${assetType} has been successfully closed.`,
        [Role.CUSTOMER]: `We wanted to inform you that the issue you raised regarding the following ${assetType} has been successfully resolved.`,
      },
      [RefundRequestStatus.ISSUE_CLOSED_WITH_REFUND]: {
        [Role.VENDOR]: `The issue raised for the following ${assetType} has been successfully closed.`,
        [Role.CUSTOMER]: `We wanted to inform you that the issue you raised regarding the following ${assetType} has been successfully resolved.`,
      },
      [RefundRequestStatus.DISPUTE_RAISED]: {
        [Role.VENDOR]: `A user has raised a dispute regarding their recent booking for your ${assetType}.`,
        [Role.CUSTOMER]: `You have raised a dispute regarding your recent booking for ${assetType}.`,
        [Role.ADMIN]: `A user has raised a dispute regarding their recent booking for ${assetType}.`,
      },
      [RefundRequestStatus.DISPUTE_CLOSED]: {
        [Role.VENDOR]: `The dispute raised for the following ${assetType} has been successfully closed.`,
        [Role.CUSTOMER]: `We wanted to inform you that the dispute you raised regarding the following ${assetType} has been successfully resolved.`,
        [Role.ADMIN]: `The dispute raised for the following ${assetType} has been successfully closed.`,
      },
      [RefundRequestStatus.DISPUTE_CLOSED_WITH_REFUND]: {
        [Role.VENDOR]: `The dispute raised for the following ${assetType} has been successfully closed.`,
        [Role.CUSTOMER]: `We wanted to inform you that the dispute you raised regarding the following ${assetType} has been successfully resolved.`,
        [Role.ADMIN]: `The dispute raised for the following ${assetType} has been successfully closed.`,
      },
    };

    const messageFooterMap = {
      [RefundRequestStatus.ISSUE_CLOSED]: {
        [Role.VENDOR]: '',
        [Role.CUSTOMER]: '',
      },
      [RefundRequestStatus.ISSUE_CLOSED_WITH_REFUND]: {
        [Role.VENDOR]:
          'A refund has been initiated. The user has been informed about the refund process and a notification will be sent once the refund is processed.',
        [Role.CUSTOMER]:
          'A refund has been initiated and you will receive it shortly.',
      },
      [RefundRequestStatus.DISPUTE_RAISED]: {
        [Role.VENDOR]:
          'Admin will review the dispute and take appropriate action.',
        [Role.CUSTOMER]:
          'We will review the dispute and get back to you shortly.',
        [Role.ADMIN]: 'Please review the dispute and take appropriate action.',
      },
      [RefundRequestStatus.DISPUTE_CLOSED]: {
        [Role.VENDOR]: '',
        [Role.CUSTOMER]: '',
        [Role.ADMIN]: '',
      },
      [RefundRequestStatus.DISPUTE_CLOSED_WITH_REFUND]: {
        [Role.VENDOR]:
          'A refund has been initiated. The user has been informed about the refund process and a notification will be sent once the refund is processed.',
        [Role.CUSTOMER]:
          'A refund has been initiated and you will receive it shortly.',
        [Role.ADMIN]:
          'A refund has been initiated. The user has been informed about the refund process and a notification will be sent once the refund is processed.',
      },
    };

    const remarksMap = {
      [RefundRequestStatus.ISSUE_CLOSED]: `If you have any questions, please reach out to us at <a href="mailto:${MAIL_CONFIG.supportEmail}">${MAIL_CONFIG.supportEmail}</a>`,
      [RefundRequestStatus.ISSUE_CLOSED_WITH_REFUND]: `If you have any questions, please reach out to us at <a href="mailto:${MAIL_CONFIG.supportEmail}">${MAIL_CONFIG.supportEmail}</a>`,
      [RefundRequestStatus.DISPUTE_RAISED]: `If you have any questions, please reach out to us at <a href="mailto:${MAIL_CONFIG.supportEmail}">${MAIL_CONFIG.supportEmail}</a>`,
      [RefundRequestStatus.DISPUTE_CLOSED]: `If you have any questions, please reach out to us at <a href="mailto:${MAIL_CONFIG.supportEmail}">${MAIL_CONFIG.supportEmail}</a>`,
      [RefundRequestStatus.DISPUTE_CLOSED_WITH_REFUND]: `If you have any questions, please reach out to us at <a href="mailto:${MAIL_CONFIG.supportEmail}">${MAIL_CONFIG.supportEmail}</a>`,
    };

    const emailData = {
      firstName: toEmail[0],
      isVendor: role === Role.VENDOR,
      prefix,
      issueNumber: refundRequest.requestNumber,
      bookingNumber,
      userEmail,
      message: userMessage,
      messageComment: messageComment,
      entity: capitalize(assetType),
      entityName: assetName,
      issueType,
      raisedDate: formatDate(raisedDate),
      issueStatus: snakeCaseToCapitalCase(status),
      messageHeader: messageHeaderMap[status][role],
      messageFooter: messageFooterMap[status][role],
      remarks: remarksMap[status],
      logoUrl: LOGO_WHITE_URL,
    };

    const emailHtml = this.compiledRefundRequestHtmlTmplt(emailData);
    const emailText = this.compiledRefundRequestTextTmplt(emailData);

    await this.sendMail({
      to,
      subject: subjectMap[status],
      html: emailHtml,
      text: emailText,
    });
  }

  // ************ REFUND STATUS MAILS **************************

  async sendRefundSuccessMail(
    status: RefundStatusType,
    refund: Refund,
    refundReason: RefundType,
    bookingNumber: string,
    toEmail: string[],
    role: Role,
  ): Promise<void> {
    await this.waitForInitialization();

    let to: string[] = toEmail;

    const subjectMap = {
      [RefundStatusType.PROCESSED]: 'Magucho | Refund Processed Successfully',
    };

    const messageHeaderMap = {
      [RefundStatusType.PROCESSED]: {
        [Role.VENDOR]: `We wanted to inform you that a refund has been successfully processed.`,
        [Role.CUSTOMER]: `We wanted to inform you that your refund has been successfully processed.`,
        [Role.ADMIN]: `We wanted to inform you that a refund has been successfully processed.`,
      },
    };

    const messageFooterMap = {
      [RefundStatusType.PROCESSED]: {
        [Role.VENDOR]: 'Thank you for your cooperation.',
        [Role.CUSTOMER]:
          'The refunded amount should reflect in your account shortly. You can view the refund details in your booking section.',
        [Role.ADMIN]: 'Thank you for your cooperation.',
      },
    };

    const remarksMap = {
      [RefundStatusType.PROCESSED]: '',
    };

    const emailData = {
      firstName: toEmail[0],
      bookingNumber,
      refundNumber: refund.refundNumber,
      refundAmount: refund.refundAmount,
      refundReason: snakeCaseToCapitalCase(refundReason),
      messageHeader: messageHeaderMap[status][role],
      messageFooter: messageFooterMap[status][role],
      remarks: remarksMap[status],
      logoUrl: LOGO_WHITE_URL,
    };

    const emailHtml = this.compiledRefundSuccessHtmlTmplt(emailData);
    const emailText = this.compiledRefundSuccessTextTmplt(emailData);

    await this.sendMail({
      to,
      subject: subjectMap[status],
      html: emailHtml,
      text: emailText,
    });
  }

  async sendRefundFailMail(
    status: RefundStatusType,
    refund: Refund,
    refundReason: RefundType,
    bookingNumber: string,
    toEmail: string,
    role: Role,
  ): Promise<void> {
    await this.waitForInitialization();

    let to: string = toEmail;

    const subjectMap = {
      [RefundStatusType.FAILED]:
        'Magucho | Refund Execution Failure Notification',
    };

    const messageHeaderMap = {
      [RefundStatusType.FAILED]: {
        [Role.VENDOR]: `We regret to inform you that there was a technical issue while processing a refund for one of your transactions.`,
        [Role.ADMIN]: `There was a technical issue while processing a refund. Immediate attention is required to resolve this matter.`,
      },
    };

    const messageFooterMap = {
      [RefundStatusType.FAILED]: {
        [Role.VENDOR]:
          'Our technical team is working to resolve this issue as quickly as possible. We will notify you once the refund has been successfully processed.',
        [Role.ADMIN]:
          'Please investigate and address this issue as soon as possible.',
      },
    };

    const remarksMap = {
      [RefundStatusType.FAILED]: `If you have any questions, please reach out to us at <a href="mailto:${MAIL_CONFIG.supportEmail}">${MAIL_CONFIG.supportEmail}</a>`,
    };

    const emailData = {
      firstName: toEmail,
      bookingNumber,
      refundNumber: refund.refundNumber,
      refundAmount: refund.refundAmount,
      refundReason: snakeCaseToCapitalCase(refundReason),
      messageHeader: messageHeaderMap[status][role],
      messageFooter: messageFooterMap[status][role],
      remarks: remarksMap[status],
      logoUrl: LOGO_WHITE_URL,
    };

    const emailHtml = this.compiledRefundFailHtmlTmplt(emailData);
    const emailText = this.compiledRefundFailTextTmplt(emailData);

    await this.sendMail({
      to,
      subject: subjectMap[status],
      html: emailHtml,
      text: emailText,
    });
  }

  // ************ CONCIERGE REQUEST STATUS MAILS ****************

  async sendConciergeRequestMail(data: ConciergeRequest): Promise<void> {
    await this.waitForInitialization();
    const emailHtml = this.compiledConciergeRequestHtmlTmplt({
      email: data.email,
      firstName: data.name,
      subject: data.subject,
      query: data.query,
      logoUrl: LOGO_WHITE_URL,
    });

    const emailText = this.compiledConciergeRequestTextTmplt({
      email: data.email,
      firstName: data.name,
      subject: data.subject,
      query: data.query,
      logoUrl: LOGO_WHITE_URL,
    });

    //TODO: Verify bcc to Platform Admin
    await this.sendMail({
      to: data.email,
      bcc: MAIL_CONFIG.supportEmail,
      subject: 'Magucho | Concierge Request',
      html: emailHtml,
      text: emailText,
    });
  }

  async sendUpdateConciergeRequestStatusMail(
    status: ConciergeRequestStatus,
    subject: string,
    query: string,
    userEmail: string,
    firstName: string,
    remarks?: string,
  ): Promise<void> {
    await this.waitForInitialization();

    let to: string = userEmail;
    let bcc: string = MAIL_CONFIG.adminEmail;

    const subjectMap = {
      IN_REVIEW: 'Magucho | Concierge Request Under Review',
      CLOSED: 'Magucho | Concierge Request Closed',
    };

    const messageHeaderMap = {
      IN_REVIEW: `Your following concierge request is under review and we will get back to you shortly.`,
      CLOSED: `Your following concierge request has been marked as closed.`,
    };

    const messageFooterMap = {
      IN_REVIEW: '',
      CLOSED: '',
    };

    const emailData = {
      firstName: firstName,
      requestType: 'Concierge Request',
      entity: 'Subject',
      entityName: subject,
      status: snakeCaseToCapitalCase(status),
      messageHeader: messageHeaderMap[status],
      messageFooter: messageFooterMap[status],
      logoUrl: LOGO_WHITE_URL,
      query: query,
      remarks: remarks,
    };

    const emailHtml = this.compiledUpdateStatusHtmlTmplt(emailData);
    const emailText = this.compiledUpdateStatusTextTmplt(emailData);

    await this.sendMail({
      to,
      bcc,
      subject: subjectMap[status],
      html: emailHtml,
      text: emailText,
    });
  }

  // ************ SUPPORT REQUEST STATUS MAILS ******************

  async sendSupportRequestMail(
    data: SupportRequest,
    type: string,
  ): Promise<void> {
    await this.waitForInitialization();
    const emailHtml = this.compiledSupportRequestHtmlTmplt({
      email: data.email,
      subject: data.subject,
      query: data.query,
      type: type,
      logoUrl: LOGO_WHITE_URL,
    });

    const emailText = this.compiledSupportRequestTextTmplt({
      email: data.email,
      subject: data.subject,
      query: data.query,
      type: type,
      logoUrl: LOGO_WHITE_URL,
    });

    await this.sendMail({
      to: data.email,
      bcc: MAIL_CONFIG.supportEmail,
      subject: `Magucho | ${type} Request`,
      html: emailHtml,
      text: emailText,
    });
  }

  // ************ WAITLIST MAILS ********************************

  async sendWaitlistMail(
    slot: TrainingCustomSlot | ExperienceCustomSlot,
    assetType: AssetType,
    toEmail: string[],
  ): Promise<void> {
    await this.waitForInitialization();

    let to: string[] = toEmail;

    // Format Data
    // const bookingDate = getDateTimeStringWithTimeZone(booking.createdAt);

    let entityName: string;

    switch (assetType) {
      case AssetType.TRAINING:
        entityName = (slot.schedule as TrainingSchedule).training.name;
        break;
      case AssetType.EXPERIENCE:
        entityName = (slot.schedule as ExperienceSchedule).experience.name;
        break;
    }

    const subjectMap = {
      AVAILABLE: 'Magucho | Seats Available For Booking',
    };

    const emailData = {
      firstName: 'User',
      startDate: formatDate(slot.schedule.startDate),
      endDate: formatDate(slot.schedule.endDate),
      startTime: get12HourFormat(slot.startTime),
      endTime: get12HourFormat(slot.endTime),
      entity: capitalize(assetType),
      entityName,
      logoUrl: LOGO_WHITE_URL,
    };

    const emailHtml = this.compiledWaitlistHtmlTmplt(emailData);
    const emailText = this.compiledWaitlistTextTmplt(emailData);

    await this.sendMail({
      to,
      subject: subjectMap['AVAILABLE'],
      html: emailHtml,
      text: emailText,
    });
  }
}

export { EmailHelper };
