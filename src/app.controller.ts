import { Controller, All, Req, Res, Inject } from '@nestjs/common';
import type { Request, Response } from 'express';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { CacheService } from './cache.service';
import { firstValueFrom } from 'rxjs';
import type { AxiosResponse } from 'axios';

@Controller()
export class AppController {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly cacheService: CacheService,
  ) {}

  @All('*')
  async proxy(@Req() req: Request, @Res() res: Response) {
    const origin = this.configService.get<string>('PROXY_ORIGIN');
    const targetUrl = `${origin}${req.originalUrl}`;
    const cacheKey = `${req.method}:${targetUrl}`;

    console.log(`Proxying request to: ${targetUrl}`);

    const cached = this.cacheService.get(cacheKey);
    if (cached) {
      res.set(cached.headers);
      res.set('X-Cache', 'HIT');
      res.status(cached.status).send(cached.data);
      return;
    }

    try {
      const response: AxiosResponse = await firstValueFrom(
        this.httpService.request({
          method: req.method as any,
          url: targetUrl,
          headers: { 'User-Agent': 'Caching-Proxy/1.0', ...req.headers },
          data: req.body,
        }),
      );

      const entry = {
        data: response.data,
        status: response.status,
        headers: response.headers as Record<string, string>,
        timestamp: Date.now(),
      };

      this.cacheService.set(cacheKey, entry);

      res.set(response.headers);
      res.set('X-Cache', 'MISS');
      res.status(response.status).send(response.data);
    } catch (error: any) {
      console.error(`Error proxying to ${targetUrl}:`, error.message);
      if (error.response) {
        res.set(error.response.headers);
        res.set('X-Cache', 'MISS');
        res.status(error.response.status).send(error.response.data);
      } else {
        res.status(500).send('Proxy error');
      }
    }
  }
}
