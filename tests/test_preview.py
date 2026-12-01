"""Check the deployable site uses WhatsApp for booking and publishes no account flow."""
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

    def test_whatsapp_booking_enquiry_and_no_sign_in_are_published(self):
        book = self.public / 'book' / 'index.html'
        home = self.public / 'index.html'
        self.assertTrue(book.is_file())
        self.assertFalse((self.public / 'account' / 'index.html').is_file())
        self.assertFalse((self.public / 'account' / 'dashboard' / 'index.html').is_file())
        self.assertFalse((self.public / 'admin' / 'index.html').is_file())
        html_pages = list(self.public.rglob('*.html'))
        all_html = '\n'.join(page.read_text(encoding='utf-8') for page in html_pages)
        for page in html_pages:
            content = page.read_text(encoding='utf-8')
            parser = References(content)
            expected_forms = 1 if page == home else 0
            self.assertEqual(len(parser.forms), expected_forms, str(page))
            if parser.forms:
                self.assertIn('data-whatsapp-enquiry', parser.forms[0])
                self.assertNotIn('action', parser.forms[0])
                self.assertNotIn('method', parser.forms[0])
            self.assertNotIn('/account/', content)
        book_html = book.read_text(encoding='utf-8')
        self.assertIn('wa.me/917485784578', book_html)
        self.assertIn('A visit is only confirmed after Tailvic replies', book_html)
        for value in ('customer-app.js', 'demo-login.js', 'Sign in'):
            self.assertNotIn(value.lower(), all_html.lower(), value)
        for asset in ('supabase-config.js', 'customer-app.js', 'demo-login.js', 'demo-login.css'):
            self.assertFalse((self.public / 'static' / asset).exists(), asset)

    def test_static_customer_pages_contain_no_private_data_or_secret_keys(self):
        forbidden = {'.sqlite', '.db', '.py', '.xlsx', '.log'}
        for path in self.public.rglob('*'):
            if path.is_file():
                self.assertNotIn(path.suffix, forbidden, str(path))
                self.assertNotEqual(path.name, '.local-admin.txt')
        self.assertFalse((self.public / 'booking' / 'index.html').exists())
        for page in self.public.rglob('*.html'):
            content = page.read_text(encoding='utf-8')
            self.assertNotIn('sb_secret_', content)
            self.assertNotIn('service_role', content)

    def test_exported_pricing_matches_central_tariffs_and_has_responsive_tables(self):
        package=(self.public/'packages'/'index.html').read_text(encoding='utf-8')
        dog=(self.public/'services'/'dog-grooming'/'index.html').read_text(encoding='utf-8')
        cat=(self.public/'services'/'cat-grooming'/'index.html').read_text(encoding='utf-8')
        for prices in DOG_PRICES.values():
            for amount in prices.values():
                self.assertIn('₹'+f'{amount/100:,.0f}',package)
                self.assertIn('₹'+f'{amount/100:,.0f}',dog)
        for prices in CAT_PRICES.values():
            for amount in prices.values():
                self.assertIn('₹'+f'{amount/100:,.0f}',package)
                self.assertIn('₹'+f'{amount/100:,.0f}',cat)
        self.assertIn('class="pricing-table-wrap"',package)
        css=(self.public/'static'/'style.css').read_text(encoding='utf-8')
        self.assertIn('.pricing-table-wrap{max-width:100%;overflow-x:auto',css)


if __name__ == '__main__':
    unittest.main()
