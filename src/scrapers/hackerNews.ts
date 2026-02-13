import axios from 'axios';
import { ScrapedItem } from '../types';
import logger from '../utils/logger';
import { rateLimiter } from '../utils/rateLimiter';

const HN_API_BASE = 'https://hacker-news.firebaseio.com/v0';

interface HNItem {
  id: number;
  title?: string;
  text?: string;
  url?: string;
  score?: number;
  descendants?: number;
  time?: number;
  by?: string;
  type?: string;
}

export async function scrapeHackerNews(): Promise<ScrapedItem[]> {
  try {
    logger.info('Scraping HackerNews...');

    // Get top stories
    const topStoriesRes = await axios.get(`${HN_API_BASE}/topstories.json`);
    const topStoryIds: number[] = topStoriesRes.data.slice(0, 30); // Get top 30

    // Also get "Ask HN" stories which often contain pain points
    const askStoriesRes = await axios.get(`${HN_API_BASE}/askstories.json`);
    const askStoryIds: number[] = askStoriesRes.data.slice(0, 20); // Get top 20

    const allIds = [...topStoryIds, ...askStoryIds];
    const items: ScrapedItem[] = [];

    // Fetch details for each story (with rate limiting)
    for (const id of allIds.slice(0, 30)) { // Limit to 30 total
      await rateLimiter.limit('hackernews', { maxRequests: 10, windowMs: 1000 });

      try {
        const itemRes = await axios.get(`${HN_API_BASE}/item/${id}.json`);
        const item: HNItem = itemRes.data;

        if (item && item.title) {
          items.push({
            title: item.title,
            description: item.text || '',
            url: item.url,
            score: item.score,
            comments: item.descendants,
            author: item.by,
            createdAt: item.time ? new Date(item.time * 1000) : undefined,
          });
        }
      } catch (err: any) {
        logger.warn(`Failed to fetch HN item ${id}: ${err.message}`);
      }
    }

    logger.info(`HackerNews: Found ${items.length} items`);
    return items;
  } catch (error: any) {
    logger.error(`Error scraping HackerNews: ${error.message}`);
    return [];
  }
}
