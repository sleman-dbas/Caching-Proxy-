import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';

const program = new Command();

program
  .name('caching-proxy')
  .description('A caching proxy server CLI')
  .version('1.0.0');

program
  .option('--port <number>', 'port to run the server on')
  .option('--origin <url>', 'origin URL to proxy requests to')
  .option('--clear-cache', 'clear the cache');

program.parse();

const options = program.opts();

if (options.clearCache) {
  const cacheFile = path.join(__dirname, '..', 'cache.json');
  if (fs.existsSync(cacheFile)) {
    fs.unlinkSync(cacheFile);
    console.log('Cache cleared.');
  } else {
    console.log('No cache file found.');
  }
  process.exit(0);
}

if (!options.port || !options.origin) {
  console.error('Error: --port and --origin are required.');
  process.exit(1);
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  process.env.PROXY_ORIGIN = options.origin;
  await app.listen(options.port);
  console.log(`Caching proxy server running on port ${options.port}, proxying to ${options.origin}`);
}
bootstrap();
