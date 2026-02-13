import logger from './logger';

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

class RateLimiter {
  private requests: Map<string, number[]> = new Map();

  async limit(key: string, config: RateLimitConfig): Promise<void> {
    const now = Date.now();
    const windowStart = now - config.windowMs;

    // Get existing requests for this key
    let timestamps = this.requests.get(key) || [];

    // Remove old requests outside the window
    timestamps = timestamps.filter(ts => ts > windowStart);

    // Check if we've hit the limit
    if (timestamps.length >= config.maxRequests) {
      const oldestRequest = timestamps[0];
      const waitTime = oldestRequest + config.windowMs - now;

      logger.warn(`Rate limit hit for ${key}. Waiting ${waitTime}ms`);
      await this.sleep(waitTime);

      // Retry after waiting
      return this.limit(key, config);
    }

    // Add current request
    timestamps.push(now);
    this.requests.set(key, timestamps);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  clear(key: string): void {
    this.requests.delete(key);
  }

  clearAll(): void {
    this.requests.clear();
  }
}

export const rateLimiter = new RateLimiter();
