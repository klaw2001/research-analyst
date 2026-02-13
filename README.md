# 🚀 Research Analyst - SaaS Idea Generator

An automated research analyst that generates SaaS ideas every 4 hours by scraping and analyzing data from multiple sources (Product Hunt, HackerNews, Reddit, industry blogs, Twitter) using Claude AI, and delivers insights via Telegram.

## ✨ Features

- **Multi-Source Data Collection**: Scrapes Product Hunt, HackerNews, Reddit, industry blogs, and Twitter
- **AI-Powered Analysis**: Uses Claude API to analyze trends and generate actionable SaaS ideas
- **Focus on Software Solutions**: Generates ideas specifically for problems solvable by software development
- **Automated Delivery**: Messages you on Telegram every 4 hours
- **Production Ready**: PM2 configuration for reliable VPS deployment
- **Comprehensive Logging**: Winston-based logging for debugging and monitoring

## 📋 Prerequisites

- Node.js 18 or higher
- npm or yarn
- Claude API key (from Anthropic)
- Telegram bot token and chat ID
- Hostinger VPS (or any Linux server)

## 🚀 Quick Start

### 1. Create Telegram Bot

1. Open Telegram and search for `@BotFather`
2. Send `/newbot` command
3. Follow prompts to name your bot (e.g., "My Research Analyst")
4. Save the **Bot Token** (looks like: `123456789:ABC-DEF...`)
5. Start a chat with your new bot (send `/start`)
6. Get your **Chat ID**:
   - Send any message to your bot
   - Visit: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`
   - Find `"chat":{"id":123456789}` in the response
   - This number is your Chat ID

### 2. Get Claude API Key

1. Go to [https://console.anthropic.com/](https://console.anthropic.com/)
2. Create an account or sign in
3. Navigate to API Keys section
4. Create a new API key
5. Save the key (starts with `sk-ant-`)

### 3. Local Setup

```bash
# Clone or navigate to project directory
cd /Users/hrishi/Desktop/research-analyst

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your actual keys
nano .env
# Add:
# ANTHROPIC_API_KEY=sk-ant-your-actual-key
# TELEGRAM_BOT_TOKEN=your-bot-token
# TELEGRAM_CHAT_ID=your-chat-id

# Build TypeScript
npm run build

# Test run (single execution)
npm run test:once

# Start with scheduler (development)
npm run dev
```

### 4. Deploy to Hostinger VPS

```bash
# SSH into your VPS
ssh user@your-vps-ip

# Install Node.js 18+ (if not already installed)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Create project directory
mkdir -p ~/research-analyst
cd ~/research-analyst

# From your local machine, upload files
# (Run this on your local machine, not VPS)
scp -r /Users/hrishi/Desktop/research-analyst/* user@your-vps-ip:~/research-analyst/

# Back on VPS: Install dependencies
cd ~/research-analyst
npm install

# Create .env file
nano .env
# Add your API keys (same as local setup)

# Build the project
npm run build

# Start with PM2
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 to start on system boot
pm2 startup
# Follow the instructions it prints

# View logs
pm2 logs research-analyst

# Check status
pm2 status
```

## 📝 Available Scripts

- `npm run dev` - Run in development mode (with live reload)
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Run production build
- `npm run test:once` - Run a single research cycle (no scheduling)
- `npm run test:scrapers` - Test all scrapers individually
- `npm run test:claude` - Test Claude API integration
- `npm run test:telegram` - Test Telegram bot

## 🔧 Configuration

### Environment Variables

Required:
- `ANTHROPIC_API_KEY` - Your Claude API key
- `TELEGRAM_BOT_TOKEN` - Your Telegram bot token
- `TELEGRAM_CHAT_ID` - Your Telegram chat ID

Optional:
- `REDDIT_CLIENT_ID` - Reddit API client ID (for higher rate limits)
- `REDDIT_CLIENT_SECRET` - Reddit API secret
- `PRODUCT_HUNT_TOKEN` - Product Hunt API token
- `LOG_LEVEL` - Logging level (default: `info`)
- `NODE_ENV` - Environment (default: `production`)

### Schedule Configuration

The default schedule is every 4 hours. To change this, edit [src/index.ts:83](src/index.ts#L83):

```typescript
// Run every 4 hours (at :00 minutes)
cron.schedule('0 */4 * * *', async () => {
  await runResearchCycle();
});
```

Cron format: `minute hour day month weekday`
- Every 4 hours: `0 */4 * * *`
- Every 2 hours: `0 */2 * * *`
- Every 6 hours: `0 */6 * * *`
- Every day at 9am: `0 9 * * *`

## 📊 Monitoring

### PM2 Commands

```bash
# View status
pm2 status

# View logs
pm2 logs research-analyst

# View last 50 log lines
pm2 logs research-analyst --lines 50

# Restart
pm2 restart research-analyst

# Stop
pm2 stop research-analyst

# Delete from PM2
pm2 delete research-analyst
```

### Log Files

Logs are stored in the `logs/` directory:
- `logs/combined.log` - All logs
- `logs/error.log` - Error logs only
- `logs/pm2-out.log` - PM2 stdout
- `logs/pm2-error.log` - PM2 stderr

## 🎨 Message Format

Each report includes:
- 2-3 SaaS ideas
- Problem statement
- Proposed solution
- Target audience
- Technical approach
- Market timing rationale
- Sources analyzed

Example:
```
🚀 SaaS Ideas Research Report
📅 Thu, Feb 13, 2026, 10:00 AM

💡 Idea #1: AI Code Review Assistant
📋 Problem: [...]
✨ Solution: [...]
🎯 Target: [...]
⚡ Tech: [...]
🕐 Timing: [...]

━━━━━━━━━━━━━━━━

💡 Idea #2: [...]

📊 Sources analyzed: Product Hunt, HackerNews, Reddit, Blogs
```

## 🛠️ Troubleshooting

### No data scraped
- Check your internet connection
- Some sources may have rate limits
- Try running `npm run test:scrapers` to test each scraper individually

### Claude API errors
- Verify your API key is correct
- Check your API usage limits at console.anthropic.com
- Ensure you have credits/billing configured

### Telegram not receiving messages
- Verify bot token is correct
- Verify chat ID is correct
- Make sure you've sent `/start` to your bot
- Test with `npm run test:telegram`

### PM2 not starting on reboot
- Run `pm2 startup` and follow instructions
- Make sure you ran `pm2 save` after starting your app

## 💰 Cost Estimation

- **Claude API**: ~$0.01-0.03 per request
  - 6 requests/day (every 4 hours) = ~$0.06-0.18/day
  - Monthly: ~$2-5/month
- **Telegram**: Free
- **VPS**: Already owned by you
- **APIs**: Most sources are free (except Twitter which is optional)

## 🚧 Future Enhancements

- [ ] Add Twitter/X API integration (currently placeholder)
- [ ] Store ideas in SQLite for trend analysis
- [ ] Add web dashboard to view all generated ideas
- [ ] Implement feedback loop (rate ideas in Telegram)
- [ ] Add more data sources (GitHub trending, Indie Hackers)
- [ ] Custom filters based on user preferences
- [ ] Weekly summary reports

## 📄 License

ISC

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

---

**Built with:** TypeScript, Node.js, Claude AI, Telegram Bot API
