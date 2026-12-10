import re
import cloudscraper
from bs4 import BeautifulSoup
import urllib.parse

def bypass_link(url: str) -> str:
    """
    Attempts to bypass common anime/movie download shorteners and get the final link using cloudscraper.
    """
    try:
        scraper = cloudscraper.create_scraper()
        response = scraper.get(url, allow_redirects=True, timeout=15)
        final_url = response.url
        
        # Parse HTML for download buttons or redirect triggers
        soup = BeautifulSoup(response.text, 'html.parser')
        
        # Look for direct download buttons or known file hosts
        for a in soup.find_all('a', href=True):
            href = a['href']
            if any(term in href.lower() for term in ['download', 'gofile', 'pixeldrain', 'hubcloud', 'drive', 'file']):
                if not href.startswith('http'):
                    parsed = urllib.parse.urlparse(final_url)
                    href = f"{parsed.scheme}://{parsed.netloc}{href}"
                return href
        
        return final_url
    except Exception as e:
        return f"Bypass failed: {str(e)}"
