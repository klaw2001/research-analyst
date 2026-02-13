import { ScrapedData, ScraperResult } from '../types';
import { scrapeProductHunt } from './productHunt';
import { scrapeHackerNews } from './hackerNews';
import { scrapeReddit } from './reddit';
import { scrapeBlogs } from './blogs';
import { scrapeTwitter } from './twitter';
import { scrapeGitHub } from './github';
import { scrapeDevTo } from './devto';
import { scrapeIndieHackers } from './indieHackers';
import logger from '../utils/logger';

export async function scrapeAllSources(): Promise<ScrapedData[]> {
  logger.info('Starting to scrape all sources...');

  const results: ScrapedData[] = [];

  // Run all scrapers in parallel for efficiency
  const scraperPromises = [
    { name: 'Product Hunt', fn: scrapeProductHunt },
    { name: 'HackerNews', fn: scrapeHackerNews },
    { name: 'Reddit', fn: scrapeReddit },
    { name: 'Blogs', fn: scrapeBlogs },
    { name: 'GitHub Trending', fn: scrapeGitHub },
    { name: 'Dev.to', fn: scrapeDevTo },
    { name: 'Indie Hackers', fn: scrapeIndieHackers },
    { name: 'Twitter', fn: scrapeTwitter },
  ];

  const scraperResults = await Promise.allSettled(
    scraperPromises.map(async (scraper) => {
      const data = await scraper.fn();
      return { source: scraper.name, data };
    })
  );

  // Process results
  for (let i = 0; i < scraperResults.length; i++) {
    const result = scraperResults[i];
    const scraperName = scraperPromises[i].name;

    if (result.status === 'fulfilled') {
      results.push({
        source: result.value.source,
        items: result.value.data,
        timestamp: new Date(),
      });
      logger.info(`✓ ${scraperName}: ${result.value.data.length} items`);
    } else {
      logger.error(`✗ ${scraperName}: ${result.reason}`);
    }
  }

  const totalItems = results.reduce((sum, r) => sum + r.items.length, 0);
  logger.info(`Scraping complete: ${totalItems} total items from ${results.length} sources`);

  return results;
}
