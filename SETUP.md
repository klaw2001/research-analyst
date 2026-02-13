# Quick Setup Guide

## Step-by-Step Setup (5 minutes)

### 1️⃣ Create Your Telegram Bot

1. Open Telegram → Search `@BotFather`
2. Send: `/newbot`
3. Name it: `My Research Analyst` (or any name)
4. Save the bot token (e.g., `123456789:ABC-DEF...`)

### 2️⃣ Get Your Chat ID

1. Start a chat with your new bot
2. Send any message (e.g., "hello")
3. Visit this URL (replace `YOUR_BOT_TOKEN`):
   ```
   https://api.telegram.org/botYOUR_BOT_TOKEN/getUpdates
   ```
4. Find this in the response: `"chat":{"id":123456789}`
5. Save that number (your Chat ID)

### 3️⃣ Get OpenAI API Key

1. Go to: https://platform.openai.com/
2. Sign up/Sign in
3. Click "API Keys" → "Create new secret key"
4. Save the key (starts with `sk-`)

### 4️⃣ Setup Locally

```bash
cd /Users/hrishi/Desktop/research-analyst

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env (use nano, vim, or any editor)
nano .env

# Add these three values:
# OPENAI_API_KEY=sk-your-actual-key-here
# TELEGRAM_BOT_TOKEN=123456789:ABC-DEF-your-bot-token
# TELEGRAM_CHAT_ID=123456789

# Save and exit (Ctrl+X, then Y, then Enter in nano)

# Build the project
npm run build

# Test it (sends one message)
npm run test:once
```

### 5️⃣ Deploy to VPS (Production)

```bash
# On your VPS
ssh user@your-hostinger-vps

# Install Node.js 18+ (if needed)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2
sudo npm install -g pm2

# Upload your project (run on your LOCAL machine)
scp -r /Users/hrishi/Desktop/research-analyst user@your-vps-ip:~/

# Back on VPS
cd ~/research-analyst
npm install
npm run build

# Create .env (copy your local .env values)
nano .env

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
# Run the command it outputs

# Check it's running
pm2 logs research-analyst
```

## Testing

Test individual components:

```bash
# Test all scrapers
npm run test:scrapers

# Test OpenAI API
npm run test:ai

# Test Telegram bot
npm run test:telegram

# Run full cycle once
npm run test:once
```

## Monitoring

```bash
# Check status
pm2 status

# View logs
pm2 logs research-analyst

# Restart
pm2 restart research-analyst
```

## Expected Behavior

- First message arrives immediately when you start it
- Then every 4 hours after that
- Each message contains 2-3 SaaS ideas
- Ideas are based on real data from Product Hunt, HN, Reddit, Blogs

## Cost

- OpenAI API (GPT-4o): ~$3-8/month
- Everything else: Free!

## Need Help?

Check the full [README.md](README.md) for detailed documentation and troubleshooting.
