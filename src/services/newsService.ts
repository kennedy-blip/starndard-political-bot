export interface NewsArticle {
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  category?: string;
}

export interface NewsResult {
  articles: NewsArticle[];
  source: string;
  fetchedAt: string;
  error?: string;
}

// Free RSS feeds from Kenyan sources — no API key needed
// We use AllOrigins as a CORS proxy to fetch RSS feeds
const CORS_PROXY = 'https://api.allorigins.win/get?url=';

const KENYAN_RSS_FEEDS = [
  {
    url: 'https://nation.africa/kenya/feed',
    source: 'Nation Africa',
    category: 'General',
  },
  {
    url: 'https://www.standardmedia.co.ke/rss/headlines.php',
    source: 'Standard Media',
    category: 'General',
  },
  {
    url: 'https://www.the-star.co.ke/rss.xml',
    source: 'The Star Kenya',
    category: 'General',
  },
  {
    url: 'https://www.businessdailyafrica.com/rss/news',
    source: 'Business Daily',
    category: 'Business',
  },
  {
    url: 'https://kenyans.co.ke/feeds/news',
    source: 'Kenyans.co.ke',
    category: 'General',
  },
];

function parseRSSXML(xmlText: string, sourceName: string): NewsArticle[] {
  const articles: NewsArticle[] = [];
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, 'text/xml');
    const items = doc.querySelectorAll('item');

    items.forEach((item) => {
      const title = item.querySelector('title')?.textContent?.trim() || '';
      const description = item.querySelector('description')?.textContent?.replace(/<[^>]*>/g, '').trim() || '';
      const link = item.querySelector('link')?.textContent?.trim() || '';
      const pubDate = item.querySelector('pubDate')?.textContent?.trim() || '';

      if (title && title.length > 5) {
        articles.push({
          title,
          description: description.slice(0, 300),
          url: link,
          source: sourceName,
          publishedAt: pubDate,
        });
      }
    });
  } catch {
    // XML parse error — skip
  }
  return articles;
}

async function fetchRSSFeed(feedUrl: string, sourceName: string): Promise<NewsArticle[]> {
  try {
    const proxyUrl = `${CORS_PROXY}${encodeURIComponent(feedUrl)}`;
    const response = await fetch(proxyUrl, {
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) return [];

    const data = await response.json();
    const xmlContent = data.contents;

    if (!xmlContent) return [];

    return parseRSSXML(xmlContent, sourceName);
  } catch {
    return [];
  }
}

// GNews API — free tier: 100 requests/day
// Searches for Kenya news — no country filter needed, just use "Kenya" in query
async function fetchGNewsKenya(query: string, apiKey: string): Promise<NewsArticle[]> {
  if (!apiKey) return [];
  try {
    const searchQuery = `${query} Kenya`;
    const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(searchQuery)}&lang=en&max=10&apikey=${apiKey}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });

    if (!response.ok) return [];

    const data = await response.json();
    return (data.articles || []).map((a: Record<string, unknown>) => ({
      title: a.title as string || '',
      description: ((a.description as string) || '').slice(0, 300),
      url: a.url as string || '',
      source: (a.source as { name?: string })?.name || 'GNews',
      publishedAt: a.publishedAt as string || '',
    }));
  } catch {
    return [];
  }
}

// NewsAPI.org — free tier supports Kenya via keyword search
async function fetchNewsAPIKenya(query: string, apiKey: string): Promise<NewsArticle[]> {
  if (!apiKey) return [];
  try {
    const searchQuery = `${query} Kenya`;
    const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(searchQuery)}&language=en&sortBy=publishedAt&pageSize=10&apiKey=${apiKey}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });

    if (!response.ok) return [];

    const data = await response.json();
    return (data.articles || []).map((a: Record<string, unknown>) => ({
      title: a.title as string || '',
      description: ((a.description as string) || '').slice(0, 300),
      url: a.url as string || '',
      source: (a.source as { name?: string })?.name || 'NewsAPI',
      publishedAt: a.publishedAt as string || '',
    }));
  } catch {
    return [];
  }
}

export async function fetchKenyaNews(
  query: string = 'Kenya government parliament politics',
  gNewsKey: string = '',
  newsApiKey: string = '',
): Promise<NewsResult> {
  const fetchedAt = new Date().toISOString();
  const allArticles: NewsArticle[] = [];
  let source = '';

  // Try GNews first (most reliable free API)
  if (gNewsKey) {
    const gNewsArticles = await fetchGNewsKenya(query, gNewsKey);
    if (gNewsArticles.length > 0) {
      allArticles.push(...gNewsArticles);
      source = 'GNews API';
    }
  }

  // Try NewsAPI
  if (newsApiKey && allArticles.length < 5) {
    const newsApiArticles = await fetchNewsAPIKenya(query, newsApiKey);
    if (newsApiArticles.length > 0) {
      allArticles.push(...newsApiArticles);
      source += source ? ' + NewsAPI' : 'NewsAPI';
    }
  }

  // Fallback: Try RSS feeds (no API key needed)
  if (allArticles.length < 3) {
    const rssPromises = KENYAN_RSS_FEEDS.slice(0, 3).map((feed) =>
      fetchRSSFeed(feed.url, feed.source)
    );

    const rssResults = await Promise.allSettled(rssPromises);
    rssResults.forEach((result, i) => {
      if (result.status === 'fulfilled' && result.value.length > 0) {
        allArticles.push(...result.value.slice(0, 5));
        source += source ? ` + ${KENYAN_RSS_FEEDS[i].source}` : KENYAN_RSS_FEEDS[i].source;
      }
    });
  }

  // Deduplicate by title
  const seen = new Set<string>();
  const unique = allArticles.filter((a) => {
    const key = a.title.slice(0, 50).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Sort by date (newest first) — best effort
  unique.sort((a, b) => {
    const da = new Date(a.publishedAt).getTime();
    const db = new Date(b.publishedAt).getTime();
    return db - da;
  });

  return {
    articles: unique.slice(0, 15),
    source: source || 'None (all sources failed)',
    fetchedAt,
    error: unique.length === 0 ? 'Could not fetch live news. Please check API keys or network.' : undefined,
  };
}

export function formatNewsForPrompt(newsResult: NewsResult, maxArticles: number = 8): string {
  if (newsResult.articles.length === 0) {
    return `[REAL-TIME NEWS: Unable to fetch live news at this time. Sources attempted: ${newsResult.source}. Please rely on my training knowledge and verify with nation.africa, standardmedia.co.ke, or the-star.co.ke for the latest updates.]`;
  }

  const articles = newsResult.articles.slice(0, maxArticles);
  const lines = [
    `[REAL-TIME KENYA NEWS — Fetched: ${new Date(newsResult.fetchedAt).toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' })} EAT — Source: ${newsResult.source}]`,
    '',
    ...articles.map((a, i) =>
      `${i + 1}. **${a.title}**\n   Source: ${a.source} | Date: ${a.publishedAt ? new Date(a.publishedAt).toLocaleDateString('en-KE') : 'Unknown'}\n   ${a.description || 'No description available.'}\n   URL: ${a.url}`
    ),
    '',
    '[END REAL-TIME NEWS — The above are live articles. Integrate this information accurately in your response, clearly attributing it to the news source. Do NOT fabricate or embellish these stories.]',
  ];

  return lines.join('\n');
}
