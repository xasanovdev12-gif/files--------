# Telegram video yuklovchi bot (Chat SDK)

YouTube va Instagram havolasini yuborasiz, bot videoni (720p gacha, 50 MB gacha) qaytaradi.

## Ishga tushirish
1. @BotFather orqali bot yarating, tokenni oling.
2. `yt-dlp` va `ffmpeg` o'rnating:
   - macOS: `brew install yt-dlp ffmpeg`
   - Ubuntu: `sudo apt install ffmpeg && pip install -U yt-dlp`
   - Windows: `winget install yt-dlp ffmpeg`
3. `cp .env.example .env` va tokenni yozing.
4. `npm install && npm start`

## Muhim eslatmalar
- Bot **polling** rejimida ishlaydi, shuning uchun uni doim yoqilgan joyda (VPS, Railway, Fly.io, uy kompyuteri) ishlating.
  Vercel serverless funksiyalarida yt-dlp/ffmpeg yo'q va YouTube datacenter IP'larni bloklaydi, shuning uchun bu bot uchun mos emas.
- Instagram ko'pincha login talab qiladi: brauzerdan `cookies.txt` eksport qilib, `YTDLP_COOKIES` ga yo'lini yozing.
- YouTube/Instagram foydalanish shartlari odatda yuklab olishni taqiqlaydi. Faqat o'zingizning yoki ruxsat berilgan videolar uchun ishlating.
- Boshqalar botingizdan foydalanmasligi uchun `TELEGRAM_ALLOWED_USER_IDS` ni to'ldiring.
- Katta fayllar (50 MB+) uchun o'z Telegram Bot API serveringiz kerak (`TELEGRAM_API_BASE_URL`).
