import axios from 'axios';
import { ScrapedItem } from '../types';
import logger from '../utils/logger';
import { rateLimiter } from '../utils/rateLimiter';

const DEVTO_API = 'https://dev.to/api/articles';

interface DevToArticle {
  id: number;
  title: string;
  description: string;
  url: string;
  published_at: string;
  positive_reactions_count: number;
  comments_count: number;
  tags: string[];
  user: {
    username: string;
  };
}

export async function scrapeDevTo(): Promise<ScrapedItem[]> {
  try {
    logger.info('Scraping Dev.to...');

    await rateLimiter.limit('devto', { maxRequests: 30, windowMs: 60000 });

    const items: ScrapedItem[] = [];

    // Fetch top articles (sorted by popularity)
    const params = {
      per_page: 30,
      top: 7, // Top articles from last 7 days
    };

    const response = await axios.get(DEVTO_API, {
      params,
      headers: {
        'User-Agent': 'ResearchAnalyst/1.0',
      },
    });

    const articles: DevToArticle[] = response.data;

    // Filter for relevant tech/SaaS content
    const relevantTags = [
      'saas',
      'startup',
      'webdev',
      'programming',
      'javascript',
      'typescript',
      'react',
      'node',
      'python',
      'devtools',
      'productivity',
      'api',
      'cloud',
      'ai',
      'machinelearning',
    ];

    for (const article of articles) {
      // Check if article has relevant tags
      const articleTags = Array.isArray(article.tags) ? article.tags : [];
      const hasRelevantTag = articleTags.some((tag) =>
        relevantTags.includes(tag.toLowerCase())
      );

      if (hasRelevantTag || article.positive_reactions_count > 20) {
        items.push({
          title: article.title,
          description: article.description || '',
          url: article.url,
          score: article.positive_reactions_count,
          comments: article.comments_count,
          author: article.user.username,
          category: 'devto',
          tags: articleTags,
          createdAt: new Date(article.published_at),
        });
      }
    }

    logger.info(`Dev.to: Found ${items.length} items`);
    return items;
  } catch (error: any) {
    logger.error(`Error scraping Dev.to: ${error.message}`);
    return [];
  }
}
