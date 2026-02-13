// ============================================
// CLAUDE CONFIGURATION (COMMENTED OUT)
// ============================================
// import Anthropic from '@anthropic-ai/sdk';
//
// const claudeClient = new Anthropic({
//   apiKey: process.env.ANTHROPIC_API_KEY,
// });
//
// ... Claude implementation ...
// ============================================

// ============================================
// OPENAI CONFIGURATION (ACTIVE)
// ============================================
import dotenv from 'dotenv';
import OpenAI from 'openai';
import { ScrapedData, SaaSIdea } from '../types';
import logger from '../utils/logger';

// Load environment variables first
dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `You are an expert SaaS research analyst with deep knowledge of software development, market trends, and business opportunities.

Your task is to analyze scraped data from various sources (Product Hunt, HackerNews, Reddit, blogs, Twitter) and generate 2-3 actionable SaaS ideas.

Each idea must:
1. Solve a real problem identified in the provided data
2. Be buildable by a software developer (technical solution)
3. Have a clear technical implementation path
4. Target an underserved or emerging niche
5. Be timely (explain why now is the right time)

Focus on software development problems - tools, platforms, automation, APIs, developer tools, productivity software, etc.

Return your response as a JSON object with an "ideas" array with this exact structure:
{
  "ideas": [
    {
      "title": "Concise idea name (5-10 words)",
      "problem": "Clear problem statement from the data",
      "solution": "Proposed SaaS solution",
      "target": "Target audience/market",
      "technicalApproach": "High-level technical approach",
      "timing": "Why now? Market timing explanation"
    }
  ]
}

IMPORTANT: Return ONLY valid JSON, no markdown formatting, no additional text.`;

export async function generateSaaSIdeas(scrapedData: ScrapedData[]): Promise<SaaSIdea[]> {
  try {
    logger.info('Generating SaaS ideas with OpenAI GPT-4o...');

    // Prepare data summary
    const dataSummary = scrapedData
      .map((source) => {
        const items = source.items
          .slice(0, 20) // Limit items per source to manage token count
          .map((item, idx) => {
            let itemText = `${idx + 1}. ${item.title}`;
            if (item.description) {
              itemText += `\n   Description: ${item.description.slice(0, 200)}`;
            }
            if (item.score) {
              itemText += `\n   Score: ${item.score}`;
            }
            if (item.comments) {
              itemText += ` | Comments: ${item.comments}`;
            }
            return itemText;
          })
          .join('\n\n');

        return `## ${source.source}\n${items}`;
      })
      .join('\n\n---\n\n');

    const userPrompt = `Here is the latest data from various sources:\n\n${dataSummary}\n\nBased on this data, generate 2-3 innovative SaaS ideas that can be built by software developers. Return ONLY the JSON object with the "ideas" array, no other text.`;

    logger.info(`Sending request to OpenAI API (input: ${dataSummary.length} chars)...`);

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: SYSTEM_PROMPT,
        },
        {
          role: 'user',
          content: userPrompt,
        },
      ],
      temperature: 0.8,
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    });

    const responseText = completion.choices[0]?.message?.content || '';

    logger.info(`OpenAI API response received (${responseText.length} chars)`);

    // Parse JSON response
    let ideas: SaaSIdea[] = [];

    try {
      // Parse the JSON response
      const parsed = JSON.parse(responseText);

      // With json_object mode, we expect { "ideas": [...] }
      if (parsed.ideas && Array.isArray(parsed.ideas)) {
        ideas = parsed.ideas;
      } else if (Array.isArray(parsed)) {
        // Fallback: sometimes it might return an array directly
        ideas = parsed;
      } else {
        logger.error(`Unexpected response structure: ${JSON.stringify(parsed).slice(0, 200)}`);
        throw new Error('Response is not in expected format');
      }
    } catch (parseError: any) {
      logger.error(`Failed to parse OpenAI response: ${parseError.message}`);
      logger.error(`Response text (first 500 chars): ${responseText.slice(0, 500)}`);
      throw new Error(`Failed to parse OpenAI response: ${parseError.message}`);
    }

    logger.info(`Successfully generated ${ideas.length} SaaS ideas`);

    return ideas;
  } catch (error: any) {
    logger.error(`Error generating ideas with OpenAI: ${error.message}`);
    throw error;
  }
}

// ============================================
// CLAUDE IMPLEMENTATION (KEPT FOR REFERENCE)
// ============================================
/*
import Anthropic from '@anthropic-ai/sdk';

const claudeClient = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function generateSaaSIdeasWithClaude(scrapedData: ScrapedData[]): Promise<SaaSIdea[]> {
  try {
    logger.info('Generating SaaS ideas with Claude API...');

    const dataSummary = scrapedData
      .map((source) => {
        const items = source.items
          .slice(0, 20)
          .map((item, idx) => {
            let itemText = `${idx + 1}. ${item.title}`;
            if (item.description) {
              itemText += `\n   Description: ${item.description.slice(0, 200)}`;
            }
            if (item.score) {
              itemText += `\n   Score: ${item.score}`;
            }
            if (item.comments) {
              itemText += ` | Comments: ${item.comments}`;
            }
            return itemText;
          })
          .join('\n\n');

        return `## ${source.source}\n${items}`;
      })
      .join('\n\n---\n\n');

    const userPrompt = `Here is the latest data from various sources:\n\n${dataSummary}\n\nBased on this data, generate 2-3 innovative SaaS ideas that can be built by software developers. Return ONLY the JSON object with the "ideas" array, no other text.`;

    logger.info(`Sending request to Claude API (input: ${dataSummary.length} chars)...`);

    const message = await claudeClient.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2000,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: userPrompt,
        },
      ],
    });

    const responseText = message.content[0].type === 'text'
      ? message.content[0].text
      : '';

    logger.info(`Claude API response received (${responseText.length} chars)`);

    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('Failed to extract JSON from Claude response');
    }

    const ideas: SaaSIdea[] = JSON.parse(jsonMatch[0]);

    logger.info(`Successfully generated ${ideas.length} SaaS ideas`);

    return ideas;
  } catch (error: any) {
    logger.error(`Error generating ideas with Claude: ${error.message}`);
    throw error;
  }
}
*/
