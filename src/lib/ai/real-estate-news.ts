const NEWS_RSS_URL =
  "https://news.google.com/rss/search?q=%E4%B8%8D%E5%8B%95%E7%94%A3&hl=ja&gl=JP&ceid=JP:ja";

const NEWS_LIMIT = 3;

export type RealEstateNewsItem = {
  title: string;
  url: string;
};

export type RealEstateNewsPayload = {
  intro: string;
  items: RealEstateNewsItem[];
  footer: string;
};

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function extractRssItems(xml: string, limit: number): RealEstateNewsItem[] {
  const items: RealEstateNewsItem[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  const titleRegex = /<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i;
  const linkRegex = /<link>([\s\S]*?)<\/link>/i;

  let match: RegExpExecArray | null;
  while ((match = itemRegex.exec(xml)) !== null && items.length < limit) {
    const block = match[1];
    const titleMatch = titleRegex.exec(block);
    const linkMatch = linkRegex.exec(block);
    if (!titleMatch || !linkMatch) continue;

    const title = decodeXmlEntities(titleMatch[1]);
    const url = decodeXmlEntities(linkMatch[1]);
    if (title && url) items.push({ title, url });
  }

  return items;
}

async function loadRssItems(): Promise<RealEstateNewsItem[] | null> {
  const res = await fetch(NEWS_RSS_URL, {
    next: { revalidate: 3600 },
    headers: { "User-Agent": "OriginalApp-AiAdvisor/1.0" },
  });
  if (!res.ok) throw new Error(`RSS ${res.status}`);

  const xml = await res.text();
  return extractRssItems(xml, NEWS_LIMIT);
}

export async function fetchWeeklyRealEstateNewsPayload(): Promise<RealEstateNewsPayload> {
  try {
    const items = await loadRssItems();

    if (!items?.length) {
      return {
        intro:
          "今週の不動産関連ニュースを取得できませんでした。しばらくしてから再度お試しください。",
        items: [],
        footer: "",
      };
    }

    return {
      intro: "今週の不動産関連ニュース（Googleニュースより）",
      items,
      footer: "※見出しをクリックすると記事ページを開きます。",
    };
  } catch {
    return {
      intro:
        "ニュースの取得に失敗しました。ネットワーク状況を確認のうえ、もう一度お試しください。",
      items: [],
      footer: "",
    };
  }
}

export async function fetchWeeklyRealEstateNews(): Promise<string> {
  const { intro, items, footer } = await fetchWeeklyRealEstateNewsPayload();
  if (items.length === 0) return intro;

  const lines = items.map((t, i) => `${i + 1}. ${t.title}`).join("\n");
  return `${intro}:\n\n${lines}${footer ? `\n\n${footer}` : ""}`;
}