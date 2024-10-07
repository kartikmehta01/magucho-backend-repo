import { INestApplication } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
// import * as basicAuth from 'express-basic-auth';

export const configSwagger = (app: INestApplication) => {
  // app.use(['/api/api-docs'], basicAuth({
  //     challenge: true,
  //     users: {
  //         [process.env.SWAGGER_AUTH_USER]: process.env.SWAGGER_AUTH_PASSWORD,
  //     },
  // }));

  const config = new DocumentBuilder()
    .setTitle('API Docs')
    .setDescription('APIs For Application')
    .setVersion('1.0')
    .addBearerAuth({ in: 'header', type: 'http' })
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('/api/api-docs', app, document);
};
