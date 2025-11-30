import { config } from '@dotenvx/dotenvx';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { getLogLevels } from './loglevels';

config({ path: ['.env.local', '.env'], quiet: true });

async function bootstrap() {
  const logLevels = getLogLevels(process.env.LOG_LEVEL);

  const app = await NestFactory.create(AppModule, {
    logger: logLevels,
  });

  // Enable CORS for the web app
  app.enableCors({
    origin: process.env.WEB_URL,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  );

  const port = process.env.PORT;
  const host = process.env.HOST;

  await app.listen(port);

  const logger = new Logger('Bootstrap');
  logger.log(`API listening on port http://${host}:${port}`);
}
bootstrap();
