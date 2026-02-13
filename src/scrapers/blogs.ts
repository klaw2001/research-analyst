import Parser from 'rss-parser';
import { ScrapedItem } from '../types';
import logger from '../utils/logger';

const RSS_FEEDS = [
  'https://techcrunch.com/feed/',
  'https://feeds.venturebeat.com/VentureBeat',
  'https://www.theverge.com/rss/index.xml',
  'https://stratechery.com/feed/',
];

const parser = new Parser();

export async function scrapeBlogs(): Promise<ScrapedItem[]> {
  try {
    logger.info('Scraping industry blogs via RSS...');

    const items: ScrapedItem[] = [];

    for (const feedUrl of RSS_FEEDS) {
      try {
        const feed = await parser.parseURL(feedUrl);

        for (const item of feed.items.slice(0, 10)) {
          // Filter for SaaS, startup, and tech-related content
          const title = item.title?.toLowerCase() || '';
          const content = item.contentSnippet?.toLowerCase() || '';

          const isRelevant =
            title.includes('saas') ||
            title.includes('startup') ||
            title.includes('software') ||
            title.includes('ai') ||
            title.includes('cloud') ||
            content.includes('saas') ||
            content.includes('startup');

          if (isRelevant) {
            items.push({
              title: item.title || '',
              description: item.contentSnippet?.slice(0, 500) || '',
              url: item.link,
              category: 'industry-blog',
              createdAt: item.pubDate ? new Date(item.pubDate) : undefined,
            });
          }
        }
      } catch (err: any) {
        logger.warn(`Failed to fetch feed ${feedUrl}: ${err.message}`);
      }
    }

    logger.info(`Blogs: Found ${items.length} items`);
    return items;
  } catch (error: any) {
    logger.error(`Error scraping blogs: ${error.message}`);
    return [];
  }
}
