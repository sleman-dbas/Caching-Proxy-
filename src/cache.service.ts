import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

interface CacheEntry {
  data: any;
  status: number;
  headers: Record<string, string>;
  timestamp: number;
}

@Injectable()
export class CacheService {
  private cacheFile = path.join(__dirname, '..', 'cache.json');
  private cache: Map<string, CacheEntry> = new Map();

  constructor() {
    this.loadCache();
  }

  private loadCache() {
    if (fs.existsSync(this.cacheFile)) {
      const data = fs.readFileSync(this.cacheFile, 'utf-8');
      const parsed = JSON.parse(data);
      for (const [key, entry] of Object.entries(parsed)) {
        this.cache.set(key, entry as CacheEntry);
      }
    }
  }

  private saveCache() {
    const data = Object.fromEntries(this.cache);
    fs.writeFileSync(this.cacheFile, JSON.stringify(data, null, 2));
  }

  get(key: string): CacheEntry | undefined {
    return this.cache.get(key);
  }

  set(key: string, entry: CacheEntry) {
    this.cache.set(key, entry);
    this.saveCache();
  }

  clear() {
    this.cache.clear();
    if (fs.existsSync(this.cacheFile)) {
      fs.unlinkSync(this.cacheFile);
    }
  }
}