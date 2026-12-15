"""Regenerate GitHub Pages section entry points from the four homepages."""
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
languages = ("", "it/", "eo/", "ja/")
routes = ("affiliations", "scholarship", "literature", "curriculum", "itineraries", "contact")
for language in languages:
    home = (root / language / "index.html").read_text()
    for route in routes:
        target = root / language / route / "index.html"
        target.parent.mkdir(exist_ok=True)
        # Preserve the homepage canonical and hreflang for this single document.
        def language_menu(match):
            return re.sub(r'href="(/(?:it/|eo/|ja/)?)"', lambda m: f'href="{m[1]}{route}/"', match[0])
        page = re.sub(r'<div class="languages">.*?</div>', language_menu, home, flags=re.S)
        target.write_text(page)
