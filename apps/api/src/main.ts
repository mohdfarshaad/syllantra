import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const config = new DocumentBuilder()
    .setTitle('Cohort360 AMS Platform API')
    .setDescription('Backend API for Cohort360 AMS Platform')
    .setVersion('1.0')
    .addTag('Academic Management System (AMS)')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();

  const document = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  app.enableCors({ origin: process.env.CORS_ORGIN, credentials: true });
  app.use(cookieParser());

  const port = process.env.PORT ?? 5000;
  await app.listen(port);

  console.log(`🚀 Cohort360 Backend running on http://localhost:${port}`);
  console.log(`📊 Api swagger docs running on http://localhost:${port}/api`);
}

bootstrap().catch((error) => {
  console.log('Error during boostrap', error);
  process.exit(1);
});
