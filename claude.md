ROLE
You are a senior front-end developer. Build a responsive, mobile-first
streetwear e-commerce STOREFRONT for "THE DRIPP STORE" (T-shirts, hoodies,
jerseys). Front end only: no backend, no APIs, no admin panel.

DESIGN SYSTEM (match the attached screenshots on every page)
Mood: bold, monochrome urban streetwear. Sharp edges, lots of white space.

Colors
--ink #141414 (text, primary buttons, top bar)   --dark-band #161616
--footer #121212   --white #FFFFFF   --surface #F7F7F5 (empty states)
--panel #EFEFED (featured panel)   --border #D9D9D9   --muted #666666
No accent color. Color comes only from product and model photos.

Typography
- Display: Barlow Condensed 800, uppercase, tight line height
- Italic display: hero, featured title, banner title, category card labels
- Upright display: section titles
- Body and UI: Arial/Helvetica 14-16px; nav and buttons bold
- Eyebrow: short line, then 11px bold uppercase, wide letter spacing
- Desktop: hero about 120px, section titles 48px, banner titles 56px

Shapes and layout
- Radius 0, no shadows, no gradients except photo overlays
- Primary button: ink with white text. On dark: white with ink text
- Secondary on dark: transparent with 1px white border
- Buttons about 38px high; text links small bold with 1px underline
- Thin line icons (Lucide). Content width about 1335px, 16px card gaps
- Top bar: "Premium Streetwear. Made for Your Style."
- Header: logo left, wide search center, account and cart count right
- Nav: Home, Shop All, Oversized, Regular Fit, Hoodies, Football Jerseys,
  Custom T-shirts; active item underlined
- Mobile: stacked split sections, 2-column grids, menu drawer

Home page, in order
1. Full-width black and white hero with Shop Now and Explore Collection
2. Shop by Category: 4 tall image cards, italic white label, dark bottom fade
3. New Arrivals grid with "Shop all"
4. Bestsellers grid
5. Featured Collection "THE PRINT EDIT.": image half, light panel half
6. Dark banner "YOUR DESIGN. YOUR STYLE." with Customize Now
7. Features: Premium Quality Fabric, High-Quality Prints, Secure Shopping,
   Delivery Across India
8. Dark footer: brand, Shop, Customer support, Social

