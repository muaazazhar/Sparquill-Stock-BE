import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './Modules/app.module';
import { AllExceptionsFilter } from './filters/http-exception.filter';
import { LoggingInterceptor } from './interceptors/logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const isProd = configService.get<string>('NODE_ENV') === 'production';
  const appName = configService.get<string>('APP_NAME') || 'Sparquill Stock';
  const frontendUrl = configService.get<string>('FRONTEND_URL');
  const corsOrigins = configService.get<string>('CORS_ORIGINS');
  const allowedOrigins = [
    frontendUrl,
    ...(corsOrigins
      ? corsOrigins.split(',').map((origin) => origin.trim())
      : []),
  ].filter(Boolean);

  // Required behind Railway / reverse proxies
  const httpAdapter = app.getHttpAdapter();
  if (httpAdapter?.getInstance) {
    const instance = httpAdapter.getInstance();
    if (instance?.set) {
      instance.set('trust proxy', 1);
    }
  }

  app.enableCors({
    origin: allowedOrigins.length
      ? allowedOrigins
      : isProd
      ? false
      : true,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new LoggingInterceptor());

  if (!isProd || process.env.ENABLE_SWAGGER === 'true') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle(`${appName} API`)
      .setDescription(
        `${appName} inventory operations platform API. Manage organizations, inventory, vendors, requests, and complaints.`,
      )
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
  }

  const port =
    configService.get<number>('PORT') ||
    configService.get<number>('SERVER_PORT') ||
    3000;
  await app.listen(port, '0.0.0.0');
  // eslint-disable-next-line no-console
  console.log(`${appName} API running on port ${port}`);
  if (!isProd || process.env.ENABLE_SWAGGER === 'true') {
    // eslint-disable-next-line no-console
    console.log(`Swagger docs: /api/docs`);
  }
}
bootstrap();
