import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { CacheService } from './cache.service';
import * as https from 'https';

@Module({
  imports: [ConfigModule.forRoot(), HttpModule.register({ httpsAgent: new https.Agent({ rejectUnauthorized: false }) })],
  controllers: [AppController],
  providers: [AppService, CacheService],
})
export class AppModule {}
