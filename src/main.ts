import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { UsersModule } from './users/users.module';
import { LocalAuthModule } from './local-auth/local-auth.module';
import { PortfoliosModule } from './portfolios/portfolios.module';
import { MediaModule } from './media/media.module';
import { CommentsModule } from './comments/comments.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('API for Lanars')
    .setDescription('API documentation for the Lanars test application')
    .setVersion('1.2')
    .addCookieAuth('Authentication') // документирует cookie auth в swagger
    // .addCookieAuth('Refresh') // можно добавить оба
    .build();
  const document = SwaggerModule.createDocument(app, config, {
    include: [
      UsersModule,
      LocalAuthModule,
      PortfoliosModule,
      MediaModule,
      CommentsModule,
    ],
  });
  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      withCredentials: true, // позволяет Swagger отправлять браузерные cookies (требует same-origin или CORS+credentials)
      persistAuthorization: true,
    },
  });

  app.useGlobalPipes(new ValidationPipe());
  app.enableCors({ origin: 'http://localhost:3000', credentials: true });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
