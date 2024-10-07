import { Injectable } from '@nestjs/common';
// import * as fs from 'fs';
// import { PDFDocument } from 'pdf-lib';
// import * as htmlToPdf from 'html-pdf';
import puppeteer, { PDFOptions } from 'puppeteer';
import { PdfServiceInterface } from './interfaces/pdf.service.interfaces';
import { S3SignedUrlService } from '../aws/s3signedUrl.service';

@Injectable()
export class PdfService implements PdfServiceInterface {
  constructor(private readonly s3SignedUrlService: S3SignedUrlService) {}

  async generatePdfFromHtmlAndUpload(
    html: string,
    path: string,
    configOptions?: PDFOptions,
  ): Promise<Buffer> {
    configOptions = configOptions || {};
    // Using puppeteer

    // const browser = await puppeteer.launch();
    const browser = await puppeteer.launch({
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    const page = await browser.newPage();
    // await page.addStyleTag({ path: './src/modules/pdf/css/certificate.css' });

    await page.setContent(html);

    const pdfConfig: PDFOptions = { format: 'A4', ...configOptions };

    const pdfBuffer = await page.pdf(pdfConfig);

    // Upload the PDF file to S3
    this.s3SignedUrlService.uploadPDF(path, pdfBuffer);
    await browser.close();

    return pdfBuffer;
  }

  async getFileFromS3AsBase64(path: string): Promise<string> {
    const fileString = await this.s3SignedUrlService.readFileFromS3(path);
    return fileString.Body?.toString('base64');
  }
}
