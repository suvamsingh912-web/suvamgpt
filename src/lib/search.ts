export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
}

export async function searchWeb(query: string): Promise<SearchResult[]> {
  try {
    const response = await fetch(
      `https://www.google.com/search?q=${encodeURIComponent(query)}`,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        },
      }
    );

    const html = await response.text();

    // Simple HTML parsing to extract search results
    const results: SearchResult[] = [];
    const snippetRegex = /<div[^>]*class="[^"]*BNeawe[^"]*"[^>]*>([^<]*)<\/div>/g;
    const linkRegex = /<a[^>]*href="\/url\?q=([^"&]+)[^"]*"[^>]*>([^<]*)<\/a>/g;

    let linkMatch;
    while ((linkMatch = linkRegex.exec(html)) !== null && results.length < 5) {
      const url = decodeURIComponent(linkMatch[1]);
      const title = linkMatch[2].replace(/<[^>]*>/g, "");

      // Find next snippet
      snippetRegex.lastIndex = linkMatch.index;
      const snippetMatch = snippetRegex.exec(html);
      const snippet = snippetMatch
        ? snippetMatch[1].replace(/<[^>]*>/g, "")
        : "";

      results.push({ title, url, snippet });
    }

    return results;
  } catch (error) {
    console.error("Web search error:", error);
    return [];
  }
}

export async function extractWebContent(url: string): Promise<string> {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    const html = await response.text();

    // Extract text content from HTML
    const textContent = html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    return textContent.substring(0, 10000); // Limit to first 10K chars
  } catch (error) {
    console.error("URL extraction error:", error);
    return "";
  }
}
