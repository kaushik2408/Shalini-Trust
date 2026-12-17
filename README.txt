==============================================================
 SOU SHALINI CANCER TREATMENT ASSISTANCE CHARITABLE TRUST
 Single Page Website - README
==============================================================

PROJECT STRUCTURE
-----------------
index.html               Main single-page website (all sections)
css/style.css            All styling (brand colours at the top)
js/script.js             Slider, navbar, form validation, Razorpay flow
php/config.php           !! Razorpay keys + test/live mode + limits
php/create-order.php     Creates Razorpay order on the server
php/verify-payment.php   Verifies Razorpay payment signature
php/volunteer.php        Saves volunteer registrations
php/status.php           Returns test/live mode only (no keys)
php/helpers.php          Shared validation helpers
data/                    Donation + volunteer records (CSV, protected)
assets/logo/             Logo (logo.svg, logo-white.svg) - replace with the Trust logo
assets/images/           Hero slider + About images
assets/campaigns/        Campaign card images
assets/events/           Event images
assets/volunteers/       Volunteer section image
assets/icons/            Optional custom icons


HOW TO RUN LOCALLY (IMPORTANT)
------------------------------
The donation and volunteer forms need PHP. Do NOT double-click index.html.
Open a terminal inside this folder and run:

    php -S localhost:8000

Then open http://localhost:8000 in your browser.


HOW TO EDIT IN VS CODE
----------------------
- Text / sections   : index.html  (search for the heading text)
- Colours           : css/style.css  -> :root { ... } at the top
- Logo              : replace assets/logo/logo.svg and logo-white.svg
                      (keep the same file names, or update the <img> src in index.html)
- Photos            : replace files in assets/... keeping the same file names,
                      or change the src="" path in index.html
- Hero slider       : assets/images/hero-1.jpg, hero-2.jpg, hero-3.jpg
- Contact details   : search for "[Add full office address" in index.html and
                      replace the [ ] placeholders with real details.


RAZORPAY SETUP
--------------
1. Log in to https://dashboard.razorpay.com
2. Go to Account & Settings -> API Keys -> Generate Test Key (for testing)
3. Open php/config.php and paste:
       RAZORPAY_TEST_KEY_ID      = rzp_test_........
       RAZORPAY_TEST_KEY_SECRET  = ..............
4. Keep   RAZORPAY_MODE = 'test'  while testing.
   Test card: 4111 1111 1111 1111, any future expiry, any CVV, any OTP.
5. When ready for real donations:
   - Generate Live keys in the dashboard (after KYC is approved).
   - Paste them in RAZORPAY_LIVE_KEY_ID / RAZORPAY_LIVE_KEY_SECRET.
   - Change RAZORPAY_MODE to 'live'.
6. NEVER put the KEY_SECRET in index.html or js/script.js.
7. Donor details and payment records are stored in data/donations.csv.


WHEN UPLOADING TO A REAL HOSTING (cPanel / shared hosting)
----------------------------------------------------------
- Upload the whole folder structure to public_html (PHP 7.4+ / 8.x, cURL enabled).
- Make sure data/ is writable by PHP (permission 755 or 775 as per host).
- Keep config.php private; the included php/.htaccess blocks direct access.
- Use HTTPS (SSL). Razorpay Checkout requires a secure site for live payments.
- Razorpay Dashboard -> Webhooks is optional; this version verifies using the
  payment signature returned to the browser.


PLACEHOLDER CONTENT (replace before publishing)
-----------------------------------------------
- Founder photo placeholder (About section) - add original photo.
- Campaign cards - design placeholders. Replace with verified Trust campaigns.
- Event dates ("Date TBA") and event descriptions - replace with official details.
- Contact address, phone and email - currently [ ] placeholders.
- Mission and campaign cards are design examples based on the Trust's objectives.


VOLUNTEER FORM
--------------
- Validates all fields in the browser and again on the server.
- Success message appears ONLY after the server saves the record.
- Records saved to data/volunteers.csv.
- Optional email alert: set ADMIN_EMAIL in php/config.php (needs mail server).


NAVIGATION / STICKY HERO
------------------------
- The hero is a sticky element (position: sticky; top: 0) inside a tall
  wrapper (.hero-pin). It stays pinned for one screen of scrolling, while the
  next section (.section-overlap) slides up over it.
- Adjust the pinned length in css/style.css:  .hero-pin { height: 200vh; }
  (100vh = hero, the extra 100vh = pin duration).
