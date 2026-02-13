import axios from 'axios';
import * as cheerio from 'cheerio';
import { ScrapedItem } from '../types';
import logger from '../utils/logger';

export async function scrapeGitHub(): Promise<ScrapedItem[]> {
  try {
    logger.info('Scraping GitHub Trending...');

    const items: ScrapedItem[] = [];

    // Scrape GitHub trending page
    const response = await axios.get('https://github.com/trending', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      },
    });

    const $ = cheerio.load(response.data);

    // Parse trending repositories
    $('article.Box-row').each((index, element) => {
      if (index >= 20) return; // Limit to top 20

      const title = $(element).find('h2 a').text().trim().replace(/\s+/g, ' ');
      const description = $(element).find('p').text().trim();
      const stars = $(element)
        .find('span.d-inline-block.float-sm-right')
        .first()
        .text()
        .trim();
      const language = $(element).find('[itemprop="programmingLanguage"]').text().trim();

      if (title) {
        items.push({
          title: `${title}${language ? ` (${language})` : ''}`,
          description: description || 'No description',
          url: `https://github.com${$(element).find('h2 a').attr('href')}`,
          category: 'github-trending',
          tags: language ? [language] : [],
          score: stars ? parseInt(stars.replace(/,/g, '')) : 0,
        });
      }
    });

    logger.info(`GitHub Trending: Found ${items.length} items`);
    return items;
  } catch (error: any) {
    logger.error(`Error scraping GitHub: ${error.message}`);
    return [];
  }
}
