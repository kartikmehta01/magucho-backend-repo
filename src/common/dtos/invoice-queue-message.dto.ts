import { EmailType } from '../types/email-type';

export class InvoiceQueueMessageDto {
  constructor(
    body: any,
    invoiceId: string,
    groupId: string,
    duplicationId: string,
  ) {
    this.emailType = EmailType.InvoiceMail;
    this.body = body;
    this.invoiceId = invoiceId;
    this.groupId = groupId;
    this.duplicationId = duplicationId;
  }

  body: any;
  emailType: EmailType;
  invoiceId: string;
  groupId: string;
  duplicationId: string;
}
