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

export function getQuoteForToday(): DailyQuote {
  const now = new Date();
  const dayOfYear = Math.floor(
    (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24),
  );
  return DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length];
}
