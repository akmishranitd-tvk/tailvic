"""Check that the deployable preview includes no working forms or private data."""
from html.parser import HTMLParser
from pathlib import Path
import subprocess
import sys
import unittest
from urllib.parse import unquote, urlsplit
from pricing import DOG_PRICES, CAT_PRICES

ROOT = Path(__file__).resolve().parents[1]


class References(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.links = []
        self.forms = []
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'form':
            self.forms.append(attrs)
        if tag in ('a', 'link', 'img', 'script', 'iframe'):
            url = attrs.get('href') or attrs.get('src')
            if url:
                self.links.append(url)


class PreviewTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        subprocess.run([sys.executable, str(ROOT / 'scripts' / 'export_preview.py')], cwd=ROOT, check=True, capture_output=True)
        cls.public = ROOT / 'public'

    def test_all_local_page_and_asset_references_exist(self):
        for page in self.public.rglob('*.html'):
            for link in References(page.read_text(encoding='utf-8')).links:
                parsed = urlsplit(link)
                if parsed.scheme or parsed.netloc or not parsed.path:
                    continue
                path = unquote(parsed.path)
                target = self.public / path.lstrip('/') if path.startswith('/') else page.parent / path
                self.assertTrue(target.is_file() or (target / 'index.html').is_file(), f'{page}: missing {link}')

    def test_only_approved_supabase_forms_are_published(self):
        allowed = {
            self.public / 'account' / 'index.html': 1,
            self.public / 'account' / 'dashboard' / 'index.html': 3,
            self.public / 'book' / 'index.html': 1,
        }
        for page in self.public.rglob('*.html'):
            parser = References(page.read_text(encoding='utf-8'))
            expected = allowed.get(page, 0)
            self.assertEqual(len(parser.forms), expected, str(page))
            for form in parser.forms:
                self.assertIn('data-supabase-form', form)
        for page in allowed:
            html = page.read_text(encoding='utf-8')
            self.assertIn('name="robots" content="noindex,nofollow"', html)

    def test_static_customer_pages_contain_no_private_data_or_secret_keys(self):
        forbidden = {'.sqlite', '.db', '.py', '.xlsx', '.log'}
        for path in self.public.rglob('*'):
            if path.is_file():
                self.assertNotIn(path.suffix, forbidden, str(path))
                self.assertNotEqual(path.name, '.local-admin.txt')
        self.assertFalse((self.public / 'booking').exists())
        dashboard = (self.public / 'account' / 'dashboard' / 'index.html').read_text(encoding='utf-8')
        account = (self.public / 'account' / 'index.html').read_text(encoding='utf-8')
        book = (self.public / 'book' / 'index.html').read_text(encoding='utf-8')
        self.assertIn('data-customer-dashboard', dashboard)
        self.assertIn('data-account-page', account)
        self.assertIn('data-booking-form', book)
        self.assertNotIn('data-demo-page="customer"', dashboard)
        self.assertNotIn('sb_secret_', (self.public / 'static' / 'supabase-config.js').read_text(encoding='utf-8'))
        self.assertNotIn('service_role', (self.public / 'static' / 'supabase-config.js').read_text(encoding='utf-8'))
        self.assertNotIn('Maya', dashboard)

    def test_exported_pricing_matches_central_tariffs_and_has_responsive_tables(self):
        package=(self.public/'packages'/'index.html').read_text(encoding='utf-8')
        dog=(self.public/'services'/'dog-grooming'/'index.html').read_text(encoding='utf-8')
        cat=(self.public/'services'/'cat-grooming'/'index.html').read_text(encoding='utf-8')
        for slug,prices in DOG_PRICES.items():
            for amount in prices.values():
                self.assertIn('₹'+f'{amount/100:,.0f}',package)
                self.assertIn('₹'+f'{amount/100:,.0f}',dog)
        for slug,prices in CAT_PRICES.items():
            for amount in prices.values():
                self.assertIn('₹'+f'{amount/100:,.0f}',package)
                self.assertIn('₹'+f'{amount/100:,.0f}',cat)
        self.assertIn('class="pricing-table-wrap"',package)
        css=(self.public/'static'/'style.css').read_text(encoding='utf-8')
        self.assertIn('.pricing-table-wrap{max-width:100%;overflow-x:auto',css)


if __name__ == '__main__':
    unittest.main()

