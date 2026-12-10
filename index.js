const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const BOT_TOKEN = process.env.BOT_TOKEN;

if (!BOT_TOKEN) {
    console.warn("⚠️ Warning: BOT_TOKEN environment variable is not set!");
}

app.get('/', (req, res) => {
    res.send('Universal Bypasser Node.js Bot is running smoothly! 🚀');
});

// Telegram Webhook receiver endpoint
app.post(`/bot${BOT_TOKEN}`, async (req, res) => {
    const update = req.body;
    res.sendStatus(200); // Acknowledge Telegram immediately

    try {
        if (update.message && update.message.text) {
            const chatId = update.message.chat.id;
            const text = update.message.text.trim();

            if (text === '/start') {
                await sendMessage(chatId, "👋 Hello! I am your Universal Bypasser Bot powered by Node.js.\nSend me any link to bypass!");
            } else if (text.startsWith('http')) {
                await sendMessage(chatId, `🔗 Received link to bypass:\n\`${text}\`\n\n*(Bypass logic processing...)*`);
            } else {
                await sendMessage(chatId, "Please send a valid HTTP/HTTPS link to bypass.");
            }
        }
    } catch (err) {
        console.error("Error processing update:", err.message);
    }
});

async function sendMessage(chatId, text) {
    if (!BOT_TOKEN) return;
    try {
        await axios.post(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
            chat_id: chatId,
            text: text,
            parse_mode: 'Markdown'
        });
    } catch (err) {
        console.error("Failed to send message:", err.response?.data || err.message);
    }
}

app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});
