import { PDFOptions } from 'puppeteer';

export interface PdfServiceInterface {
  generatePdfFromHtmlAndUpload(
    html: string,
    path: string,
    configOptions?: PDFOptions,
  ): Promise<Buffer>;

  getFileFromS3AsBase64(path: string): Promise<string>;
}
