import dotenv from 'dotenv';
import { scrapeAllSources } from './scrapers';
import { generateSaaSIdeas } from './ai/claude';
import { sendResearchReport } from './telegram/bot';
import { ResearchReport } from './types';
import logger from './utils/logger';
import { mkdir } from 'fs/promises';

// Load environment variables
dotenv.config();

// Create logs directory
mkdir('logs', { recursive: true }).catch(() => {});

async function testOnce() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🧪 Running single test cycle...\n');

  try {
    // Validate environment
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY not set');
    }
    if (!process.env.TELEGRAM_BOT_TOKEN) {
      throw new Error('TELEGRAM_BOT_TOKEN not set');
    }
    if (!process.env.TELEGRAM_CHAT_ID) {
      throw new Error('TELEGRAM_CHAT_ID not set');
    }

    console.log('✓ Environment variables validated\n');

    // Step 1: Scrape
    console.log('📥 Step 1: Scraping data sources...');
    const scrapedData = await scrapeAllSources();
    console.log(`✓ Scraped ${scrapedData.length} sources\n`);

    // Step 2: Generate ideas
    console.log('🤖 Step 2: Generating ideas with OpenAI GPT-4o...');
    const ideas = await generateSaaSIdeas(scrapedData);
    console.log(`✓ Generated ${ideas.length} ideas\n`);

    // Display ideas
    console.log('💡 Generated Ideas:');
    ideas.forEach((idea, idx) => {
      console.log(`\n${idx + 1}. ${idea.title}`);
      console.log(`   Problem: ${idea.problem.slice(0, 100)}...`);
    });
    console.log();

    // Step 3: Send to Telegram
    console.log('📤 Step 3: Sending to Telegram...');
    const report: ResearchReport = {
      ideas,
      sourcesAnalyzed: scrapedData.map(d => d.source),
      generatedAt: new Date(),
    };
    await sendResearchReport(report);
    console.log('✓ Sent to Telegram\n');

    console.log('✅ Test completed successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    process.exit(0);
  } catch (error: any) {
    console.error('\n❌ Test failed:', error.message);
    console.error(error.stack);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    process.exit(1);
  }
}

testOnce();
