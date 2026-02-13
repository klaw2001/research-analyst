# OpenAI Configuration

## ✅ Changes Made

The system has been configured to use **OpenAI GPT-4o** instead of Claude API. The Claude implementation has been commented out but kept for reference.

### Files Modified

1. **package.json**
   - Added `openai` dependency
   - Changed test command from `test:claude` to `test:ai`

2. **src/ai/claude.ts**
   - Active: OpenAI GPT-4o implementation
   - Commented out: Claude implementation (kept for reference)
   - Using `gpt-4o` model with JSON response format

3. **.env.example**
   - Changed from `ANTHROPIC_API_KEY` to `OPENAI_API_KEY`
   - Claude config kept as commented reference

4. **src/index.ts**
   - Validates `OPENAI_API_KEY` instead of `ANTHROPIC_API_KEY`

5. **src/test-claude.ts → src/test-ai.ts**
   - Renamed and updated to test OpenAI integration

6. **src/test.ts**
   - Updated to validate `OPENAI_API_KEY`

7. **SETUP.md**
   - Updated instructions to get OpenAI API key
   - Updated test commands
   - Updated cost estimates

---

## 🚀 Setup with OpenAI

### Get OpenAI API Key

1. Go to [https://platform.openai.com/](https://platform.openai.com/)
2. Sign up or sign in
3. Navigate to "API Keys"
4. Click "Create new secret key"
5. Save the key (starts with `sk-`)

### Configure

```bash
# Edit .env file
nano .env

# Add this line:
OPENAI_API_KEY=sk-your-actual-openai-key-here
TELEGRAM_BOT_TOKEN=your-bot-token
TELEGRAM_CHAT_ID=your-chat-id
```

### Install & Test

```bash
# Install dependencies (includes openai package)
npm install

# Build
npm run build

# Test OpenAI integration
npm run test:ai

# Run full test
npm run test:once
```

---

## 💰 Cost Comparison

### OpenAI GPT-4o
- **Input**: $2.50 per 1M tokens
- **Output**: $10.00 per 1M tokens
- **Estimated**: ~$3-8/month for 6 requests/day
- **Pros**:
  - JSON mode support
  - Widely adopted
  - Good documentation
  - Fast responses

### Claude (Commented Out)
- **Input**: $3.00 per 1M tokens (Sonnet 3.5)
- **Output**: $15.00 per 1M tokens
- **Estimated**: ~$2-5/month for 6 requests/day
- **Pros**:
  - Excellent reasoning
  - Great for analysis
  - Longer context window

---

## 🔄 Switching Back to Claude (If Needed)

If you want to switch back to Claude API:

1. **Install Anthropic SDK** (already in package.json):
   ```bash
   npm install
   ```

2. **Edit src/ai/claude.ts**:
   - Comment out the OpenAI section (lines 13-135)
   - Uncomment the Claude section (lines 140-211)
   - Change function name from `generateSaaSIdeas` to the Claude implementation

3. **Update .env**:
   ```bash
   ANTHROPIC_API_KEY=sk-ant-your-key-here
   # OPENAI_API_KEY=...  # Comment this out
   ```

4. **Update src/index.ts** validation:
   ```typescript
   if (!process.env.ANTHROPIC_API_KEY) {
     logger.error('ANTHROPIC_API_KEY not set');
     process.exit(1);
   }
   ```

5. **Rebuild and test**:
   ```bash
   npm run build
   npm run test:once
   ```

---

## 📊 Key Differences in Implementation

### OpenAI
```typescript
const completion = await openai.chat.completions.create({
  model: 'gpt-4o',
  messages: [...],
  temperature: 0.8,
  max_tokens: 2000,
  response_format: { type: 'json_object' },
});
```

### Claude (Commented)
```typescript
const message = await claudeClient.messages.create({
  model: 'claude-3-5-sonnet-20241022',
  max_tokens: 2000,
  system: SYSTEM_PROMPT,
  messages: [...],
});
```

---

## ✨ Both Implementations Available

The codebase maintains both implementations:
- **Active**: OpenAI GPT-4o (uncommented in claude.ts)
- **Reference**: Claude 3.5 Sonnet (commented block at end of claude.ts)

This allows easy switching between providers based on your preference or needs.
