import * as sgMail from '@sendgrid/mail';
import * as fs from 'fs/promises';
import * as handlebars from 'handlebars';
import { PublicFileDto } from 'src/common/dtos/file.dto';
import { AssetType } from 'src/common/types/asset.type';
import { MAIL_CONFIG } from 'src/config/app/application.config';

class CertificateHelper {
  private static instance: CertificateHelper;

  private GENERATE_CERTIFICATE_TEMPLATE_PATH: string;
  private compiledGenerateCertificateHtmlTmplt: HandlebarsTemplateDelegate;

  private _initialized = false;
  private _initializingPromise: Promise<void>;

  private constructor() {
    this.GENERATE_CERTIFICATE_TEMPLATE_PATH =
      'src/modules/certificate/templates/generate-ceritificate/';
  }

  // Create a single instance or return the existing one
  static getInstance(): CertificateHelper {
    if (!CertificateHelper.instance) {
      CertificateHelper.instance = new CertificateHelper();
      CertificateHelper.instance._initializingPromise =
        CertificateHelper.instance.initialize();
    }
    return CertificateHelper.instance;
  }

  private async initialize(): Promise<void> {
    if (!this._initialized) {
      sgMail.setApiKey(MAIL_CONFIG.sendGridAPIKey);
      // Is it necessary to initialize all templates at once ??
      // Should we do it in parallel Promise.all()
      await this._initializePartials();
      await this._initializeGenerateCertificateTemplate();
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

  private async _initializeGenerateCertificateTemplate() {
    const generateCertificateHtmlTemplate = await fs.readFile(
      `${this.GENERATE_CERTIFICATE_TEMPLATE_PATH}html.hbs`,
      'utf-8',
    );

    this.compiledGenerateCertificateHtmlTmplt = handlebars.compile(
      generateCertificateHtmlTemplate,
    );
  }

  async waitForInitialization(): Promise<void> {
    if (!this._initialized) {
      await this._initializingPromise;
    }
  }

  async generateCertificate(
    companyName: string,
    assetName: string,
    assetType: AssetType,
    userName: string,
    endDate: string,
    remarks: string,
    logo?: PublicFileDto[],
  ): Promise<string> {
    await this.waitForInitialization();

    // const subjectMap = {
    //   SUCCESSFULL_KYC: 'Magucho | KYC Process Completed',
    // };

    const certificateData = {
      companyName,
      assetName,
      assetType,
      userName,
      endDate,
      remarks,
      logo,
    };

    const certificateHtml =
      this.compiledGenerateCertificateHtmlTmplt(certificateData);

    return certificateHtml;
  }
}

export { CertificateHelper };
