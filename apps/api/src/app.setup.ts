import { INestApplication, ValidationPipe } from '@nestjs/common';
import { HttpErrorFilter } from './common/http-error.filter.js';

/**
 * Configuration commune à main.ts ET aux tests e2e.
 * (Le module de test ne passe pas par main.ts : sans cette fonction, les tests
 * n'auraient ni le préfixe /api ni la validation, et testeraient une autre API.)
 */
export function configureApp(app: INestApplication): INestApplication {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // supprime les champs non déclarés dans le DTO (ex. un userId envoyé par un tricheur)
      transform: true,
    }),
  );
  app.useGlobalFilters(new HttpErrorFilter());
  app.enableShutdownHooks();
  return app;
}
