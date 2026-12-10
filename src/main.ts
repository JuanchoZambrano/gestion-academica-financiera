import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { ConfigService } from '@nestjs/config';
import { json, type RequestHandler } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
  });

  app.use(json());

  const webhookLogger: RequestHandler = (req, res, next) => {
    if (req.originalUrl.includes('/payments/mockpay/webhook')) {
      console.log('WEBHOOK RECIBIDO:', req.method, req.originalUrl);
      console.log('CONTENT-TYPE:', req.headers['content-type']);
      console.log('CONTENT-LENGTH:', req.headers['content-length']);
      console.log('WEBHOOK BODY:', JSON.stringify(req.body));
    }

    next();
  };

  app.use(webhookLogger);

  const configService = app.get(ConfigService);
  const port = configService.getOrThrow<number>('PORT');

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Sistema de Gestión Académica')
    .setDescription('API REST para la gestión académica, estudiantes y pagos.')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        in: 'header',
      },
      'access-token',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api/docs', app, document);

  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      filter: true,
      displayRequestDuration: true,
      docExpansion: 'none',
      operationsSorter: 'alpha',
      tagsSorter: 'alpha',
      tryItOutEnabled: true,
    },
  });

  await app.listen(port);
  console.log(`API corriendo en http://localhost:${port}`);
}

bootstrap();
