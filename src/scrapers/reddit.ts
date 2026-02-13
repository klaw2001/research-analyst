import axios from 'axios';
import { ScrapedItem } from '../types';
import logger from '../utils/logger';
import { rateLimiter } from '../utils/rateLimiter';

const SUBREDDITS = ['SaaS', 'Entrepreneur', 'startups', 'webdev', 'indiehackers'];
const PAIN_POINT_KEYWORDS = ['need', 'wish', 'problem', 'frustrated', 'looking for', 'is there', 'anyone built'];

interface RedditPost {
  data: {
    title: string;
    selftext: string;
    url: string;
    score: number;
    num_comments: number;
    author: string;
    created_utc: number;
    subreddit: string;
  };
}

export async function scrapeReddit(): Promise<ScrapedItem[]> {
  try {
    logger.info('Scraping Reddit...');

    const items: ScrapedItem[] = [];

    for (const subreddit of SUBREDDITS) {
      await rateLimiter.limit('reddit', { maxRequests: 30, windowMs: 60000 });

      try {
        // Use Reddit's JSON API (no auth required for public posts)
        const response = await axios.get(
          `https://www.reddit.com/r/${subreddit}/hot.json?limit=25`,
          {
            headers: {
              'User-Agent': 'Mozilla/5.0 (compatible; ResearchBot/1.0)'
            }
          }
        );

        const posts: RedditPost[] = response.data.data.children;

        for (const post of posts) {
          const title = post.data.title.toLowerCase();
          const text = post.data.selftext.toLowerCase();
          const combinedText = `${title} ${text}`;

          // Filter for posts that might contain pain points or needs
          const hasPainPoint = PAIN_POINT_KEYWORDS.some(keyword =>
            combinedText.includes(keyword)
          );

          if (hasPainPoint || post.data.score > 50) {
            items.push({
              title: post.data.title,
              description: post.data.selftext.slice(0, 500), // Limit description length
              url: `https://www.reddit.com${post.data.url}`,
              score: post.data.score,
              comments: post.data.num_comments,
              author: post.data.author,
              category: `reddit-${post.data.subreddit}`,
              createdAt: new Date(post.data.created_utc * 1000),
            });
          }
        }
      } catch (err: any) {
        logger.warn(`Failed to fetch r/${subreddit}: ${err.message}`);
      }
    }

    logger.info(`Reddit: Found ${items.length} items`);
    return items;
  } catch (error: any) {
    logger.error(`Error scraping Reddit: ${error.message}`);
    return [];
  }
}
