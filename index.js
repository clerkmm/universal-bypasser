const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
const cheerio = require('cheerio');
require('dotenv').config();

const TOKEN = process.env.BOT_TOKEN;
if (!TOKEN) {
  console.error("BOT_TOKEN is missing in environment variables!");
  process.exit(1);
}

const bot = new TelegramBot(TOKEN, { polling: true });

console.log("🤖 Node.js Telegram Bypasser Bot is running...");

async function bypassLink(url) {
  try {
    const response = await axios.get(url, {
      maxRedirects: 5,
      timeout: 15000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });

    const finalUrl = response.request.res.responseUrl || url;
    const $ = cheerio.load(response.data);

    let foundLink = finalUrl;
    $('a').each((i, el) => {
      const href = $(el).attr('href');
      if (href) {
        const lower = href.toLowerCase();
        if (lower.includes('download') || lower.includes('gofile') || lower.includes('pixeldrain') || lower.includes('hubcloud') || lower.includes('drive')) {
          if (href.startsWith('http')) {
            foundLink = href;
          } else {
            const parsedObj = new URL(finalUrl);
            foundLink = `${parsedObj.protocol}//${parsedObj.host}${href}`;
          }
        }
      }
    });

    return foundLink;
  } catch (err) {
    return `Bypass failed: ${err.message}`;
  }
}

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(chatId, "🤖 *Universal Bypasser Bot (Node.js)*\n\nSend me any link and I'll extract the direct download link for you!", { parse_mode: 'Markdown' });
});

bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text ? msg.text.trim() : '';

  if (!text || text.startsWith('/') || !text.startsWith('http')) {
    return;
  }

  const processingMsg = await bot.sendMessage(chatId, "🔄 Bypassing link, please wait...");

  const resultUrl = await bypassLink(text);

  try {
    await bot.deleteMessage(chatId, processingMsg.message_id);
  } catch (e) {}

  bot.sendMessage(chatId, `🔗 *Result:*\n\`${resultUrl}\``, { parse_mode: 'Markdown' });
});

bot.on('polling_error', (error) => {
  console.log(`Polling error: ${error.code}`);
});
