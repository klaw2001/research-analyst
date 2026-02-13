import dotenv from 'dotenv';
import TelegramBot from 'node-telegram-bot-api';
import { ResearchReport, SaaSIdea } from '../types';
import logger from '../utils/logger';

// Load environment variables first
dotenv.config();

const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN || '', {
  polling: false, // We're not listening for messages, just sending
});

const CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';

export async function sendResearchReport(report: ResearchReport): Promise<void> {
  try {
    logger.info('Sending research report to Telegram...');

    if (!CHAT_ID) {
      throw new Error('TELEGRAM_CHAT_ID not configured');
    }

    const message = formatReport(report);

    // Send with retry logic
    let attempts = 0;
    const maxAttempts = 3;

    while (attempts < maxAttempts) {
      try {
        await bot.sendMessage(CHAT_ID, message, {
          parse_mode: 'Markdown',
          disable_web_page_preview: true,
        });

        logger.info('✓ Research report sent successfully');
        return;
      } catch (error: any) {
        attempts++;
        logger.warn(`Telegram send attempt ${attempts}/${maxAttempts} failed: ${error.message}`);

        if (attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2s before retry
        }
      }
    }

    throw new Error('Failed to send message after 3 attempts');
  } catch (error: any) {
    logger.error(`Error sending to Telegram: ${error.message}`);
    throw error;
  }
}

export async function sendErrorNotification(errorMessage: string): Promise<void> {
  try {
    if (!CHAT_ID) return;

    await bot.sendMessage(
      CHAT_ID,
      `⚠️ *Research Analyst Error*\n\n\`\`\`\n${errorMessage}\n\`\`\``,
      { parse_mode: 'Markdown' }
    );
  } catch (error: any) {
    logger.error(`Failed to send error notification: ${error.message}`);
  }
}

function formatReport(report: ResearchReport): string {
  const date = report.generatedAt.toLocaleString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  let message = `🚀 *SaaS Ideas Research Report*\n📅 ${date}\n\n`;

  report.ideas.forEach((idea, index) => {
    message += formatIdea(idea, index + 1);
    if (index < report.ideas.length - 1) {
      message += '\n━━━━━━━━━━━━━━━━\n\n';
    }
  });

  message += `\n\n📊 *Sources analyzed:* ${report.sourcesAnalyzed.join(', ')}`;

  return message;
}

function formatIdea(idea: SaaSIdea, number: number): string {
  return `💡 *Idea #${number}: ${escapeMarkdown(idea.title)}*

📋 *Problem:*
${escapeMarkdown(idea.problem)}

✨ *Solution:*
${escapeMarkdown(idea.solution)}

🎯 *Target Audience:*
${escapeMarkdown(idea.target)}

⚡ *Technical Approach:*
${escapeMarkdown(idea.technicalApproach)}

🕐 *Why Now:*
${escapeMarkdown(idea.timing)}`;
}

function escapeMarkdown(text: string): string {
  // Escape special Markdown characters
  return text
    .replace(/\*/g, '\\*')
    .replace(/_/g, '\\_')
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/~/g, '\\~')
    .replace(/`/g, '\\`')
    .replace(/>/g, '\\>')
    .replace(/#/g, '\\#')
    .replace(/\+/g, '\\+')
    .replace(/-/g, '\\-')
    .replace(/=/g, '\\=')
    .replace(/\|/g, '\\|')
    .replace(/\{/g, '\\{')
    .replace(/\}/g, '\\}')
    .replace(/\./g, '\\.')
    .replace(/!/g, '\\!');
}
