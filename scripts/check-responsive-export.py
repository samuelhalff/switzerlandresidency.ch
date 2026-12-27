"""Guard the static export: each responsive source must resolve to an included file."""
from html.parser import HTMLParser
from pathlib import Path

OUT = Path("out")
class Sources(HTMLParser):
    def __init__(self):
        super().__init__()
        self.files = set()
    def handle_starttag(self, tag, attrs):
        if tag != "source":
            return
        srcset = dict(attrs).get("srcset", "")
        for candidate in srcset.split(","):
            url = candidate.strip().split()
            if url and url[0].startswith("/images/responsive/"):
                self.files.add(url[0])

checked = set()
for locale in ("en", "fr", "de"):
    home = OUT / locale / "index.html"
    parser = Sources()
    parser.feed(home.read_text(encoding="utf-8"))
    assert any("hero-1200.webp" in url for url in parser.files), f"Missing hero source in {home}"
    for html in (OUT / locale).rglob("*.html"):
        parser = Sources()
        parser.feed(html.read_text(encoding="utf-8"))
        checked.update(parser.files)
assert checked, "No responsive sources in export"
for url in checked:
    assert (OUT / url.lstrip("/")).is_file(), f"Missing responsive image: {url}"
print(f"Verified {len(checked)} responsive image URLs in all three locale exports")
