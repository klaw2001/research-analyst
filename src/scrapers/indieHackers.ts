import axios from 'axios';
import * as cheerio from 'cheerio';
import { ScrapedItem } from '../types';
import logger from '../utils/logger';

export async function scrapeIndieHackers(): Promise<ScrapedItem[]> {
  try {
    logger.info('Scraping Indie Hackers...');

    const items: ScrapedItem[] = [];

    // Scrape Indie Hackers posts (public feed)
    const response = await axios.get('https://www.indiehackers.com/', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      },
    });

    const $ = cheerio.load(response.data);

    // Parse posts from the homepage
    $('.feed-item, .post-card, article').each((index, element) => {
      if (index >= 15) return; // Limit to top 15

      const $el = $(element);

      // Try different selectors for title
      let title = $el.find('h2, h3, .post-title, .feed-item__title').first().text().trim();

      // Try different selectors for description/content
      let description = $el.find('p, .post-content, .feed-item__body').first().text().trim();

      // Try to get the link
      let url = $el.find('a').first().attr('href');
      if (url && !url.startsWith('http')) {
        url = `https://www.indiehackers.com${url}`;
      }

      // Try to get votes/upvotes
      const votesText = $el.find('.votes, .upvote-count').text().trim();
      const score = votesText ? parseInt(votesText.replace(/\D/g, '')) || 0 : 0;

      if (title && title.length > 5) {
        items.push({
          title: title.slice(0, 200),
          description: description ? description.slice(0, 500) : '',
          url: url || 'https://www.indiehackers.com',
          score,
          category: 'indie-hackers',
        });
      }
    });

    // If main scraping didn't work well, try RSS feed as fallback
    if (items.length < 5) {
      try {
        const rssResponse = await axios.get('https://www.indiehackers.com/feed', {
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; ResearchBot/1.0)',
          },
        });

        const $rss = cheerio.load(rssResponse.data, { xmlMode: true });

        $rss('item').each((index, element) => {
          if (index >= 15) return;

          const $item = $rss(element);
          const title = $item.find('title').text().trim();
          const description = $item.find('description').text().trim();
          const link = $item.find('link').text().trim();

          if (title) {
            items.push({
              title,
              description: description.slice(0, 500),
              url: link,
              category: 'indie-hackers',
            });
          }
        });
      } catch (rssError) {
        logger.warn('Indie Hackers RSS fallback failed');
      }
    }

    logger.info(`Indie Hackers: Found ${items.length} items`);
    return items;
  } catch (error: any) {
    logger.error(`Error scraping Indie Hackers: ${error.message}`);
    return [];
  }
}
