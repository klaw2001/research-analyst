import dotenv from 'dotenv';
import { generateSaaSIdeas } from './ai/claude';
import { ScrapedData } from './types';

dotenv.config();

async function testOpenAI() {
  console.log('🧪 Testing OpenAI GPT-4o integration...\n');

  if (!process.env.OPENAI_API_KEY) {
    console.error('❌ OPENAI_API_KEY not set in .env');
    process.exit(1);
  }

  console.log('✓ API key found\n');

  // Create mock data for testing
  const mockData: ScrapedData[] = [
    {
      source: 'HackerNews',
      timestamp: new Date(),
      items: [
        {
          title: 'Ask HN: What tools do you wish existed for debugging microservices?',
          description: 'I spend hours trying to trace issues across multiple services. Current tools are too complex.',
          score: 145,
          comments: 87,
        },
        {
          title: 'Struggling with API documentation - current solutions are outdated',
          description: 'Looking for a modern way to keep API docs in sync with code changes',
          score: 98,
          comments: 54,
        },
      ],
    },
    {
      source: 'Reddit',
      timestamp: new Date(),
      items: [
        {
          title: 'Is there a tool to automatically convert Figma designs to React components?',
          description: 'Our designers use Figma but developers manually recreate everything. Major bottleneck.',
          score: 234,
          comments: 45,
        },
      ],
    },
  ];

  try {
    console.log('🤖 Calling OpenAI GPT-4o API...');
    const ideas = await generateSaaSIdeas(mockData);

    console.log(`\n✓ Generated ${ideas.length} ideas:\n`);

    ideas.forEach((idea, idx) => {
      console.log(`${idx + 1}. ${idea.title}`);
      console.log(`   Problem: ${idea.problem}`);
      console.log(`   Target: ${idea.target}`);
      console.log('');
    });

    console.log('✅ OpenAI API test successful!\n');
  } catch (error: any) {
    console.error('❌ OpenAI API test failed:', error.message);
    process.exit(1);
  }
}

testOpenAI();
