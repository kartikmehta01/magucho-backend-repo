import { Injectable, Logger } from '@nestjs/common';
import { SqsService } from '@ssut/nestjs-sqs';
import { config } from 'src/config/queue/configuration';
import { MessageBodyAttributeMap } from 'aws-sdk/clients/sqs';
import { EmailType } from 'src/common/types/email-type';

@Injectable()
export class ProducerService {
  constructor(private readonly sqsService: SqsService) {}
  async sendMessage(
    body: any,
    emailType: EmailType,
    id: string,
    groupId: string,
    deduplicationId: string,
  ) {
    let messageAttributes: MessageBodyAttributeMap = {
      EmailType: { DataType: 'String', StringValue: emailType.toString() },
    };
    const sqsMessage = {
      body: body,
      id: id,
      groupId: groupId,
      deduplicationId: deduplicationId,
      messageAttributes: messageAttributes,
    } as any;

    return this.sqsService.send(config.AWS_QUEUE_NAME, sqsMessage);
  }
}