- Nav links use smooth scrolling and scroll-padding-top so headings are not
  hidden under the navbar.


OFFICIAL TRUST FACTS USED (do not change without verification)
--------------------------------------------------------------
- Registration No. E-2491, registered 3rd January 2011
- Initial corpus donation: Rs. 9,00,000
- ~75 patients assisted each year with Rs. 2,000 to Rs. 5,000
- 60 to 80 patients on waiting list
- Chartered Accountant: Shri Mukund Bhave
- Advocate: Shri Vaibhav Anand Pendharkar
- Gruhini Mahotsav 2014 recognition
==============================================================


STICKY "STAND TOGETHER" CTA (v2)
--------------------------------
- Section id="standTogether" near the bottom of index.html.
- The card stays pinned in the screen while the page behind it scrolls,
  then scrolls away normally.
- Edit the heading/subtitle/buttons directly in index.html.
- Adjust the pinned scroll length in css/style.css:
    .cta-stage { height: 180vh; }   (desktop)
    @media (max-width:767.98px) .cta-stage { height: 150vh; }   (mobile)
- Sticky scrolling needs no overflow:hidden on body. This version uses
  overflow-x: clip, which keeps the sticky hero and CTA working.


MOBILE BOTTOM ACTION BAR (v3)
-----------------------------
- Shown only on phones/tablets (below 768px). Hidden on desktop.
- Share button uses the phone's share sheet; if not available it copies the link.
- Donate Now jumps to the donation section. The bar hides while that section is on screen.
- The ticker text ("Every donation brings hope...") is a generic message.
  Do NOT add fake donor names or amounts. Only show real, verified donations.
  Edit the text in index.html inside <span id="mabTickerText">.


VERSION 5 CHANGES
-----------------
- Navbar is black from the first view (no purple change on scroll).
- Trustees photo added to the About section (assets/images/trustees.png).
  To update it, replace the file with the same name.
- Mobile bottom bar shows "Nobody should face cancer alone." instead of the
  earlier ticker line.
- "Nobody should face cancer alone." card stays still while the page scrolls
  behind it. Only the card itself blocks touch, so the rest of the page stays
  tappable and scrollable.


CROSS-BROWSER / DEVICE TESTING
------------------------------
Tested with Chromium (headless) using device profiles for:
  - Desktop 1366px
  - Android (Pixel 7, Galaxy S9+)
  - iPhone 13 profile (Chromium engine)
  - iPad Mini
Checked: no horizontal overflow, navbar colour, all menu anchors scroll to
the correct section, trustees image loads, sticky CTA stays put while
scrolling, touch passes through outside the card, form validation and
amount selection.

Safari (WebKit) and Firefox could not be run in the build environment. Before
publishing, open the site in real Safari (iPhone and Mac), Firefox, Chrome,
Edge and Samsung Internet and check the sticky card and bottom bar.


