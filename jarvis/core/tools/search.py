import urllib.parse
import urllib.request
import json
import re
from html.parser import HTMLParser

class HTMLTextExtractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.text = []
        self.skip = False

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"):
            self.skip = True

    def handle_endtag(self, tag):
        if tag in ("script", "style"):
            self.skip = False

    def handle_data(self, data):
        if not self.skip:
            self.text.append(data)

    def get_text(self):
        return " ".join(self.text)

def fetch_url(url, timeout=15):
    try:
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
            }
        )
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            data = resp.read().decode("utf-8", errors="replace")
            extractor = HTMLTextExtractor()
            extractor.feed(data)
            text = extractor.get_text()
            text = re.sub(r'\s+', ' ', text).strip()
            return text[:8000]
    except Exception as e:
        return f"[Erro ao acessar {url}: {e}]"

def ddg_search(query, max_results=5):
    results = []
    encoded = urllib.parse.quote(query)
    url = f"https://html.duckduckgo.com/html/?q={encoded}"

    html = fetch_url(url.replace("?", "&", 1) if "?" in url else url)
    if html.startswith("[Erro"):
        return [{"title": "Erro", "url": "", "snippet": html}]

    links = re.findall(
        r'<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([^<]+)</a>',
        html
    )
    snippets = re.findall(
        r'<a[^>]+class="result__snippet"[^>]*>([^<]+)</a>',
        html
    )

    for i, (href, title) in enumerate(links[:max_results]):
        if href.startswith("//"):
            href = "https:" + href
        snippet = snippets[i] if i < len(snippets) else ""
        results.append({
            "title": title,
            "url": href,
            "snippet": re.sub(r'<[^>]+>', '', snippet)
        })

    return results if results else [{"title": "Sem resultados", "url": "", "snippet": "Tente uma busca diferente."}]

def search_web(query, max_results=5):
    return ddg_search(query, max_results)

def search_and_read(query, max_results=3):
    results = search_web(query, max_results)
    output = []
    for r in results:
        output.append(f"### {r['title']}")
        output.append(f"URL: {r['url']}")
        output.append(f"Resumo: {r['snippet']}")
        if r['url']:
            content = fetch_url(r['url'])
            output.append(f"Conteúdo:\n{content[:2000]}")
        output.append("---")
    return "\n".join(output)
