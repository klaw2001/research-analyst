import dotenv from 'dotenv';
import { scrapeProductHunt } from './scrapers/productHunt';
import { scrapeHackerNews } from './scrapers/hackerNews';
import { scrapeReddit } from './scrapers/reddit';
import { scrapeBlogs } from './scrapers/blogs';
import { scrapeTwitter } from './scrapers/twitter';
import { scrapeGitHub } from './scrapers/github';
import { scrapeDevTo } from './scrapers/devto';
import { scrapeIndieHackers } from './scrapers/indieHackers';

dotenv.config();

async function testScrapers() {
  console.log('🧪 Testing individual scrapers...\n');

  const scrapers = [
    { name: 'Product Hunt', fn: scrapeProductHunt },
    { name: 'HackerNews', fn: scrapeHackerNews },
    { name: 'Reddit', fn: scrapeReddit },
    { name: 'Blogs (RSS)', fn: scrapeBlogs },
    { name: 'GitHub Trending', fn: scrapeGitHub },
    { name: 'Dev.to', fn: scrapeDevTo },
    { name: 'Indie Hackers', fn: scrapeIndieHackers },
    { name: 'Twitter/X', fn: scrapeTwitter },
  ];

  for (const scraper of scrapers) {
    console.log(`\n📥 Testing ${scraper.name}...`);
    try {
      const startTime = Date.now();
      const items = await scraper.fn();
      const duration = ((Date.now() - startTime) / 1000).toFixed(2);

      console.log(`✓ ${scraper.name}: ${items.length} items in ${duration}s`);

      if (items.length > 0) {
        console.log(`  Sample: "${items[0].title.slice(0, 60)}..."`);
      }
    } catch (error: any) {
      console.error(`✗ ${scraper.name}: ${error.message}`);
    }
  }

  console.log('\n✅ Scraper tests complete!\n');
}

testScrapers();
