import { Chat } from "chat";
import { createTelegramAdapter } from "@chat-adapter/telegram";
import { createMemoryState } from "@chat-adapter/state-memory";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const run = promisify(execFile);

// Telegram Bot API: botlar ko'pi bilan 50 MB fayl yubora oladi
const MAX_MB = 50;

const ALLOWED_HOSTS = [
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "instagram.com",
  "www.instagram.com",
];

const telegram = createTelegramAdapter({ mode: "polling" });

export const bot = new Chat({
  userName: process.env.TELEGRAM_BOT_USERNAME ?? "video_yuklovchi_bot",
  adapters: { telegram },
  state: createMemoryState(),
});

function extractUrls(text: string): string[] {
  const found = text.match(/https?:\/\/[^\s]+/g) ?? [];
  return found.filter((raw) => {
    try {
      return ALLOWED_HOSTS.includes(new URL(raw).hostname);
    } catch {
      return false;
    }
  });
}

async function download(url: string) {
  const dir = await mkdtemp(join(tmpdir(), "tgdl-"));
  try {
    await run(
      "yt-dlp",
      [
        "--no-playlist",
        "--max-filesize", `${MAX_MB}M`,
        // 720p gacha, mp4 ko'rinishida (Telegram'da to'g'ridan-to'g'ri ijro etiladi)
        "-f", "bv*[height<=720][ext=mp4]+ba[ext=m4a]/b[height<=720][ext=mp4]/b[height<=720]",
        "--merge-output-format", "mp4",
        "-o", join(dir, "video.%(ext)s"),
        ...(process.env.YTDLP_COOKIES ? ["--cookies", process.env.YTDLP_COOKIES] : []),
        url,
      ],
      { timeout: 120_000 },
    );
    const files = await readdir(dir);
    const name = files.find((f) => f.endsWith(".mp4")) ?? files[0];
    if (!name) throw new Error("Fayl topilmadi (hajmi 50 MB dan katta bo'lishi mumkin)");
    return { data: await readFile(join(dir, name)), name };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

bot.onDirectMessage(async (thread, message) => {
  const text = message.text.trim();

  if (text.startsWith("/start") || text.startsWith("/help")) {
    await thread.post(
      "Salom! 👋 Menga YouTube yoki Instagram havolasini yuboring, men videoni yuklab beraman.\n\n" +
        `⚠️ Faqat o'zingizga tegishli yoki yuklab olishga ruxsat berilgan videolar uchun foydalaning. Hajm chegarasi: ${MAX_MB} MB.`,
    );
    return;
  }

  const urls = extractUrls(text);
  if (urls.length === 0) {
    await thread.post("YouTube yoki Instagram havolasini yuboring 🔗");
    return;
  }

  for (const url of urls.slice(0, 3)) {
    await thread.post("⏳ Yuklanmoqda...");
    try {
      const { data, name } = await download(url);
      await thread.post({
        markdown: "✅ Tayyor",
        attachments: [{ data, name, mimeType: "video/mp4", type: "video" }],
      });
    } catch (err) {
      console.error("download failed", url, err);
      await thread.post(
        "❌ Yuklab bo'lmadi. Video yopiq (private), juda katta (>50 MB) yoki havola noto'g'ri bo'lishi mumkin.",
      );
    }
  }
});

void bot.initialize();
console.log("Bot ishga tushdi, runtimeMode =", telegram.runtimeMode);
