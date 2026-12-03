"""Check the deployable site uses WhatsApp for booking and publishes no account flow."""
from html.parser import HTMLParser
from pathlib import Path
import subprocess
import re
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
        self.assertIn('917607000184', all_html)
        self.assertNotIn('917485784578', all_html)
        self.assertFalse((self.public / 'careers' / 'index.html').exists())
        self.assertTrue((self.public / 'static' / 'images' / 'hero-warm.png').is_file())
        self.assertTrue((self.public / 'static' / 'images' / 'cat-grooming.png').is_file())
        for page in html_pages:
            self.assertIn('<meta name="robots" content="noindex', page.read_text(encoding='utf-8'))
        for page in html_pages:
            content = page.read_text(encoding='utf-8')
            parser = References(content)
            expected_forms = 1 if page == book else 0
            self.assertEqual(len(parser.forms), expected_forms, str(page))
            self.assertNotIn('/account/', content)
            if parser.forms:
                self.assertIn('data-whatsapp-request', parser.forms[0])
                self.assertNotIn('action', parser.forms[0])
                self.assertNotIn('method', parser.forms[0])
        book_html = book.read_text(encoding='utf-8')
        self.assertIn('data-whatsapp-request', book_html)
        self.assertIn('A visit is confirmed only after Tailvic replies', book_html)
        self.assertIn('booking-catalog', book_html)
        self.assertIn('All-inclusive package price', book_html)
        self.assertIn('no travel charge', (self.public / 'static' / 'app.js').read_text(encoding='utf-8'))
        catalog_match=re.search(r'<script type="application/json" id="booking-catalog">(.*?)</script>',book_html,re.S)
        self.assertIsNotNone(catalog_match)
        catalog=__import__('json').loads(catalog_match.group(1))
        self.assertEqual(catalog['dog_prices'],DOG_PRICES)
        self.assertEqual(catalog['cat_prices'],CAT_PRICES)
        for slug in DOG_PRICES:
            self.assertIn('pet=dog&amp;package='+slug,all_html)
        for slug in CAT_PRICES:
            self.assertIn('pet=cat&amp;package='+slug,all_html)
        self.assertIn('package=express-care',all_html)
        self.assertIn('This is a request only, not a confirmed appointment.',(self.public/'static'/'app.js').read_text(encoding='utf-8'))
        self.assertNotIn('Your name *', home.read_text(encoding='utf-8'))
        self.assertNotIn('Mobile number *', home.read_text(encoding='utf-8'))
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

    def test_export_hides_future_pages_and_internal_review_wrappers(self):
        for path in ('services/index.html','membership/index.html','wellness/index.html'):
            self.assertFalse((self.public/path).exists(), path)
        for name in ('phone-preview.html','preview.html','review-mobile.html','preview-notice.css'):
            self.assertFalse((self.public/'static'/name).exists(), name)
        for page in self.public.rglob('*.html'):
            self.assertNotIn('preview-notice.css', page.read_text(encoding='utf-8'))
        cfg=__import__('json').loads((ROOT/'vercel.json').read_text(encoding='utf-8'))
        self.assertTrue(any(item['source']=='/services/' and item['destination']=='/packages/' for item in cfg.get('redirects',[])))
        privacy=(self.public/'privacy'/'index.html').read_text(encoding='utf-8')
        self.assertNotIn('Groomer applicants can share',privacy)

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


    def test_package_cards_have_collapsible_inclusions_and_clear_expanded_icon(self):
        package=(self.public/'packages'/'index.html').read_text(encoding='utf-8')
        self.assertIn('class="service-inclusions"',package)
        self.assertIn('class="accordion-icon" aria-hidden="true"',package)
        css=(self.public/'static'/'home-refresh.css').read_text(encoding='utf-8')
        self.assertIn('.wide-services details[open] .accordion-icon::after{opacity:0}',css)
        self.assertIn('.wide-services .service-inclusions .check-list{display:grid;grid-template-columns:1fr;',css)
        self.assertNotIn('summary span{transform:rotate(45deg)',css)

if __name__ == '__main__':
    unittest.main()
