"""Check links against a nested project URL without running a browser or server."""
from html.parser import HTMLParser
from pathlib import Path
from unittest import TestCase
from urllib.parse import unquote, urljoin, urlsplit

SITE = Path(__file__).resolve().parents[1] / 'docs'
BASE = 'https://example.invalid/preview-project/'


class PageLinks(HTMLParser):
    def __init__(self, filename):
        super().__init__()
        self.links = []
        self.ids = set()
        self.feed(filename.read_text(encoding='utf-8'))
        self.close()

    def handle_starttag(self, tag, attrs):
        node = dict(attrs)
        if node.get('id'):
            self.ids.add(node['id'])
        for attr in ('href', 'src', 'poster'):
            if tag != 'use' and node.get(attr):
                self.links.append(node[attr])


class PagesTest(TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pages = {p: PageLinks(SITE / p) for p in ('index.html', 'app/index.html')}

    def test_relative_assets_stay_inside_project(self):
        # A root-relative /app/ would silently work locally but fail on GitHub Pages.
        for page, doc in self.pages.items():
            for link in doc.links:
                if urlsplit(link).scheme in {'data', 'mailto', 'tel'}:
                    continue
                url = urljoin(BASE + page, link)
                if urlsplit(url).netloc != urlsplit(BASE).netloc:
                    continue
                with self.subTest(page=page, link=link):
                    self.assertTrue(url.startswith(BASE), url)
                    parts = urlsplit(url)
                    path = unquote(parts.path[len(urlsplit(BASE).path):])
                    if not path or path.endswith('/'):
                        path += 'index.html'
                    file = (SITE / path).resolve()
                    self.assertIn(SITE, file.parents)
                    self.assertTrue(file.is_file(), path)
                    if parts.fragment and path in self.pages:
                        self.assertIn(parts.fragment, self.pages[path].ids)

    def test_all_three_app_views_are_linked(self):
        links = {urljoin(BASE, s) for s in self.pages['index.html'].links}
        for view in ('home', 'health', 'jar'):
            with self.subTest(view=view):
                self.assertIn(BASE + 'app/#' + view, links)
                self.assertIn(view, self.pages['app/index.html'].ids)
