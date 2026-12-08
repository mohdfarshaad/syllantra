import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { BRAND } from './shared/config/brand';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const config = new DocumentBuilder()
    .setTitle(`${BRAND.name} Platform API`)
    .setDescription(BRAND.description)
    .setVersion(BRAND.version)
    .addTag('Education Management Operating System')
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

  const configuredOrigins = process.env.CORS_ORIGIN ?? 'http://localhost:3000';

  app.enableCors({
    origin: configuredOrigins
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    credentials: true,
  });

  app.use(cookieParser());

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: false,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const port = process.env.PORT ?? 8000;
  await app.listen(port);

  console.log(`🚀 ${BRAND.name} Backend running on http://localhost:${port}`);
  console.log(`📊 Api swagger docs running on http://localhost:${port}/api`);
}

bootstrap().catch((error) => {
  console.log('Error during boostrap', error);
  process.exit(1);
});
