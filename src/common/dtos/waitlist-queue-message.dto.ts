import { EmailType } from '../types/email-type';

export class WaitlistQueueMessageDto {
  constructor(
    body: any,
    slotId: string,
    groupId: string,
    duplicationId: string,
  ) {
    this.emailType = EmailType.WaitlistMail;
    this.body = body;
    this.slotId = slotId;
    this.groupId = groupId;
    this.duplicationId = duplicationId;
  }

  body: any;
  emailType: EmailType;
  slotId: string;
  groupId: string;
  duplicationId: string;
}
