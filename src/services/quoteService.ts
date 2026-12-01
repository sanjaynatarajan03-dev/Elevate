import AsyncStorage from '@react-native-async-storage/async-storage';
import { DAILY_QUOTES } from '@/data/dashboardMock';
import { DailyQuote } from '@/types/dashboard';
import { formatDateKey } from '@/utils/attendanceCalculations';

const QUOTE_CACHE_KEY = '@elevate/daily_quote';

interface CachedQuote {
  dateKey: string;
  quote: DailyQuote;
}

export async function getDailyQuote(): Promise<DailyQuote> {
  const todayKey = formatDateKey(new Date());

  try {
    const raw = await AsyncStorage.getItem(QUOTE_CACHE_KEY);
    if (raw) {
      const cached = JSON.parse(raw) as CachedQuote;
      if (cached?.dateKey === todayKey && cached.quote?.text) {
        return cached.quote;
      }
    }
  } catch {
    // Ignore cache read errors
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch('https://zenquotes.io/api/today', {
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = (await res.json()) as { q?: string; a?: string }[];
      const first = Array.isArray(data) ? data[0] : null;
      if (first?.q) {
        const quote: DailyQuote = {
          text: first.q,
          author: first.a || undefined,
        };
        await AsyncStorage.setItem(
          QUOTE_CACHE_KEY,
          JSON.stringify({ dateKey: todayKey, quote })
        ).catch(() => {});
        return quote;
      }
    }
  } catch {
    // Graceful fallback on network/timeout failure
  }

  return DAILY_QUOTES[0];
}
