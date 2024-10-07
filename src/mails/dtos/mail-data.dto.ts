export class MailData {
  to: string | string[];
  from?: string;
  subject: string;
  html?: string;
  text: string;
  cc?: string | string[];
  bcc?: string | string[];
  attachments?: AttachmentData[];
}

export interface AttachmentData {
  content: string;
  filename: string;
  type?: string;
  disposition?: string;
  contentId?: string;
}
