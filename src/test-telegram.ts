import dotenv from 'dotenv';
import { sendResearchReport } from './telegram/bot';
import { ResearchReport, SaaSIdea } from './types';

dotenv.config();

async function testTelegram() {
  console.log('🧪 Testing Telegram bot integration...\n');

  if (!process.env.TELEGRAM_BOT_TOKEN) {
    console.error('❌ TELEGRAM_BOT_TOKEN not set in .env');
    process.exit(1);
  }

  if (!process.env.TELEGRAM_CHAT_ID) {
    console.error('❌ TELEGRAM_CHAT_ID not set in .env');
    process.exit(1);
  }

  console.log('✓ Bot token found');
  console.log('✓ Chat ID found\n');

  // Create mock report
  const mockIdeas: SaaSIdea[] = [
    {
      title: 'Test Idea: AI-Powered Code Review Assistant',
      problem: 'Developers spend 30% of their time reviewing code manually, missing subtle bugs and security issues.',
      solution: 'An AI assistant that automatically reviews pull requests, identifies potential issues, and suggests improvements based on best practices.',
      target: 'Software development teams at startups and mid-sized companies',
      technicalApproach: 'Build using Claude API for code analysis, integrate with GitHub/GitLab webhooks, create a dashboard for review insights',
      timing: 'AI coding tools are trending, and remote teams need better async code review workflows',
    },
  ];

  const mockReport: ResearchReport = {
    ideas: mockIdeas,
    sourcesAnalyzed: ['Product Hunt', 'HackerNews', 'Reddit', 'Blogs'],
    generatedAt: new Date(),
  };

  try {
    console.log('📤 Sending test message to Telegram...');
    await sendResearchReport(mockReport);

    console.log('\n✅ Telegram test successful!');
    console.log('   Check your Telegram app for the test message.\n');
  } catch (error: any) {
    console.error('\n❌ Telegram test failed:', error.message);
    console.error('   Make sure your bot token and chat ID are correct.');
    process.exit(1);
  }
}

testTelegram();
