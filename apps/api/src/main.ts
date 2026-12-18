import { NestFactory } from '@nestjs/core';
import { loadRootEnv } from './config/env.js';

loadRootEnv(); // avant d'importer AppModule : les services lisent process.env à leur création

const { AppModule } = await import('./app.module.js');
const { configureApp } = await import('./app.setup.js');

const app = configureApp(await NestFactory.create(AppModule));
const port = Number(process.env.PORT ?? 3000);
await app.listen(port);
console.log(`⚽ API PronoLeague prête sur http://localhost:${port}/api`);