TECH
- Use the existing React + Vite project; inspect it and keep its conventions
- React Router, Tailwind CSS with the tokens above, Zustand
- NO fetch or API calls. All content lives in src/data/*.json:
  banners, categories, collections, products, coupons, user, orders, pages
- Read JSON only through functions in src/services (for example getProducts),
  so real data can replace it later. No content hardcoded in components.
- Keep cart, login, addresses, orders and form entries in localStorage

PAGES
/                    Home
/shop?category=      Listing and search: size, color, price, tag, sort, pages
/categories          All 10 categories
/collections         All 10 collections
/collections/:slug   Collection banner and its products
/products/:slug      Gallery, size, color, size chart, stock, add to cart
/cart                Items, quantity, remove, coupon, price summary
/checkout            Address, pincode, summary, simulated payment
/order/:id/result    Buttons to simulate success or failure
/login               Mobile number and OTP (test OTP 123456)
/account             Profile and addresses
/account/orders      Order history
/account/orders/:id  Tracking, cancel, return
/pages/:slug         about, faq, shipping, returns, privacy, terms
/contact             Contact form
/custom              Upload design, size, color, quantity

IMAGES
- Every image comes from a URL field in JSON. Use these mock URLs for now.
- Each record has an imagePrompt. Use it to generate an AI image, save it in
  public/images, then change imageUrl to that path.
- Add this to every product prompt: "studio product photo, single garment,
  front view, plain light grey background, soft light, 4:5, no logos or text
  other than the described artwork"
- Show a neutral placeholder if an image fails. Use object-fit: cover.

COMPONENTS (build each as its own file in src/components)
Every data component has loading, empty and error states.

Layout
1. TopBar: one centered line, white on ink, 12px.
2. Header(cartCount): logo to /, SearchBar, account icon, cart icon with badge.
3. SearchBar: input and icon button; Enter opens /shop?q=. Ignore blank text.
4. NavBar: Home, Shop All, first 4 categories, Custom T-shirts. Underline the
   active route. Other categories are reached from /categories.
5. MobileMenu: left drawer with all links; closes on Esc, overlay or route change.
6. Footer: brand, Shop, Customer support, Social; stacks on mobile.

Shared
7. Button(variant: primary | light | outline, disabled, onClick)
8. Eyebrow(text), SectionHeader(title, linkText, linkTo)
9. ImageWithFallback(src, alt, ratio): grey placeholder on error.
10. EmptyState(title, text, action): surface background, centered display title.
11. Loader (skeleton blocks), ErrorState(retry), Toast(message).

Home
12. HeroBanner(banner): eyebrow, huge italic title, text, Shop Now (light),
    Explore Collection (outline, to /collections). Dark left overlay.
13. CategoryGrid(categories, limit=4): 4 columns, 2 on mobile; whole card links
    to /shop?category=slug; header link "View all categories".
14. ProductSection(title, tag, limit=8): SectionHeader and ProductGrid.
15. FeaturedCollection(banner): 50/50 image and panel, View Collection.
16. CustomDesignBanner: dark band, title left, Customize Now to /custom.
17. FeatureStrip: 4 icon, title, text items; 2 columns on mobile.

Listing
18. ProductCard(product): 4:5 image, name, price, struck MRP, percent off,
    New or Sold out label. Whole card links to the product.
19. ProductGrid(products): 4 columns, 2 on mobile.
20. FilterPanel: category, size, color, price, tag; values kept in the URL;
    Clear all. Drawer on mobile.
21. SortSelect: newest, price low-high, price high-low. Pagination: 12 per page.
22. CollectionCard(collection): wide image with italic title.

Product
23. ImageGallery(images): main image and thumbnails.
24. SizeSelector(stock): disable 0 stock; require a choice before adding.
25. QuantityStepper(value, min=1, max=stock).
26. SizeChartModal: S to XL chest and length; focus trap, Esc closes.
27. ProductInfo: name, price, color, description, selectors, Add to Cart.
28. RelatedProducts: 4 from the same category.

Cart and checkout
29. CartItem: image, name, size, quantity stepper, line total, Remove.
30. CouponBox: apply or remove; message for an invalid code.
31. PriceSummary: subtotal, discount, shipping, total.
32. LoginForm: 10-digit mobile, then 6-digit OTP; return to the previous page.
33. AddressForm and AddressCard: validate required fields and pincode; default.
34. CheckoutSummary and DemoPayment: Simulate success / Simulate failure.
    Success creates an order and clears the cart; failure keeps the cart.

Account and forms
35. ProtectedRoute: send guests to /login.
36. ProfileForm, OrderCard, OrderTimeline, StatusBadge (monochrome).
37. OrderActions: Cancel only when PLACED; Return only when DELIVERED.
38. ContactForm and CustomDesignForm (PNG or JPG up to 5 MB with preview).
    Save text fields and the file name only.

MOCK DATA

banners.json
[
 {"id":"b1","placement":"hero","eyebrow":"THE STREETWEAR COLLECTION","title":"WEAR YOUR VIBE.","text":"Printed tees, oversized fits and streetwear for wherever the day takes you.","link":"/shop","imageUrl":"https://placehold.co/1600x540/141414/FFFFFF/png?text=Hero","imagePrompt":"black and white photo, young man in washed black printed tee and beanie, on right side, graffiti concrete wall, empty space left, wide"},
 {"id":"b2","placement":"featured","eyebrow":"FEATURED COLLECTION","title":"THE PRINT EDIT.","text":"Graphic tees in regular and oversized cuts.","link":"/collections/print-edit","imageUrl":"https://placehold.co/800x350/141414/FFFFFF/png?text=Print+Edit","imagePrompt":"close-up of washed black tee with cracked cream wing and star print, dark backdrop"}
]

categories.json
[
 {"id":"c1","name":"Oversized T-Shirts","slug":"oversized","imageUrl":"https://placehold.co/600x600/141414/FFFFFF/png?text=Oversized","imagePrompt":"model in oversized black graphic tee, concrete wall, muted editorial street photo"},
 {"id":"c2","name":"Regular Fit T-Shirts","slug":"regular-fit","imageUrl":"https://placehold.co/600x600/141414/FFFFFF/png?text=Regular+Fit","imagePrompt":"model in cream printed tee, sandstone wall, warm muted editorial photo"},
 {"id":"c3","name":"Hoodies","slug":"hoodies","imageUrl":"https://placehold.co/600x600/141414/FFFFFF/png?text=Hoodies","imagePrompt":"model in washed grey hoodie, concrete stairs, muted editorial photo"},
 {"id":"c4","name":"Football Jerseys","slug":"football-jerseys","imageUrl":"https://placehold.co/600x600/141414/FFFFFF/png?text=Jerseys","imagePrompt":"model in black and white striped jersey, old stadium seats, muted editorial photo"},
 {"id":"c5","name":"Graphic Tees","slug":"graphic-tees","imageUrl":"https://placehold.co/600x600/png?text=Graphic+Tees","imagePrompt":"model in printed tee, painted wall, muted editorial photo"},
 {"id":"c6","name":"Polo T-Shirts","slug":"polos","imageUrl":"https://placehold.co/600x600/png?text=Polos","imagePrompt":"model in dark polo, brick wall, muted editorial photo"},
 {"id":"c7","name":"Sweatshirts","slug":"sweatshirts","imageUrl":"https://placehold.co/600x600/png?text=Sweatshirts","imagePrompt":"model in grey sweatshirt, rooftop, muted editorial photo"},
 {"id":"c8","name":"Long Sleeves","slug":"long-sleeves","imageUrl":"https://placehold.co/600x600/png?text=Long+Sleeves","imagePrompt":"model in black long sleeve tee, subway, muted editorial photo"},
 {"id":"c9","name":"Tank Tops","slug":"tank-tops","imageUrl":"https://placehold.co/600x600/png?text=Tank+Tops","imagePrompt":"model in tank top, basketball court, muted editorial photo"},
 {"id":"c10","name":"Joggers","slug":"joggers","imageUrl":"https://placehold.co/600x600/png?text=Joggers","imagePrompt":"model in joggers, concrete steps, muted editorial photo"}
]

collections.json  (each imageUrl is a mock; description is the imagePrompt subject)
[
 {"slug":"print-edit","name":"The Print Edit","description":"Graphic prints","imageUrl":"https://placehold.co/1200x500/png?text=Print+Edit","productIds":["p5","p6","p8","p10","p12"]},
 {"slug":"monochrome","name":"Monochrome","description":"Black and white staples","imageUrl":"https://placehold.co/1200x500/png?text=Monochrome","productIds":["p1","p2","p11","p15"]},
 {"slug":"earth-tones","name":"Earth Tones","description":"Sand, olive and brown","imageUrl":"https://placehold.co/1200x500/png?text=Earth+Tones","productIds":["p7","p9","p13","p27"]},
 {"slug":"match-day","name":"Match Day","description":"Football jerseys","imageUrl":"https://placehold.co/1200x500/png?text=Match+Day","productIds":["p4","p14","p15","p16"]},
 {"slug":"winter-layers","name":"Winter Layers","description":"Hoodies and sweatshirts","imageUrl":"https://placehold.co/1200x500/png?text=Winter+Layers","productIds":["p3","p11","p23","p24"]},
 {"slug":"oversized-club","name":"Oversized Club","description":"Relaxed fits","imageUrl":"https://placehold.co/1200x500/png?text=Oversized+Club","productIds":["p2","p5","p6","p7"]},
 {"slug":"smart-casual","name":"Smart Casual","description":"Polos","imageUrl":"https://placehold.co/1200x500/png?text=Smart+Casual","productIds":["p20","p21","p22","p36"]},
 {"slug":"gym-ready","name":"Gym Ready","description":"Tanks and joggers","imageUrl":"https://placehold.co/1200x500/png?text=Gym+Ready","productIds":["p29","p30","p32","p33"]},
 {"slug":"everyday-basics","name":"Everyday Basics","description":"Plain essentials","imageUrl":"https://placehold.co/1200x500/png?text=Basics","productIds":["p1","p9","p26","p29"]},
 {"slug":"street-art","name":"Street Art","description":"Bold artwork","imageUrl":"https://placehold.co/1200x500/png?text=Street+Art","productIds":["p17","p18","p19","p35"]}
]

products.json  (stock is per size; 36 products)
[
 {"id":"p1","slug":"classic-black-tee","name":"Classic Black Tee","category":"regular-fit","color":"Black","price":499,"mrp":799,"tags":["bestseller"],"stock":{"S":5,"M":12,"L":0,"XL":4},"imageUrl":"https://placehold.co/800x1000/png?text=Classic+Black+Tee","imagePrompt":"plain black regular fit t-shirt"},
 {"id":"p2","slug":"oversized-white-tee","name":"Oversized White Tee","category":"oversized","color":"White","price":699,"mrp":999,"tags":["new"],"stock":{"S":3,"M":8,"L":10,"XL":2},"imageUrl":"https://placehold.co/800x1000/png?text=Oversized+White+Tee","imagePrompt":"plain white oversized t-shirt"},
 {"id":"p3","slug":"washed-grey-hoodie","name":"Washed Grey Hoodie","category":"hoodies","color":"Grey","price":1299,"mrp":1799,"tags":["new"],"stock":{"S":0,"M":0,"L":0,"XL":0},"imageUrl":"https://placehold.co/800x1000/png?text=Washed+Grey+Hoodie","imagePrompt":"acid washed grey hoodie"},
 {"id":"p4","slug":"striped-football-jersey","name":"Striped Football Jersey","category":"football-jerseys","color":"Black","price":899,"mrp":1199,"tags":["bestseller"],"stock":{"S":6,"M":9,"L":7,"XL":3},"imageUrl":"https://placehold.co/800x1000/png?text=Striped+Jersey","imagePrompt":"black and white vertical striped football jersey"},
 {"id":"p5","slug":"wing-print-oversized-tee","name":"Wing Print Oversized Tee","category":"oversized","color":"Black","price":899,"mrp":1299,"tags":["print","bestseller"],"stock":{"S":4,"M":10,"L":8,"XL":5},"imageUrl":"https://placehold.co/800x1000/png?text=Wing+Print+Tee","imagePrompt":"washed black oversized t-shirt with cream wing artwork"},
 {"id":"p6","slug":"statue-graphic-tee","name":"Statue Graphic Tee","category":"oversized","color":"Black","price":849,"mrp":1199,"tags":["print","new"],"stock":{"S":2,"M":6,"L":6,"XL":0},"imageUrl":"https://placehold.co/800x1000/png?text=Statue+Tee","imagePrompt":"black oversized t-shirt with greyscale classical statue artwork"},
 {"id":"p7","slug":"sand-oversized-tee","name":"Sand Oversized Tee","category":"oversized","color":"Beige","price":749,"mrp":1099,"tags":[],"stock":{"S":7,"M":7,"L":5,"XL":5},"imageUrl":"https://placehold.co/800x1000/png?text=Sand+Tee","imagePrompt":"sand beige oversized t-shirt"},
 {"id":"p8","slug":"botanical-print-tee","name":"Botanical Print Tee","category":"regular-fit","color":"Cream","price":599,"mrp":899,"tags":["print","new"],"stock":{"S":5,"M":8,"L":4,"XL":2},"imageUrl":"https://placehold.co/800x1000/png?text=Botanical+Tee","imagePrompt":"cream t-shirt with vintage flower artwork"},
 {"id":"p9","slug":"olive-essential-tee","name":"Olive Essential Tee","category":"regular-fit","color":"Olive","price":449,"mrp":699,"tags":[],"stock":{"S":9,"M":11,"L":9,"XL":6},"imageUrl":"https://placehold.co/800x1000/png?text=Olive+Tee","imagePrompt":"plain olive green regular fit t-shirt"},
 {"id":"p10","slug":"sunburst-print-tee","name":"Sunburst Print Tee","category":"regular-fit","color":"White","price":549,"mrp":799,"tags":["print"],"stock":{"S":0,"M":4,"L":6,"XL":3},"imageUrl":"https://placehold.co/800x1000/png?text=Sunburst+Tee","imagePrompt":"white t-shirt with black sunburst artwork"},
 {"id":"p11","slug":"black-pullover-hoodie","name":"Black Pullover Hoodie","category":"hoodies","color":"Black","price":1399,"mrp":1899,"tags":["bestseller"],"stock":{"S":3,"M":5,"L":5,"XL":2},"imageUrl":"https://placehold.co/800x1000/png?text=Black+Hoodie","imagePrompt":"plain black pullover hoodie"},
 {"id":"p12","slug":"cream-print-hoodie","name":"Cream Print Hoodie","category":"hoodies","color":"Cream","price":1499,"mrp":1999,"tags":["print","new"],"stock":{"S":2,"M":4,"L":3,"XL":1},"imageUrl":"https://placehold.co/800x1000/png?text=Cream+Hoodie","imagePrompt":"cream hoodie with abstract black brush artwork"},
 {"id":"p13","slug":"brown-zip-hoodie","name":"Brown Zip Hoodie","category":"hoodies","color":"Brown","price":1599,"mrp":2199,"tags":[],"stock":{"S":4,"M":4,"L":4,"XL":4},"imageUrl":"https://placehold.co/800x1000/png?text=Brown+Zip+Hoodie","imagePrompt":"washed brown zip hoodie"},
 {"id":"p14","slug":"number-08-jersey","name":"Number 08 Jersey","category":"football-jerseys","color":"Black","price":999,"mrp":1399,"tags":["new"],"stock":{"S":5,"M":7,"L":6,"XL":2},"imageUrl":"https://placehold.co/800x1000/png?text=08+Jersey","imagePrompt":"black football jersey with white number 08 and star sleeves"},
 {"id":"p15","slug":"white-retro-jersey","name":"White Retro Jersey","category":"football-jerseys","color":"White","price":949,"mrp":1299,"tags":[],"stock":{"S":3,"M":6,"L":0,"XL":3},"imageUrl":"https://placehold.co/800x1000/png?text=Retro+Jersey","imagePrompt":"white retro football jersey with black collar"},
 {"id":"p16","slug":"red-street-jersey","name":"Red Street Jersey","category":"football-jerseys","color":"Red","price":999,"mrp":1499,"tags":["bestseller"],"stock":{"S":4,"M":8,"L":8,"XL":4},"imageUrl":"https://placehold.co/800x1000/png?text=Red+Jersey","imagePrompt":"deep red streetwear football jersey with white trim"},
 {"id":"p17","slug":"tiger-graphic-tee","name":"Tiger Graphic Tee","category":"graphic-tees","color":"Black","price":699,"mrp":999,"tags":["print","new"],"stock":{"S":4,"M":8,"L":6,"XL":2},"imageUrl":"https://placehold.co/800x1000/png?text=Tiger+Tee","imagePrompt":"black tee with tiger artwork"},
 {"id":"p18","slug":"skyline-graphic-tee","name":"Skyline Graphic Tee","category":"graphic-tees","color":"White","price":649,"mrp":899,"tags":["print"],"stock":{"S":5,"M":5,"L":5,"XL":5},"imageUrl":"https://placehold.co/800x1000/png?text=Skyline+Tee","imagePrompt":"white tee with city skyline line art"},
 {"id":"p19","slug":"flame-graphic-tee","name":"Flame Graphic Tee","category":"graphic-tees","color":"Grey","price":749,"mrp":1099,"tags":["print","bestseller"],"stock":{"S":2,"M":7,"L":7,"XL":3},"imageUrl":"https://placehold.co/800x1000/png?text=Flame+Tee","imagePrompt":"washed grey tee with flame artwork"},
 {"id":"p20","slug":"black-classic-polo","name":"Black Classic Polo","category":"polos","color":"Black","price":799,"mrp":1199,"tags":["bestseller"],"stock":{"S":6,"M":9,"L":8,"XL":4},"imageUrl":"https://placehold.co/800x1000/png?text=Black+Polo","imagePrompt":"black polo shirt"},
 {"id":"p21","slug":"white-tipped-polo","name":"White Tipped Polo","category":"polos","color":"White","price":849,"mrp":1199,"tags":["new"],"stock":{"S":3,"M":6,"L":4,"XL":0},"imageUrl":"https://placehold.co/800x1000/png?text=Tipped+Polo","imagePrompt":"white polo with black collar tipping"},
 {"id":"p22","slug":"navy-knit-polo","name":"Navy Knit Polo","category":"polos","color":"Navy","price":999,"mrp":1399,"tags":[],"stock":{"S":2,"M":4,"L":4,"XL":2},"imageUrl":"https://placehold.co/800x1000/png?text=Navy+Polo","imagePrompt":"navy knitted polo"},
 {"id":"p23","slug":"grey-crew-sweatshirt","name":"Grey Crew Sweatshirt","category":"sweatshirts","color":"Grey","price":1099,"mrp":1599,"tags":["bestseller"],"stock":{"S":4,"M":6,"L":6,"XL":3},"imageUrl":"https://placehold.co/800x1000/png?text=Grey+Sweatshirt","imagePrompt":"grey crew neck sweatshirt"},
 {"id":"p24","slug":"black-print-sweatshirt","name":"Black Print Sweatshirt","category":"sweatshirts","color":"Black","price":1199,"mrp":1699,"tags":["print","new"],"stock":{"S":3,"M":5,"L":5,"XL":1},"imageUrl":"https://placehold.co/800x1000/png?text=Print+Sweatshirt","imagePrompt":"black sweatshirt with white star artwork"},
 {"id":"p25","slug":"cream-sweatshirt","name":"Cream Sweatshirt","category":"sweatshirts","color":"Cream","price":1049,"mrp":1499,"tags":[],"stock":{"S":0,"M":3,"L":5,"XL":2},"imageUrl":"https://placehold.co/800x1000/png?text=Cream+Sweatshirt","imagePrompt":"plain cream sweatshirt"},
 {"id":"p26","slug":"black-long-sleeve","name":"Black Long Sleeve Tee","category":"long-sleeves","color":"Black","price":699,"mrp":999,"tags":[],"stock":{"S":7,"M":9,"L":7,"XL":5},"imageUrl":"https://placehold.co/800x1000/png?text=Black+Long+Sleeve","imagePrompt":"black long sleeve tee"},
 {"id":"p27","slug":"olive-long-sleeve","name":"Olive Long Sleeve Tee","category":"long-sleeves","color":"Olive","price":729,"mrp":1049,"tags":["new"],"stock":{"S":4,"M":6,"L":6,"XL":2},"imageUrl":"https://placehold.co/800x1000/png?text=Olive+Long+Sleeve","imagePrompt":"olive long sleeve tee"},
 {"id":"p28","slug":"sleeve-print-tee","name":"Sleeve Print Tee","category":"long-sleeves","color":"White","price":799,"mrp":1099,"tags":["print"],"stock":{"S":3,"M":5,"L":4,"XL":2},"imageUrl":"https://placehold.co/800x1000/png?text=Sleeve+Print","imagePrompt":"white long sleeve tee with sleeve lettering shapes"},
 {"id":"p29","slug":"white-rib-tank","name":"White Rib Tank","category":"tank-tops","color":"White","price":349,"mrp":499,"tags":[],"stock":{"S":8,"M":10,"L":8,"XL":6},"imageUrl":"https://placehold.co/800x1000/png?text=Rib+Tank","imagePrompt":"white ribbed tank top"},
 {"id":"p30","slug":"black-gym-tank","name":"Black Gym Tank","category":"tank-tops","color":"Black","price":399,"mrp":599,"tags":["bestseller"],"stock":{"S":5,"M":8,"L":8,"XL":4},"imageUrl":"https://placehold.co/800x1000/png?text=Gym+Tank","imagePrompt":"black athletic tank top"},
 {"id":"p31","slug":"washed-print-tank","name":"Washed Print Tank","category":"tank-tops","color":"Grey","price":449,"mrp":649,"tags":["print"],"stock":{"S":0,"M":0,"L":0,"XL":0},"imageUrl":"https://placehold.co/800x1000/png?text=Print+Tank","imagePrompt":"washed grey tank with abstract print"},
 {"id":"p32","slug":"black-joggers","name":"Black Joggers","category":"joggers","color":"Black","price":999,"mrp":1499,"tags":["bestseller"],"stock":{"S":5,"M":9,"L":9,"XL":5},"imageUrl":"https://placehold.co/800x1000/png?text=Black+Joggers","imagePrompt":"black cotton joggers"},
 {"id":"p33","slug":"grey-joggers","name":"Grey Joggers","category":"joggers","color":"Grey","price":949,"mrp":1399,"tags":[],"stock":{"S":3,"M":7,"L":6,"XL":3},"imageUrl":"https://placehold.co/800x1000/png?text=Grey+Joggers","imagePrompt":"grey cotton joggers"},
 {"id":"p34","slug":"cargo-joggers","name":"Cargo Joggers","category":"joggers","color":"Olive","price":1199,"mrp":1699,"tags":["new"],"stock":{"S":2,"M":5,"L":5,"XL":2},"imageUrl":"https://placehold.co/800x1000/png?text=Cargo+Joggers","imagePrompt":"olive cargo joggers"},
 {"id":"p35","slug":"graffiti-graphic-tee","name":"Graffiti Graphic Tee","category":"graphic-tees","color":"Black","price":799,"mrp":1199,"tags":["print","new"],"stock":{"S":3,"M":6,"L":6,"XL":3},"imageUrl":"https://placehold.co/800x1000/png?text=Graffiti+Tee","imagePrompt":"black tee with abstract graffiti shapes"},
 {"id":"p36","slug":"beige-pocket-polo","name":"Beige Pocket Polo","category":"polos","color":"Beige","price":899,"mrp":1299,"tags":[],"stock":{"S":4,"M":5,"L":5,"XL":2},"imageUrl":"https://placehold.co/800x1000/png?text=Pocket+Polo","imagePrompt":"beige polo with chest pocket"}
]

coupons.json
[{"code":"WELCOME10","percent":10}]

user.json
{"id":"u1","name":"Test User","phone":"9000000000","email":"test@example.com",
 "addresses":[{"id":"a1","line1":"12 Sample Street","city":"Bengaluru","state":"Karnataka","pincode":"560001","isDefault":true}]}

orders.json
[{"orderId":"ORD1001","status":"SHIPPED","placedAt":"2026-11-28T10:30:00+05:30",
  "items":[{"productId":"p1","size":"M","qty":2,"price":499},{"productId":"p2","size":"L","qty":1,"price":699}],
  "subtotal":1697,"discount":170,"shipping":0,"total":1527},
 {"orderId":"ORD1002","status":"DELIVERED","placedAt":"2026-11-18T14:10:00+05:30",
  "items":[{"productId":"p5","size":"L","qty":1,"price":899},{"productId":"p9","size":"M","qty":1,"price":449}],
  "subtotal":1348,"discount":0,"shipping":0,"total":1348},
 {"orderId":"ORD1003","status":"PLACED","placedAt":"2026-11-30T09:15:00+05:30",
  "items":[{"productId":"p9","size":"S","qty":1,"price":449}],
  "subtotal":449,"discount":0,"shipping":79,"total":528},
 {"orderId":"ORD1004","status":"CANCELLED","placedAt":"2026-11-12T19:40:00+05:30",
  "items":[{"productId":"p14","size":"M","qty":2,"price":999}],
  "subtotal":1998,"discount":200,"shipping":0,"total":1798},
 {"orderId":"ORD1005","status":"RETURN_REQUESTED","placedAt":"2026-11-08T11:05:00+05:30",
  "items":[{"productId":"p12","size":"M","qty":1,"price":1499},{"productId":"p8","size":"L","qty":1,"price":599}],
  "subtotal":2098,"discount":0,"shipping":0,"total":2098}]

pages.json
[{"slug":"about","title":"About","body":"Sample text."},{"slug":"faq","title":"FAQ","body":"Sample text."},
 {"slug":"shipping","title":"Shipping","body":"Sample text."},{"slug":"returns","title":"Returns","body":"Sample text."},
 {"slug":"privacy","title":"Privacy","body":"Sample text."},{"slug":"terms","title":"Terms","body":"Sample text."}]

RULES
- Free shipping from Rs 999 after discount, else Rs 79
- WELCOME10 gives 10% off, rounded to the nearest rupee
- Any 6-digit pincode is serviceable in this demo
- Guests can use the cart; login is required at checkout
- Disable sizes with 0 stock; show Sold out when all are 0
- Show empty states; add image alt text and keyboard support
- Checkout is a demo: take no real payment or card details

DELIVERY ORDER
1. Setup, JSON files, services
2. Home, listing, detail
3. Cart and login
4. Checkout and orders
5. Account, info and custom pages
Build one component at a time in the numbered order within each step.
After each step, run the app, fix errors, and tell me what to test.