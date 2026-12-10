import os
import asyncio
import logging
from aiogram import Bot, Dispatcher, types
from aiogram.filters import Command
from dotenv import load_dotenv
from bypasser import bypass_link

load_dotenv()
TOKEN = os.getenv("BOT_TOKEN")

logging.basicConfig(level=logging.INFO)
bot = Bot(token=TOKEN)
dp = Dispatcher()

@dp.message(Command("start"))
async def start_handler(message: types.Message):
    await message.answer("🤖 **Universal Bypasser Bot**\n\nSend me any anime/movie short link or hubcloud link, and I'll extract the final direct download link for you!")

@dp.message()
async def message_handler(message: types.Message):
    text = message.text.strip()
    if not text.startswith("http"):
        return

    processing_msg = await message.answer("🔄 Bypassing link, please wait...")
    
    loop = asyncio.get_event_loop()
    result_url = await loop.run_in_executor(None, bypass_link, text)
    
    await message.answer(f"🔗 **Result:**\n`{result_url}`", parse_xml=None, parse_mode="Markdown")
    try:
        await processing_msg.delete()
    except:
        pass

async def main():
    await dp.start_polling(bot)

@dp.error()
async def error_handler(event, exception):
    logging.error(f"Update error: {exception}")

if __name__ == "__main__":
    asyncio.run(main())
