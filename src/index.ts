import dotenv from 'dotenv';
import cron from 'node-cron';
import { scrapeAllSources } from './scrapers';
import { generateSaaSIdeas } from './ai/claude';
import { sendResearchReport, sendErrorNotification } from './telegram/bot';
import { ResearchReport } from './types';
import logger from './utils/logger';
import { mkdir } from 'fs/promises';

// Load environment variables
dotenv.config();

// Create logs directory if it doesn't exist
mkdir('logs', { recursive: true }).catch(() => {});

async function runResearchCycle(): Promise<void> {
  const startTime = Date.now();
  logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  logger.info('🚀 Starting research cycle...');

  try {
    // Step 1: Scrape all sources
    logger.info('Step 1: Scraping data sources...');
    const scrapedData = await scrapeAllSources();

    if (scrapedData.length === 0) {
      throw new Error('No data scraped from any source');
    }

    // Step 2: Generate ideas with Claude
    logger.info('Step 2: Analyzing data and generating ideas...');
    const ideas = await generateSaaSIdeas(scrapedData);

    if (ideas.length === 0) {
      throw new Error('No ideas generated');
    }

    // Step 3: Send to Telegram
    logger.info('Step 3: Sending report to Telegram...');
    const report: ResearchReport = {
      ideas,
      sourcesAnalyzed: scrapedData.map(d => d.source),
      generatedAt: new Date(),
    };

    await sendResearchReport(report);

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    logger.info(`✅ Research cycle completed successfully in ${duration}s`);
    logger.info(`   Generated ${ideas.length} ideas from ${scrapedData.length} sources`);
  } catch (error: any) {
    logger.error(`❌ Research cycle failed: ${error.message}`);
    logger.error(error.stack);

    // Notify user of error
    await sendErrorNotification(error.message);
  } finally {
    logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  }
}

async function main() {
  logger.info('Research Analyst starting...');
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);

  // Validate environment variables
  if (!process.env.OPENAI_API_KEY) {
    logger.error('OPENAI_API_KEY not set in environment variables');
    process.exit(1);
  }

  if (!process.env.TELEGRAM_BOT_TOKEN) {
    logger.error('TELEGRAM_BOT_TOKEN not set in environment variables');
    process.exit(1);
  }

  if (!process.env.TELEGRAM_CHAT_ID) {
    logger.error('TELEGRAM_CHAT_ID not set in environment variables');
    process.exit(1);
  }

  logger.info('✓ Environment variables validated');

  // Run immediately on startup
  logger.info('Running initial research cycle...');
  await runResearchCycle();

  // Schedule to run every 4 hours (at :00 minutes)
  logger.info('Setting up cron schedule: every 4 hours');
  cron.schedule('0 */4 * * *', async () => {
    logger.info('Cron job triggered');
    await runResearchCycle();
  });

  logger.info('✓ Research Analyst is now running');
  logger.info('  Schedule: Every 4 hours');
  logger.info('  Press Ctrl+C to stop\n');
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  logger.info('\nReceived SIGINT, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  logger.info('\nReceived SIGTERM, shutting down gracefully...');
  process.exit(0);
});

// Start the application
main().catch((error) => {
  logger.error('Fatal error during startup:', error);
  process.exit(1);
});
