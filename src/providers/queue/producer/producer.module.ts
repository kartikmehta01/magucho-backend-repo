import { Module } from '@nestjs/common';
import { SqsModule } from '@ssut/nestjs-sqs';
import { ProducerService } from './producer.service';
import * as AWS from 'aws-sdk';
import { config } from 'src/config/queue/configuration';

AWS.config.update({
  region: config.AWS_REGION, // aws region
  accessKeyId: config.ACCESS_KEY_ID, // aws access key id
  secretAccessKey: config.SECRET_ACCESS_KEY, // aws secret access key
});

@Module({
  imports: [
    // SqsModule.registerAsync({
    //     imports: [QueueConfigModule],
    //     inject: [QueueConfigService],
    //     useFactory: (queueConfigService: QueueConfigService) => {
    //         return {
    //             consumers: [],
    //             producers: [
    //                 {
    //                     name: queueConfigService.queueName, // name of the queue
    //                     queueUrl: queueConfigService.queueUrl,// url of the queue
    //                     region: queueConfigService.region,
    //                 }
    //             ]
    //         }
    //     },
    // }),
    SqsModule.register({
      consumers: [],
      producers: [
        {
          name: config.AWS_QUEUE_NAME, // name of the queue
          queueUrl: config.AWS_QUEUE_URL, // the url of the queue
          region: config.AWS_REGION,
        },
      ],
    }),
  ],
  controllers: [],
  providers: [ProducerService],
  exports: [ProducerService],
})
export class ProducerModule {}