VERSION 6 CHANGES
-----------------
- Mobile bottom bar: Share button replaced by a Volunteer button (links to #volunteer).
  Ticker line reads "Nobody should face cancer alone." and stays fixed on screen.
- Trustees: new photo (assets/images/trustees.png) with heading "Our Trustees"
  and a paragraph. Shows President, Secretary, Treasurer, two Trustees,
  Chartered Accountant (Shree. Mukund Bhave) and Legal Advisor (Shree. Vaibhav Pednekar).
  Please confirm the Legal Advisor spelling: the trustees photo says "Pednekar",
  while the earlier brief said "Pendharkar".
- Contact: Trust address (Charushila Apartment, Rajarampuri, 9th Lane, Kolhapur),
  two phone numbers (tap to call), embedded Google Map and an "Open in Google Maps" button.
  No email address was supplied, so none is shown. Add it in index.html when available.
- Footer shows the address and phone numbers.
- "Sanjyot" name removed from the site (text, photos and the booklet event card).
- Fonts: headings and body use Poppins, to match the website banner and screenshots.
  Marathi text uses Mukta.
- Trustee photo and address details should be re-checked with the Trust before publishing.


VERSION 7 CHANGES
-----------------
- Section numbers (1-7) removed from all headings.
- "2026" and "Date TBA" date badges removed from the Events cards.
- Founder placeholder replaced by a photo: assets/images/founder.jpg.
  This was cropped from the founder portrait in the Trust banner photo, so it
  is small and soft. Replace it with an original high-resolution photo of
  Late Shri Ashok Laxminarayan Bhut (same file name) before publishing.
- Visible scrollbars hidden (Chrome, Edge, Safari, Firefox). The page still
  scrolls with mouse wheel, touch, trackpad and keyboard. Horizontal overflow
  is still blocked.
- Trustees photo shows full size with no inner scrolling.


VERSION 8 CHANGES
-----------------
- Founder section: a clean placeholder is shown. No clear founder photo has been supplied,
  so the small crop from the banner was removed. Add an original photo as
  assets/images/founder.jpg and replace the placeholder <div> in index.html with
  <img src="assets/images/founder.jpg" ...>.
- Sticky "Nobody should face cancer alone." card: it is now centred with a measured
  height instead of a transform. It no longer overlaps the Donate form on phones.
- PHP backend hardened:
  * Works without the mbstring extension.
  * create-order.php uses cURL when available, otherwise PHP streams.
  * config.php returns 403 when opened directly.
- Tested with real PHP 8.3: all endpoints (status, volunteer, create-order validation,
  verify-payment signature checks, direct-access block).

TESTING NOTES
-------------
- Browser tests were run with Chromium in device profiles: Desktop 1366 and 1920, iPad Mini,
  Pixel 7, Galaxy S9+, iPhone 13 (portrait and landscape). All passed.
- Firefox and Safari (WebKit) could not be run in the build environment. Test them on real devices before going live.
- Razorpay needs a live connection to api.razorpay.com. Test payment in Test Mode on the real server.


VERSION 9 CHANGES
-----------------
- "Our Trustees" heading has proper space above and below (no longer touching the Recognition card).
- Founder placeholder text removed. The founder slot in About shows a neutral team
  photo for now and is not labelled as the founder.
- To add the founder: put an HD photo at assets/images/founder.jpg and change the
  <img src="..."> in the founder slot (search for "founder-slot" in index.html).


VERSION 10 CHANGES
------------------
- Founder block in About now shows the HD photos of Late Sou. Shalini Bhut (Inspiring Member),
  Late Shri Ashok Laxminarayan Bhut (Founder, shown in the centre and larger) and
  Late Sou. Anuradha Vaidya (Inspiring Member).
- Names and roles are live text in the website font (Poppins), not part of the image.
- Photo files: assets/images/founder-shalini.jpg, founder-ashok.jpg, founder-anuradha.jpg.
  The original group image is kept as assets/images/founder-group-original.png.
  To change a photo, replace the file with the same name.
- To change a name or role, edit the <span class="f-name"> or <span class="f-role"> in index.html.


VERSION 11 CHANGES
------------------
- Desktop (992px and wider): "Nobody should face cancer alone." is no longer sticky.
  It sits below the Contact section and scrolls with the page.
- Mobile and tablet (below 992px): the card still stays in place while the page scrolls behind it.
  To change the breakpoint, edit "@media (min-width: 992px)" at the end of css/style.css.


VERSION 12 CHANGES (CREATIVE FOOTER)
------------------------------------
- New footer: brand block with logo, Marathi name and social icons; Explore links;
  Get in Touch (address and both phone numbers, tap to call); donate card with Donate Now
  and Volunteer buttons; bottom bar with copyright, Reg. No. E-2491, Privacy Policy and Back to top.
- Social icons (footer, "social-links") point to href="#". Replace each with the Trust's real
  Facebook, Instagram, YouTube and WhatsApp links. Remove any icon the Trust does not use.
- Privacy Policy opens a modal. Replace the placeholder paragraph in index.html
  (search "privacyModal") with the Trust's official Privacy Policy text.


VERSION 13 CHANGES
------------------
- Mobile (below 768px): the "Nobody should face cancer alone." card is hidden.
  The mobile bottom bar still shows the line "Nobody should face cancer alone."
- Tablet (768px) and desktop (1024px and up): the card stays fixed in place while the page scrolls behind it.
  The rule is at the end of css/style.css (min-width: 768px). Change 768 to move the breakpoint.


VERSION 14 CHANGES
------------------
- Footer CSS restored (it had been removed by mistake in version 13) and refined:
  no bullets or underlines on links, styled donate card, curved top edge, responsive layout.
- Highlight removed from the Establishment timeline (registration date, E-2491, Rs. 9,00,000).
- Tablet and desktop: the "Nobody should face cancer alone." card stays fixed in place.
  Mobile: the card is hidden; the bottom bar shows the line.


VERSION 15 CHANGES (DONATION FLOW)
----------------------------------
- Clicking "Donate Securely Now" creates the order on the server and opens the Razorpay
  payment window. That window shows the payment options: UPI, Cards, Netbanking, Wallets.
  The options come from your Razorpay account, so enable them in the Razorpay Dashboard.
- The payment window shows the Trust logo if you set RAZORPAY_CHECKOUT_LOGO in php/config.php
  to a full https:// URL of the logo. Leave it empty to show no logo.
- If the site is opened without the PHP server (for example by double-clicking index.html),
  the Donate button is disabled and says "Donations unavailable".
- To test: run `php -S localhost:8000` (or use hosting), set RAZORPAY_MODE = 'test' with Test Keys
  in php/config.php, then donate with the card 4111 1111 1111 1111.


VERSION 16 CHANGES
------------------
- Tablet (768px and up): the "Nobody should face cancer alone." card is fixed to the screen
  and does not scroll. It appears while the Contact section is in view and hides before the
  footer. The rest of the page scrolls normally.
- Mobile (below 768px): the card stays hidden. The bottom bar shows the line.
- Logic is in js/script.js (setupCtaVisibility). Range is set by the scroll check: the card
  shows while the middle of the screen is inside the Contact + CTA section.


VERSION 17 CHANGES
------------------
- Tablet (768px and up): the "Nobody should face cancer alone." section is now a small
  floating banner fixed to the bottom-left corner. It does not scroll and does not cover
  the Contact cards or map. The page scrolls normally.
- The banner has a close (x) button. Closing it hides the banner until the page is reloaded.
- Mobile (below 768px): the banner is hidden. The bottom bar shows the line.
- To move the banner to the right side, change "left: 24px" to "right: 24px" in the
  "FLOATING CTA BANNER" block at the end of css/style.css.


VERSION 18: DONATION BUTTON AND LOCAL SERVER
--------------------------------------------
- The "Donate Securely Now" button is always visible and clickable.
- The "Payment unavailable" message is removed from the page.
- If the online service can not be reached when a donor clicks, the donor sees:
  "Online service is not reachable right now... call +91 99222 72545 / +91 88057 91918."
- Local test: double-click start-server.bat (Windows) or run ./start-server.sh (macOS/Linux).
  Both need PHP installed. Then open http://localhost:8000.
- Live site: upload the whole folder to hosting that supports PHP 7.4 or newer (cPanel, etc.).
  The site then connects to the PHP files automatically. No extra setting is needed.


VERSION 19 CHANGES (TRUSTEES, OFFICERS, HONORARY MEMBERS)
---------------------------------------------------------
- Trustee photos (HD) with name, post and mobile number: Dr. Rekha Anil Joshi (President),
  Shree. Suhas Shelar (Secretary), Sou. Varsha Milind Kittur (Treasurer),
  Shree. Pritam Bhatt (Trustee), Shree. Ashok Naik (Trustee).
- Officers without photos show initials: Shree. Mukund Bhave (Chartered Accountant),
  Shree. P. S. Kulkarni (Financial Advisor), Shree. Vaibhav Pednekar (Legal Advisor).
- New "Honorary Members" section: Shalmali Ranmale, Smt Alka Parulaker,
  Sou Sonal Deshpande, Ramesh Kulkarni.
- Uttam Patil (Maharashtra) +91 77099 18866 added in the Contact section.
- To add a photo for an officer or honorary member, save it as assets/images/<name>.jpg and
  replace the <div class="t-avatar"> with <img src="assets/images/<name>.jpg" ...>.
- Pritam Bhatt and the officers have no mobile numbers in the list, so no number is shown.


READY-MADE PHP SERVER (DOCKER) - RECOMMENDED
--------------------------------------------
Needs: Docker Desktop (Windows, macOS) or Docker Engine (Linux). No PHP install needed.
1. Put your Razorpay Test keys in php/config.php (RAZORPAY_MODE = 'test').
2. Open a terminal in this folder and run:
       docker compose up --build
3. Open http://localhost:8000 in your browser.
4. Click "Donate Securely Now". The Razorpay payment window (UPI, Cards, Netbanking)
   opens with the order created on the server.
5. Stop the server with Ctrl+C, or run: docker compose down
Note: the payment window needs your own Razorpay keys. Razorpay must also have
UPI and Cards enabled in its dashboard.
