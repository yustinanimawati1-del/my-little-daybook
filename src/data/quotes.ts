export interface DailyQuote {
  text: string;
  author: string;
}

export const DAILY_QUOTES: DailyQuote[] = [
  {
    text: 'Little by little, a little becomes a lot. Take today one gentle page at a time.',
    author: 'Daybook Note',
  },
  {
    text: 'Make room for small joys—a warm cup of tea, a tidy desk, and a kind thought for yourself.',
    author: 'Stationery Wisdom',
  },
  {
    text: 'You do not have to finish everything today. Focus on what matters most to your heart.',
    author: 'Quiet Morning',
  },
  {
    text: 'Every tiny habit is a love letter to your future self.',
    author: 'Daybook Note',
  },
  {
    text: 'Slow days are still good days. Breathe in, write it down, and let your mind rest.',
    author: 'Cozy Journal',
  },
  {
    text: 'Progress feels sweeter when you celebrate the small steps along the way.',
    author: 'Daybook Note',
  },
];

export const DAILY_QUOTES_ID: DailyQuote[] = [
  {
    text: 'Sedikit demi sedikit, lama-lama menjadi bukit. Jalani hari ini satu halaman lembut pada satu waktu.',
    author: 'Catatan Daybook',
  },
  {
    text: 'Sisakan ruang untuk kebahagiaan kecil—secangkir teh hangat, meja yang rapi, dan pikiran yang lembut untuk dirimu.',
    author: 'Kebijaksanaan Alat Tulis',
  },
  {
    text: 'Kamu tidak harus menyelesaikan semuanya hari ini. Fokuslah pada hal yang paling berarti bagi hatimu.',
    author: 'Pagi yang Tenang',
  },
  {
    text: 'Setiap kebiasaan kecil adalah surat cinta untuk dirimu di masa depan.',
    author: 'Catatan Daybook',
  },
  {
    text: 'Hari yang berjalan pelan tetaplah hari yang indah. Tarik napas, tuliskan, dan biarkan pikiranmu beristirahat.',
    author: 'Jurnal Hangat',
  },
  {
    text: 'Kemajuan terasa lebih manis saat kamu merayakan langkah-langkah kecil di sepanjang perjalanan.',
    author: 'Catatan Daybook',
  },
];

export function getQuoteForToday(language?: string): DailyQuote {
  const now = new Date();
  const dayOfYear = Math.floor(
    (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24),
  );
  const list = language === 'id' ? DAILY_QUOTES_ID : DAILY_QUOTES;
  return list[dayOfYear % list.length];
}
