-- ============================================================================
-- SEED: GLOBAL SNACKS & LONG-SHELF-LIFE PACKAGED FOOD MARKETPLACE
-- Idempotent seed generated from src/data/globalSnacksSeed.js
-- ============================================================================
BEGIN;

INSERT INTO public.countries (code, name, slug, region, description, display_order, status) VALUES ('IND', 'India', 'india', 'South Asia', 'Regional Indian namkeen, bhujia, murukku, makhana, chikki, and shelf-stable traditional savouries.', 1, 'active') ON CONFLICT (code) DO NOTHING;
INSERT INTO public.countries (code, name, slug, region, description, display_order, status) VALUES ('KOR', 'South Korea', 'south-korea', 'East Asia', 'Authentic Korean instant ramen, Buldak spicy noodles, honey butter chips, seaweed snacks, and Choco Pie.', 2, 'active') ON CONFLICT (code) DO NOTHING;
INSERT INTO public.countries (code, name, slug, region, description, display_order, status) VALUES ('JPN', 'Japan', 'japan', 'East Asia', 'Japanese Pocky, matcha KitKat, senbei rice crackers, dry udon and soba noodles, and shelf-stable mochi.', 3, 'active') ON CONFLICT (code) DO NOTHING;
INSERT INTO public.countries (code, name, slug, region, description, display_order, status) VALUES ('USA', 'USA', 'usa', 'North America', 'Classic American chocolates, peanut butter cups, Cheetos, Pringles, Oreo, Takis Fuego, and snacks.', 4, 'active') ON CONFLICT (code) DO NOTHING;
INSERT INTO public.countries (code, name, slug, region, description, display_order, status) VALUES ('GBR', 'United Kingdom', 'united-kingdom', 'Europe', 'British Cadbury classics, McVitie''s digestives, Walkers crisps, Jaffa Cakes, shortbread, and sweets.', 5, 'active') ON CONFLICT (code) DO NOTHING;
INSERT INTO public.countries (code, name, slug, region, description, display_order, status) VALUES ('GER', 'Germany', 'germany', 'Europe', 'German Haribo gummies, Ritter Sport squares, Kinder chocolates, Knoppers wafers, and packaged pretzels.', 6, 'active') ON CONFLICT (code) DO NOTHING;
INSERT INTO public.countries (code, name, slug, region, description, display_order, status) VALUES ('THA', 'Thailand', 'thailand', 'Southeast Asia', 'Thai crispy seaweed, dried mango, coconut chips, Tom Yum instant noodles, and spicy peanuts.', 7, 'active') ON CONFLICT (code) DO NOTHING;
INSERT INTO public.countries (code, name, slug, region, description, display_order, status) VALUES ('MEX', 'Mexico', 'mexico', 'North America', 'Mexican tortilla chips, chili-lime corn snacks, Takis, churro chips, and tamarind candies.', 8, 'active') ON CONFLICT (code) DO NOTHING;
INSERT INTO public.countries (code, name, slug, region, description, display_order, status) VALUES ('TUR', 'Turkey', 'turkey', 'Middle East & Europe', 'Turkish delight, dried apricots and figs, sesame crackers, and shelf-stable packaged baklava.', 9, 'active') ON CONFLICT (code) DO NOTHING;
INSERT INTO public.countries (code, name, slug, region, description, display_order, status) VALUES ('BEL', 'Belgium', 'belgium', 'Europe', 'Belgian Lotus Biscoff caramelized biscuits and spread, chocolate bars, wafers, and pralines.', 10, 'active') ON CONFLICT (code) DO NOTHING;
INSERT INTO public.countries (code, name, slug, region, description, display_order, status) VALUES ('CHN', 'China', 'china', 'East Asia', 'Packaged Chinese instant noodles, spicy snacks, rice crackers, and shelf-stable savoury treats.', 11, 'active') ON CONFLICT (code) DO NOTHING;
INSERT INTO public.countries (code, name, slug, region, description, display_order, status) VALUES ('FRA', 'France', 'france', 'Europe', 'French packaged butter biscuits, wafers, chocolates, and long-shelf-life dry patisserie snacks.', 12, 'active') ON CONFLICT (code) DO NOTHING;
INSERT INTO public.countries (code, name, slug, region, description, display_order, status) VALUES ('ITA', 'Italy', 'italy', 'Europe', 'Italian packaged biscotti, dry breadsticks, chocolates, hazelnut spreads, and savoury crackers.', 13, 'active') ON CONFLICT (code) DO NOTHING;
INSERT INTO public.countries (code, name, slug, region, description, display_order, status) VALUES ('IDN', 'Indonesia', 'indonesia', 'Southeast Asia', 'Indonesian instant noodles, cassava chips, wafer rolls, and packaged tropical fruit snacks.', 14, 'active') ON CONFLICT (code) DO NOTHING;
INSERT INTO public.countries (code, name, slug, region, description, display_order, status) VALUES ('MYS', 'Malaysia', 'malaysia', 'Southeast Asia', 'Malaysian prawn crackers, packaged instant noodles, coconut snacks, and imported biscuits.', 15, 'active') ON CONFLICT (code) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) VALUES ('Chips & Crisps', 'chips-crisps', NULL, 'Packaged potato, tortilla, corn, banana, rice, prawn, and multigrain crisps from around the world.', 1, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) VALUES ('Chocolates & Cocoa Treats', 'chocolates-cocoa-treats', NULL, 'Imported chocolate bars, wafers, truffles, filled chocolates, and cocoa treats.', 2, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) VALUES ('Candies & Sweets', 'candies-sweets', NULL, 'Shelf-stable gummies, jellies, sour candies, hard candies, toffees, and international sweets.', 3, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) VALUES ('Biscuits, Cookies & Wafers', 'biscuits-cookies-wafers', NULL, 'Packaged international cookies, butter biscuits, shortbread, crackers, and wafers.', 4, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) VALUES ('Nuts & Seeds', 'nuts-seeds', NULL, 'Sealed roasted, salted, flavoured, and chocolate-coated nuts and seeds.', 5, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) VALUES ('Popcorn & Puffed Snacks', 'popcorn-puffed-snacks', NULL, 'Packaged butter, caramel, and cheese popcorn, corn puffs, and rice puffs.', 6, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) VALUES ('Savoury & Spicy Snacks', 'savoury-spicy-snacks', NULL, 'Pretzels, spicy mixtures, Indian namkeen, seaweed snacks, wasabi peas, and rice crackers.', 7, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) VALUES ('Traditional & Regional Snacks', 'traditional-regional-snacks', NULL, 'Shelf-stable regional snacks including murukku, chakli, chikki, Japanese senbei, and Turkish delight.', 8, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) VALUES ('Dried Fruits & Fruit Snacks', 'dried-fruits-fruit-snacks', NULL, 'Dehydrated, freeze-dried, and preserved packaged fruits and fruit chips.', 9, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) VALUES ('Healthy & Protein Snacks', 'healthy-protein-snacks', NULL, 'Packaged protein bars, granola bars, roasted makhana, trail mixes, and seed bars.', 10, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) VALUES ('Instant Noodles & Packaged Ramen', 'instant-noodles-packaged-ramen', NULL, 'Commercially packaged dry instant ramen, stir-fry noodles, cup noodles, udon, soba, and rice noodles.', 11, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) VALUES ('International Packaged Snacks', 'international-packaged-snacks', NULL, 'Curated packaged snacks organized by international snacking tradition.', 12, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) VALUES ('Packaged Bakery & Dry Snacks', 'packaged-bakery-dry-snacks', NULL, 'Commercially sealed, long-shelf-life rusks, biscotti, breadsticks, wafers, and dry biscuits.', 13, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) VALUES ('Breakfast & Cereal Snacks', 'breakfast-cereal-snacks', NULL, 'Shelf-stable cornflakes, granola, muesli, oats, cereal bars, and dry pancake mixes.', 14, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) VALUES ('Packaged Snack Ingredients & Toppings', 'packaged-snack-ingredients-toppings', NULL, 'Secondary category: shelf-stable spreads, nut butters, baking chocolate, and dry snack seasonings.', 15, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Potato Chips', 'potato-chips', p.id, 'Potato Chips — shelf-stable packaged products under Chips & Crisps.', 101, 'active' FROM public.categories p WHERE p.slug = 'chips-crisps' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Tortilla Chips', 'tortilla-chips', p.id, 'Tortilla Chips — shelf-stable packaged products under Chips & Crisps.', 102, 'active' FROM public.categories p WHERE p.slug = 'chips-crisps' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Nachos', 'nachos', p.id, 'Nachos — shelf-stable packaged products under Chips & Crisps.', 103, 'active' FROM public.categories p WHERE p.slug = 'chips-crisps' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Corn Chips', 'corn-chips', p.id, 'Corn Chips — shelf-stable packaged products under Chips & Crisps.', 104, 'active' FROM public.categories p WHERE p.slug = 'chips-crisps' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Banana Chips', 'banana-chips', p.id, 'Banana Chips — shelf-stable packaged products under Chips & Crisps.', 105, 'active' FROM public.categories p WHERE p.slug = 'chips-crisps' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Vegetable Chips', 'vegetable-chips', p.id, 'Vegetable Chips — shelf-stable packaged products under Chips & Crisps.', 106, 'active' FROM public.categories p WHERE p.slug = 'chips-crisps' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Prawn Crackers', 'prawn-crackers', p.id, 'Prawn Crackers — shelf-stable packaged products under Chips & Crisps.', 107, 'active' FROM public.categories p WHERE p.slug = 'chips-crisps' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Rice Chips', 'rice-chips', p.id, 'Rice Chips — shelf-stable packaged products under Chips & Crisps.', 108, 'active' FROM public.categories p WHERE p.slug = 'chips-crisps' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Multigrain Chips', 'multigrain-chips', p.id, 'Multigrain Chips — shelf-stable packaged products under Chips & Crisps.', 109, 'active' FROM public.categories p WHERE p.slug = 'chips-crisps' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Flavoured Chips', 'flavoured-chips', p.id, 'Flavoured Chips — shelf-stable packaged products under Chips & Crisps.', 110, 'active' FROM public.categories p WHERE p.slug = 'chips-crisps' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Sweet Potato Chips', 'sweet-potato-chips', p.id, 'Sweet Potato Chips — shelf-stable packaged products under Chips & Crisps.', 111, 'active' FROM public.categories p WHERE p.slug = 'chips-crisps' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Milk Chocolate', 'milk-chocolate', p.id, 'Milk Chocolate — shelf-stable packaged products under Chocolates & Cocoa Treats.', 201, 'active' FROM public.categories p WHERE p.slug = 'chocolates-cocoa-treats' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Dark Chocolate', 'dark-chocolate', p.id, 'Dark Chocolate — shelf-stable packaged products under Chocolates & Cocoa Treats.', 202, 'active' FROM public.categories p WHERE p.slug = 'chocolates-cocoa-treats' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'White Chocolate', 'white-chocolate', p.id, 'White Chocolate — shelf-stable packaged products under Chocolates & Cocoa Treats.', 203, 'active' FROM public.categories p WHERE p.slug = 'chocolates-cocoa-treats' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Chocolate Bars', 'chocolate-bars', p.id, 'Chocolate Bars — shelf-stable packaged products under Chocolates & Cocoa Treats.', 204, 'active' FROM public.categories p WHERE p.slug = 'chocolates-cocoa-treats' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Chocolate Wafers', 'chocolate-wafers', p.id, 'Chocolate Wafers — shelf-stable packaged products under Chocolates & Cocoa Treats.', 205, 'active' FROM public.categories p WHERE p.slug = 'chocolates-cocoa-treats' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Filled Chocolates', 'filled-chocolates', p.id, 'Filled Chocolates — shelf-stable packaged products under Chocolates & Cocoa Treats.', 206, 'active' FROM public.categories p WHERE p.slug = 'chocolates-cocoa-treats' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Chocolate Truffles', 'chocolate-truffles', p.id, 'Chocolate Truffles — shelf-stable packaged products under Chocolates & Cocoa Treats.', 207, 'active' FROM public.categories p WHERE p.slug = 'chocolates-cocoa-treats' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Chocolate Bites', 'chocolate-bites', p.id, 'Chocolate Bites — shelf-stable packaged products under Chocolates & Cocoa Treats.', 208, 'active' FROM public.categories p WHERE p.slug = 'chocolates-cocoa-treats' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Chocolate Coated Nuts', 'chocolate-coated-nuts', p.id, 'Chocolate Coated Nuts — shelf-stable packaged products under Chocolates & Cocoa Treats.', 209, 'active' FROM public.categories p WHERE p.slug = 'chocolates-cocoa-treats' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Imported Chocolates', 'imported-chocolates', p.id, 'Imported Chocolates — shelf-stable packaged products under Chocolates & Cocoa Treats.', 210, 'active' FROM public.categories p WHERE p.slug = 'chocolates-cocoa-treats' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Premium Chocolate', 'premium-chocolate', p.id, 'Premium Chocolate — shelf-stable packaged products under Chocolates & Cocoa Treats.', 211, 'active' FROM public.categories p WHERE p.slug = 'chocolates-cocoa-treats' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Gummy Bears', 'gummy-bears', p.id, 'Gummy Bears — shelf-stable packaged products under Candies & Sweets.', 301, 'active' FROM public.categories p WHERE p.slug = 'candies-sweets' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Jelly Candies', 'jelly-candies', p.id, 'Jelly Candies — shelf-stable packaged products under Candies & Sweets.', 302, 'active' FROM public.categories p WHERE p.slug = 'candies-sweets' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Sour Candies', 'sour-candies', p.id, 'Sour Candies — shelf-stable packaged products under Candies & Sweets.', 303, 'active' FROM public.categories p WHERE p.slug = 'candies-sweets' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Hard Candies', 'hard-candies', p.id, 'Hard Candies — shelf-stable packaged products under Candies & Sweets.', 304, 'active' FROM public.categories p WHERE p.slug = 'candies-sweets' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Lollipops', 'lollipops', p.id, 'Lollipops — shelf-stable packaged products under Candies & Sweets.', 305, 'active' FROM public.categories p WHERE p.slug = 'candies-sweets' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Toffees', 'toffees', p.id, 'Toffees — shelf-stable packaged products under Candies & Sweets.', 306, 'active' FROM public.categories p WHERE p.slug = 'candies-sweets' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Chewy Candies', 'chewy-candies', p.id, 'Chewy Candies — shelf-stable packaged products under Candies & Sweets.', 307, 'active' FROM public.categories p WHERE p.slug = 'candies-sweets' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Marshmallows', 'marshmallows', p.id, 'Marshmallows — shelf-stable packaged products under Candies & Sweets.', 308, 'active' FROM public.categories p WHERE p.slug = 'candies-sweets' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Caramels', 'caramels', p.id, 'Caramels — shelf-stable packaged products under Candies & Sweets.', 309, 'active' FROM public.categories p WHERE p.slug = 'candies-sweets' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Mints', 'mints', p.id, 'Mints — shelf-stable packaged products under Candies & Sweets.', 310, 'active' FROM public.categories p WHERE p.slug = 'candies-sweets' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Fruit Candies', 'fruit-candies', p.id, 'Fruit Candies — shelf-stable packaged products under Candies & Sweets.', 311, 'active' FROM public.categories p WHERE p.slug = 'candies-sweets' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'International Sweets', 'international-sweets', p.id, 'International Sweets — shelf-stable packaged products under Candies & Sweets.', 312, 'active' FROM public.categories p WHERE p.slug = 'candies-sweets' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Chocolate Cookies', 'chocolate-cookies', p.id, 'Chocolate Cookies — shelf-stable packaged products under Biscuits, Cookies & Wafers.', 401, 'active' FROM public.categories p WHERE p.slug = 'biscuits-cookies-wafers' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Butter Cookies', 'butter-cookies', p.id, 'Butter Cookies — shelf-stable packaged products under Biscuits, Cookies & Wafers.', 402, 'active' FROM public.categories p WHERE p.slug = 'biscuits-cookies-wafers' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Cream Biscuits', 'cream-biscuits', p.id, 'Cream Biscuits — shelf-stable packaged products under Biscuits, Cookies & Wafers.', 403, 'active' FROM public.categories p WHERE p.slug = 'biscuits-cookies-wafers' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Sandwich Cookies', 'sandwich-cookies', p.id, 'Sandwich Cookies — shelf-stable packaged products under Biscuits, Cookies & Wafers.', 404, 'active' FROM public.categories p WHERE p.slug = 'biscuits-cookies-wafers' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Digestive Biscuits', 'digestive-biscuits', p.id, 'Digestive Biscuits — shelf-stable packaged products under Biscuits, Cookies & Wafers.', 405, 'active' FROM public.categories p WHERE p.slug = 'biscuits-cookies-wafers' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Shortbread', 'shortbread', p.id, 'Shortbread — shelf-stable packaged products under Biscuits, Cookies & Wafers.', 406, 'active' FROM public.categories p WHERE p.slug = 'biscuits-cookies-wafers' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Chocolate Wafers', 'biscuits-chocolate-wafers', p.id, 'Chocolate Wafers — shelf-stable packaged products under Biscuits, Cookies & Wafers.', 407, 'active' FROM public.categories p WHERE p.slug = 'biscuits-cookies-wafers' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Vanilla Wafers', 'vanilla-wafers', p.id, 'Vanilla Wafers — shelf-stable packaged products under Biscuits, Cookies & Wafers.', 408, 'active' FROM public.categories p WHERE p.slug = 'biscuits-cookies-wafers' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Crackers', 'crackers', p.id, 'Crackers — shelf-stable packaged products under Biscuits, Cookies & Wafers.', 409, 'active' FROM public.categories p WHERE p.slug = 'biscuits-cookies-wafers' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Salted Biscuits', 'salted-biscuits', p.id, 'Salted Biscuits — shelf-stable packaged products under Biscuits, Cookies & Wafers.', 410, 'active' FROM public.categories p WHERE p.slug = 'biscuits-cookies-wafers' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'International Cookies', 'international-cookies', p.id, 'International Cookies — shelf-stable packaged products under Biscuits, Cookies & Wafers.', 411, 'active' FROM public.categories p WHERE p.slug = 'biscuits-cookies-wafers' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Almonds', 'almonds', p.id, 'Almonds — shelf-stable packaged products under Nuts & Seeds.', 501, 'active' FROM public.categories p WHERE p.slug = 'nuts-seeds' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Cashews', 'cashews', p.id, 'Cashews — shelf-stable packaged products under Nuts & Seeds.', 502, 'active' FROM public.categories p WHERE p.slug = 'nuts-seeds' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Pistachios', 'pistachios', p.id, 'Pistachios — shelf-stable packaged products under Nuts & Seeds.', 503, 'active' FROM public.categories p WHERE p.slug = 'nuts-seeds' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Peanuts', 'peanuts', p.id, 'Peanuts — shelf-stable packaged products under Nuts & Seeds.', 504, 'active' FROM public.categories p WHERE p.slug = 'nuts-seeds' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Walnuts', 'walnuts', p.id, 'Walnuts — shelf-stable packaged products under Nuts & Seeds.', 505, 'active' FROM public.categories p WHERE p.slug = 'nuts-seeds' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Hazelnuts', 'hazelnuts', p.id, 'Hazelnuts — shelf-stable packaged products under Nuts & Seeds.', 506, 'active' FROM public.categories p WHERE p.slug = 'nuts-seeds' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Mixed Nuts', 'mixed-nuts', p.id, 'Mixed Nuts — shelf-stable packaged products under Nuts & Seeds.', 507, 'active' FROM public.categories p WHERE p.slug = 'nuts-seeds' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Pumpkin Seeds', 'pumpkin-seeds', p.id, 'Pumpkin Seeds — shelf-stable packaged products under Nuts & Seeds.', 508, 'active' FROM public.categories p WHERE p.slug = 'nuts-seeds' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Sunflower Seeds', 'sunflower-seeds', p.id, 'Sunflower Seeds — shelf-stable packaged products under Nuts & Seeds.', 509, 'active' FROM public.categories p WHERE p.slug = 'nuts-seeds' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Roasted Nuts', 'roasted-nuts', p.id, 'Roasted Nuts — shelf-stable packaged products under Nuts & Seeds.', 510, 'active' FROM public.categories p WHERE p.slug = 'nuts-seeds' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Flavoured Nuts', 'flavoured-nuts', p.id, 'Flavoured Nuts — shelf-stable packaged products under Nuts & Seeds.', 511, 'active' FROM public.categories p WHERE p.slug = 'nuts-seeds' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Chocolate Coated Nuts', 'nuts-chocolate-coated-nuts', p.id, 'Chocolate Coated Nuts — shelf-stable packaged products under Nuts & Seeds.', 512, 'active' FROM public.categories p WHERE p.slug = 'nuts-seeds' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Butter Popcorn', 'butter-popcorn', p.id, 'Butter Popcorn — shelf-stable packaged products under Popcorn & Puffed Snacks.', 601, 'active' FROM public.categories p WHERE p.slug = 'popcorn-puffed-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Caramel Popcorn', 'caramel-popcorn', p.id, 'Caramel Popcorn — shelf-stable packaged products under Popcorn & Puffed Snacks.', 602, 'active' FROM public.categories p WHERE p.slug = 'popcorn-puffed-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Cheese Popcorn', 'cheese-popcorn', p.id, 'Cheese Popcorn — shelf-stable packaged products under Popcorn & Puffed Snacks.', 603, 'active' FROM public.categories p WHERE p.slug = 'popcorn-puffed-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Sweet Popcorn', 'sweet-popcorn', p.id, 'Sweet Popcorn — shelf-stable packaged products under Popcorn & Puffed Snacks.', 604, 'active' FROM public.categories p WHERE p.slug = 'popcorn-puffed-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Corn Puffs', 'corn-puffs', p.id, 'Corn Puffs — shelf-stable packaged products under Popcorn & Puffed Snacks.', 605, 'active' FROM public.categories p WHERE p.slug = 'popcorn-puffed-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Rice Puffs', 'rice-puffs', p.id, 'Rice Puffs — shelf-stable packaged products under Popcorn & Puffed Snacks.', 606, 'active' FROM public.categories p WHERE p.slug = 'popcorn-puffed-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Cheese Balls', 'cheese-balls', p.id, 'Cheese Balls — shelf-stable packaged products under Popcorn & Puffed Snacks.', 607, 'active' FROM public.categories p WHERE p.slug = 'popcorn-puffed-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Puffed Rice Snacks', 'puffed-rice-snacks', p.id, 'Puffed Rice Snacks — shelf-stable packaged products under Popcorn & Puffed Snacks.', 608, 'active' FROM public.categories p WHERE p.slug = 'popcorn-puffed-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Flavoured Puffed Snacks', 'flavoured-puffed-snacks', p.id, 'Flavoured Puffed Snacks — shelf-stable packaged products under Popcorn & Puffed Snacks.', 609, 'active' FROM public.categories p WHERE p.slug = 'popcorn-puffed-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Pretzels', 'pretzels', p.id, 'Pretzels — shelf-stable packaged products under Savoury & Spicy Snacks.', 701, 'active' FROM public.categories p WHERE p.slug = 'savoury-spicy-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Snack Mixes', 'snack-mixes', p.id, 'Snack Mixes — shelf-stable packaged products under Savoury & Spicy Snacks.', 702, 'active' FROM public.categories p WHERE p.slug = 'savoury-spicy-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Spicy Mixtures', 'spicy-mixtures', p.id, 'Spicy Mixtures — shelf-stable packaged products under Savoury & Spicy Snacks.', 703, 'active' FROM public.categories p WHERE p.slug = 'savoury-spicy-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Indian Namkeen', 'indian-namkeen', p.id, 'Indian Namkeen — shelf-stable packaged products under Savoury & Spicy Snacks.', 704, 'active' FROM public.categories p WHERE p.slug = 'savoury-spicy-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Sev and Bhujia', 'sev-and-bhujia', p.id, 'Sev and Bhujia — shelf-stable packaged products under Savoury & Spicy Snacks.', 705, 'active' FROM public.categories p WHERE p.slug = 'savoury-spicy-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Roasted Chickpeas', 'roasted-chickpeas', p.id, 'Roasted Chickpeas — shelf-stable packaged products under Savoury & Spicy Snacks.', 706, 'active' FROM public.categories p WHERE p.slug = 'savoury-spicy-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Rice Crackers', 'rice-crackers', p.id, 'Rice Crackers — shelf-stable packaged products under Savoury & Spicy Snacks.', 707, 'active' FROM public.categories p WHERE p.slug = 'savoury-spicy-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Wasabi Peas', 'wasabi-peas', p.id, 'Wasabi Peas — shelf-stable packaged products under Savoury & Spicy Snacks.', 708, 'active' FROM public.categories p WHERE p.slug = 'savoury-spicy-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Seaweed Snacks', 'seaweed-snacks', p.id, 'Seaweed Snacks — shelf-stable packaged products under Savoury & Spicy Snacks.', 709, 'active' FROM public.categories p WHERE p.slug = 'savoury-spicy-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Cheese Bites', 'cheese-bites', p.id, 'Cheese Bites — shelf-stable packaged products under Savoury & Spicy Snacks.', 710, 'active' FROM public.categories p WHERE p.slug = 'savoury-spicy-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Spicy Peanuts', 'spicy-peanuts', p.id, 'Spicy Peanuts — shelf-stable packaged products under Savoury & Spicy Snacks.', 711, 'active' FROM public.categories p WHERE p.slug = 'savoury-spicy-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Savoury Crackers', 'savoury-crackers', p.id, 'Savoury Crackers — shelf-stable packaged products under Savoury & Spicy Snacks.', 712, 'active' FROM public.categories p WHERE p.slug = 'savoury-spicy-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Indian Murukku', 'indian-murukku', p.id, 'Indian Murukku — shelf-stable packaged products under Traditional & Regional Snacks.', 801, 'active' FROM public.categories p WHERE p.slug = 'traditional-regional-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Chakli', 'chakli', p.id, 'Chakli — shelf-stable packaged products under Traditional & Regional Snacks.', 802, 'active' FROM public.categories p WHERE p.slug = 'traditional-regional-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Banana Wafers', 'banana-wafers', p.id, 'Banana Wafers — shelf-stable packaged products under Traditional & Regional Snacks.', 803, 'active' FROM public.categories p WHERE p.slug = 'traditional-regional-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Chikki', 'chikki', p.id, 'Chikki — shelf-stable packaged products under Traditional & Regional Snacks.', 804, 'active' FROM public.categories p WHERE p.slug = 'traditional-regional-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Japanese Senbei', 'japanese-senbei', p.id, 'Japanese Senbei — shelf-stable packaged products under Traditional & Regional Snacks.', 805, 'active' FROM public.categories p WHERE p.slug = 'traditional-regional-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Japanese Rice Crackers', 'japanese-rice-crackers', p.id, 'Japanese Rice Crackers — shelf-stable packaged products under Traditional & Regional Snacks.', 806, 'active' FROM public.categories p WHERE p.slug = 'traditional-regional-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Korean Seaweed Snacks', 'korean-seaweed-snacks', p.id, 'Korean Seaweed Snacks — shelf-stable packaged products under Traditional & Regional Snacks.', 807, 'active' FROM public.categories p WHERE p.slug = 'traditional-regional-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Turkish Delight', 'turkish-delight', p.id, 'Turkish Delight — shelf-stable packaged products under Traditional & Regional Snacks.', 808, 'active' FROM public.categories p WHERE p.slug = 'traditional-regional-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Packaged Baklava', 'packaged-baklava', p.id, 'Packaged Baklava — shelf-stable packaged products under Traditional & Regional Snacks.', 809, 'active' FROM public.categories p WHERE p.slug = 'traditional-regional-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Regional Indian Snacks', 'regional-indian-snacks', p.id, 'Regional Indian Snacks — shelf-stable packaged products under Traditional & Regional Snacks.', 810, 'active' FROM public.categories p WHERE p.slug = 'traditional-regional-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'International Traditional Snacks', 'international-traditional-snacks', p.id, 'International Traditional Snacks — shelf-stable packaged products under Traditional & Regional Snacks.', 811, 'active' FROM public.categories p WHERE p.slug = 'traditional-regional-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Dried Mango', 'dried-mango', p.id, 'Dried Mango — shelf-stable packaged products under Dried Fruits & Fruit Snacks.', 901, 'active' FROM public.categories p WHERE p.slug = 'dried-fruits-fruit-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Dried Pineapple', 'dried-pineapple', p.id, 'Dried Pineapple — shelf-stable packaged products under Dried Fruits & Fruit Snacks.', 902, 'active' FROM public.categories p WHERE p.slug = 'dried-fruits-fruit-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Dried Strawberries', 'dried-strawberries', p.id, 'Dried Strawberries — shelf-stable packaged products under Dried Fruits & Fruit Snacks.', 903, 'active' FROM public.categories p WHERE p.slug = 'dried-fruits-fruit-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Dried Cranberries', 'dried-cranberries', p.id, 'Dried Cranberries — shelf-stable packaged products under Dried Fruits & Fruit Snacks.', 904, 'active' FROM public.categories p WHERE p.slug = 'dried-fruits-fruit-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Raisins', 'raisins', p.id, 'Raisins — shelf-stable packaged products under Dried Fruits & Fruit Snacks.', 905, 'active' FROM public.categories p WHERE p.slug = 'dried-fruits-fruit-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Dates', 'dates', p.id, 'Dates — shelf-stable packaged products under Dried Fruits & Fruit Snacks.', 906, 'active' FROM public.categories p WHERE p.slug = 'dried-fruits-fruit-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Dried Apricots', 'dried-apricots', p.id, 'Dried Apricots — shelf-stable packaged products under Dried Fruits & Fruit Snacks.', 907, 'active' FROM public.categories p WHERE p.slug = 'dried-fruits-fruit-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Dried Figs', 'dried-figs', p.id, 'Dried Figs — shelf-stable packaged products under Dried Fruits & Fruit Snacks.', 908, 'active' FROM public.categories p WHERE p.slug = 'dried-fruits-fruit-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Fruit Rolls', 'fruit-rolls', p.id, 'Fruit Rolls — shelf-stable packaged products under Dried Fruits & Fruit Snacks.', 909, 'active' FROM public.categories p WHERE p.slug = 'dried-fruits-fruit-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Freeze-Dried Fruits', 'freeze-dried-fruits', p.id, 'Freeze-Dried Fruits — shelf-stable packaged products under Dried Fruits & Fruit Snacks.', 910, 'active' FROM public.categories p WHERE p.slug = 'dried-fruits-fruit-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Fruit Chips', 'fruit-chips', p.id, 'Fruit Chips — shelf-stable packaged products under Dried Fruits & Fruit Snacks.', 911, 'active' FROM public.categories p WHERE p.slug = 'dried-fruits-fruit-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Dried Coconut', 'dried-coconut', p.id, 'Dried Coconut — shelf-stable packaged products under Dried Fruits & Fruit Snacks.', 912, 'active' FROM public.categories p WHERE p.slug = 'dried-fruits-fruit-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Protein Bars', 'protein-bars', p.id, 'Protein Bars — shelf-stable packaged products under Healthy & Protein Snacks.', 1001, 'active' FROM public.categories p WHERE p.slug = 'healthy-protein-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Granola Bars', 'granola-bars', p.id, 'Granola Bars — shelf-stable packaged products under Healthy & Protein Snacks.', 1002, 'active' FROM public.categories p WHERE p.slug = 'healthy-protein-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Energy Bites', 'energy-bites', p.id, 'Energy Bites — shelf-stable packaged products under Healthy & Protein Snacks.', 1003, 'active' FROM public.categories p WHERE p.slug = 'healthy-protein-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Multigrain Chips', 'healthy-multigrain-chips', p.id, 'Multigrain Chips — shelf-stable packaged products under Healthy & Protein Snacks.', 1004, 'active' FROM public.categories p WHERE p.slug = 'healthy-protein-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Roasted Makhana', 'roasted-makhana', p.id, 'Roasted Makhana — shelf-stable packaged products under Healthy & Protein Snacks.', 1005, 'active' FROM public.categories p WHERE p.slug = 'healthy-protein-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Trail Mix', 'trail-mix', p.id, 'Trail Mix — shelf-stable packaged products under Healthy & Protein Snacks.', 1006, 'active' FROM public.categories p WHERE p.slug = 'healthy-protein-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Seed Bars', 'seed-bars', p.id, 'Seed Bars — shelf-stable packaged products under Healthy & Protein Snacks.', 1007, 'active' FROM public.categories p WHERE p.slug = 'healthy-protein-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Roasted Chickpeas', 'healthy-roasted-chickpeas', p.id, 'Roasted Chickpeas — shelf-stable packaged products under Healthy & Protein Snacks.', 1008, 'active' FROM public.categories p WHERE p.slug = 'healthy-protein-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Low-Sugar Packaged Snacks', 'low-sugar-packaged-snacks', p.id, 'Low-Sugar Packaged Snacks — shelf-stable packaged products under Healthy & Protein Snacks.', 1009, 'active' FROM public.categories p WHERE p.slug = 'healthy-protein-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'High-Protein Snack Mixes', 'high-protein-snack-mixes', p.id, 'High-Protein Snack Mixes — shelf-stable packaged products under Healthy & Protein Snacks.', 1010, 'active' FROM public.categories p WHERE p.slug = 'healthy-protein-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Korean Ramen', 'korean-ramen', p.id, 'Korean Ramen — shelf-stable packaged products under Instant Noodles & Packaged Ramen.', 1101, 'active' FROM public.categories p WHERE p.slug = 'instant-noodles-packaged-ramen' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Japanese Ramen', 'japanese-ramen', p.id, 'Japanese Ramen — shelf-stable packaged products under Instant Noodles & Packaged Ramen.', 1102, 'active' FROM public.categories p WHERE p.slug = 'instant-noodles-packaged-ramen' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Chinese Instant Noodles', 'chinese-instant-noodles', p.id, 'Chinese Instant Noodles — shelf-stable packaged products under Instant Noodles & Packaged Ramen.', 1103, 'active' FROM public.categories p WHERE p.slug = 'instant-noodles-packaged-ramen' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Thai Instant Noodles', 'thai-instant-noodles', p.id, 'Thai Instant Noodles — shelf-stable packaged products under Instant Noodles & Packaged Ramen.', 1104, 'active' FROM public.categories p WHERE p.slug = 'instant-noodles-packaged-ramen' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Indian Instant Noodles', 'indian-instant-noodles', p.id, 'Indian Instant Noodles — shelf-stable packaged products under Instant Noodles & Packaged Ramen.', 1105, 'active' FROM public.categories p WHERE p.slug = 'instant-noodles-packaged-ramen' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Cup Noodles', 'cup-noodles', p.id, 'Cup Noodles — shelf-stable packaged products under Instant Noodles & Packaged Ramen.', 1106, 'active' FROM public.categories p WHERE p.slug = 'instant-noodles-packaged-ramen' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Packaged Stir-Fry Noodles', 'packaged-stir-fry-noodles', p.id, 'Packaged Stir-Fry Noodles — shelf-stable packaged products under Instant Noodles & Packaged Ramen.', 1107, 'active' FROM public.categories p WHERE p.slug = 'instant-noodles-packaged-ramen' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Dry Udon Noodles', 'dry-udon-noodles', p.id, 'Dry Udon Noodles — shelf-stable packaged products under Instant Noodles & Packaged Ramen.', 1108, 'active' FROM public.categories p WHERE p.slug = 'instant-noodles-packaged-ramen' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Dry Soba Noodles', 'dry-soba-noodles', p.id, 'Dry Soba Noodles — shelf-stable packaged products under Instant Noodles & Packaged Ramen.', 1109, 'active' FROM public.categories p WHERE p.slug = 'instant-noodles-packaged-ramen' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Rice Noodles', 'rice-noodles', p.id, 'Rice Noodles — shelf-stable packaged products under Instant Noodles & Packaged Ramen.', 1110, 'active' FROM public.categories p WHERE p.slug = 'instant-noodles-packaged-ramen' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Glass Noodles', 'glass-noodles', p.id, 'Glass Noodles — shelf-stable packaged products under Instant Noodles & Packaged Ramen.', 1111, 'active' FROM public.categories p WHERE p.slug = 'instant-noodles-packaged-ramen' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Vermicelli', 'vermicelli', p.id, 'Vermicelli — shelf-stable packaged products under Instant Noodles & Packaged Ramen.', 1112, 'active' FROM public.categories p WHERE p.slug = 'instant-noodles-packaged-ramen' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Japanese Snacks', 'japanese-snacks', p.id, 'Japanese Snacks — shelf-stable packaged products under International Packaged Snacks.', 1201, 'active' FROM public.categories p WHERE p.slug = 'international-packaged-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Korean Snacks', 'korean-snacks', p.id, 'Korean Snacks — shelf-stable packaged products under International Packaged Snacks.', 1202, 'active' FROM public.categories p WHERE p.slug = 'international-packaged-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'American Snacks', 'american-snacks', p.id, 'American Snacks — shelf-stable packaged products under International Packaged Snacks.', 1203, 'active' FROM public.categories p WHERE p.slug = 'international-packaged-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'British Snacks', 'british-snacks', p.id, 'British Snacks — shelf-stable packaged products under International Packaged Snacks.', 1204, 'active' FROM public.categories p WHERE p.slug = 'international-packaged-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'European Snacks', 'european-snacks', p.id, 'European Snacks — shelf-stable packaged products under International Packaged Snacks.', 1205, 'active' FROM public.categories p WHERE p.slug = 'international-packaged-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Chinese Snacks', 'chinese-snacks', p.id, 'Chinese Snacks — shelf-stable packaged products under International Packaged Snacks.', 1206, 'active' FROM public.categories p WHERE p.slug = 'international-packaged-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Thai Snacks', 'thai-snacks', p.id, 'Thai Snacks — shelf-stable packaged products under International Packaged Snacks.', 1207, 'active' FROM public.categories p WHERE p.slug = 'international-packaged-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Mexican Snacks', 'mexican-snacks', p.id, 'Mexican Snacks — shelf-stable packaged products under International Packaged Snacks.', 1208, 'active' FROM public.categories p WHERE p.slug = 'international-packaged-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Turkish Snacks', 'turkish-snacks', p.id, 'Turkish Snacks — shelf-stable packaged products under International Packaged Snacks.', 1209, 'active' FROM public.categories p WHERE p.slug = 'international-packaged-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Indonesian Snacks', 'indonesian-snacks', p.id, 'Indonesian Snacks — shelf-stable packaged products under International Packaged Snacks.', 1210, 'active' FROM public.categories p WHERE p.slug = 'international-packaged-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Malaysian Snacks', 'malaysian-snacks', p.id, 'Malaysian Snacks — shelf-stable packaged products under International Packaged Snacks.', 1211, 'active' FROM public.categories p WHERE p.slug = 'international-packaged-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Middle Eastern Snacks', 'middle-eastern-snacks', p.id, 'Middle Eastern Snacks — shelf-stable packaged products under International Packaged Snacks.', 1212, 'active' FROM public.categories p WHERE p.slug = 'international-packaged-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Packaged Rusks', 'packaged-rusks', p.id, 'Packaged Rusks — shelf-stable packaged products under Packaged Bakery & Dry Snacks.', 1301, 'active' FROM public.categories p WHERE p.slug = 'packaged-bakery-dry-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Cake Rusks', 'cake-rusks', p.id, 'Cake Rusks — shelf-stable packaged products under Packaged Bakery & Dry Snacks.', 1302, 'active' FROM public.categories p WHERE p.slug = 'packaged-bakery-dry-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Packaged Toast', 'packaged-toast', p.id, 'Packaged Toast — shelf-stable packaged products under Packaged Bakery & Dry Snacks.', 1303, 'active' FROM public.categories p WHERE p.slug = 'packaged-bakery-dry-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Dry Breadsticks', 'dry-breadsticks', p.id, 'Dry Breadsticks — shelf-stable packaged products under Packaged Bakery & Dry Snacks.', 1304, 'active' FROM public.categories p WHERE p.slug = 'packaged-bakery-dry-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Packaged Biscotti', 'packaged-biscotti', p.id, 'Packaged Biscotti — shelf-stable packaged products under Packaged Bakery & Dry Snacks.', 1305, 'active' FROM public.categories p WHERE p.slug = 'packaged-bakery-dry-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Long-Shelf-Life Snack Cakes', 'long-shelf-life-snack-cakes', p.id, 'Long-Shelf-Life Snack Cakes — shelf-stable packaged products under Packaged Bakery & Dry Snacks.', 1306, 'active' FROM public.categories p WHERE p.slug = 'packaged-bakery-dry-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Packaged Waffles', 'packaged-waffles', p.id, 'Packaged Waffles — shelf-stable packaged products under Packaged Bakery & Dry Snacks.', 1307, 'active' FROM public.categories p WHERE p.slug = 'packaged-bakery-dry-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Dry Crackers', 'dry-crackers', p.id, 'Dry Crackers — shelf-stable packaged products under Packaged Bakery & Dry Snacks.', 1308, 'active' FROM public.categories p WHERE p.slug = 'packaged-bakery-dry-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Shelf-Stable Biscuits', 'shelf-stable-biscuits', p.id, 'Shelf-Stable Biscuits — shelf-stable packaged products under Packaged Bakery & Dry Snacks.', 1309, 'active' FROM public.categories p WHERE p.slug = 'packaged-bakery-dry-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Cornflakes', 'cornflakes', p.id, 'Cornflakes — shelf-stable packaged products under Breakfast & Cereal Snacks.', 1401, 'active' FROM public.categories p WHERE p.slug = 'breakfast-cereal-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Granola', 'granola', p.id, 'Granola — shelf-stable packaged products under Breakfast & Cereal Snacks.', 1402, 'active' FROM public.categories p WHERE p.slug = 'breakfast-cereal-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Muesli', 'muesli', p.id, 'Muesli — shelf-stable packaged products under Breakfast & Cereal Snacks.', 1403, 'active' FROM public.categories p WHERE p.slug = 'breakfast-cereal-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Oats', 'oats', p.id, 'Oats — shelf-stable packaged products under Breakfast & Cereal Snacks.', 1404, 'active' FROM public.categories p WHERE p.slug = 'breakfast-cereal-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Breakfast Cereal Bars', 'breakfast-cereal-bars', p.id, 'Breakfast Cereal Bars — shelf-stable packaged products under Breakfast & Cereal Snacks.', 1405, 'active' FROM public.categories p WHERE p.slug = 'breakfast-cereal-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Packaged Cereal Snacks', 'packaged-cereal-snacks', p.id, 'Packaged Cereal Snacks — shelf-stable packaged products under Breakfast & Cereal Snacks.', 1406, 'active' FROM public.categories p WHERE p.slug = 'breakfast-cereal-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Dry Pancake Mix', 'dry-pancake-mix', p.id, 'Dry Pancake Mix — shelf-stable packaged products under Breakfast & Cereal Snacks.', 1407, 'active' FROM public.categories p WHERE p.slug = 'breakfast-cereal-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Packaged Granola Clusters', 'packaged-granola-clusters', p.id, 'Packaged Granola Clusters — shelf-stable packaged products under Breakfast & Cereal Snacks.', 1408, 'active' FROM public.categories p WHERE p.slug = 'breakfast-cereal-snacks' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Chocolate Chips', 'chocolate-chips', p.id, 'Chocolate Chips — shelf-stable packaged products under Packaged Snack Ingredients & Toppings.', 1501, 'active' FROM public.categories p WHERE p.slug = 'packaged-snack-ingredients-toppings' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Baking Chocolate', 'baking-chocolate', p.id, 'Baking Chocolate — shelf-stable packaged products under Packaged Snack Ingredients & Toppings.', 1502, 'active' FROM public.categories p WHERE p.slug = 'packaged-snack-ingredients-toppings' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Peanut Butter', 'peanut-butter', p.id, 'Peanut Butter — shelf-stable packaged products under Packaged Snack Ingredients & Toppings.', 1503, 'active' FROM public.categories p WHERE p.slug = 'packaged-snack-ingredients-toppings' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Chocolate Spread', 'chocolate-spread', p.id, 'Chocolate Spread — shelf-stable packaged products under Packaged Snack Ingredients & Toppings.', 1504, 'active' FROM public.categories p WHERE p.slug = 'packaged-snack-ingredients-toppings' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Hazelnut Spread', 'hazelnut-spread', p.id, 'Hazelnut Spread — shelf-stable packaged products under Packaged Snack Ingredients & Toppings.', 1505, 'active' FROM public.categories p WHERE p.slug = 'packaged-snack-ingredients-toppings' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Honey', 'honey', p.id, 'Honey — shelf-stable packaged products under Packaged Snack Ingredients & Toppings.', 1506, 'active' FROM public.categories p WHERE p.slug = 'packaged-snack-ingredients-toppings' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Dry Seasoning Mixes', 'dry-seasoning-mixes', p.id, 'Dry Seasoning Mixes — shelf-stable packaged products under Packaged Snack Ingredients & Toppings.', 1507, 'active' FROM public.categories p WHERE p.slug = 'packaged-snack-ingredients-toppings' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Popcorn Seasoning', 'popcorn-seasoning', p.id, 'Popcorn Seasoning — shelf-stable packaged products under Packaged Snack Ingredients & Toppings.', 1508, 'active' FROM public.categories p WHERE p.slug = 'packaged-snack-ingredients-toppings' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Snack Dips', 'snack-dips-shelf-stable', p.id, 'Snack Dips — shelf-stable packaged products under Packaged Snack Ingredients & Toppings.', 1509, 'active' FROM public.categories p WHERE p.slug = 'packaged-snack-ingredients-toppings' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, parent_id, description, display_order, status) SELECT 'Nut Butters', 'nut-butters', p.id, 'Nut Butters — shelf-stable packaged products under Packaged Snack Ingredients & Toppings.', 1510, 'active' FROM public.categories p WHERE p.slug = 'packaged-snack-ingredients-toppings' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.collections (name, slug, description, collection_type, display_order, is_featured, status) VALUES ('Korean Snack Collection', 'korean-snack-collection', 'Packaged chips, Choco Pie, seaweed crisps, Pepero, and almonds from South Korea.', 'country', 1, true, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.collections (name, slug, description, collection_type, display_order, is_featured, status) VALUES ('Japanese Snack Collection', 'japanese-snack-collection', 'Pocky, matcha KitKat, senbei crackers, dry noodles, and ramune candies from Japan.', 'country', 2, true, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.collections (name, slug, description, collection_type, display_order, is_featured, status) VALUES ('Korean Ramen Collection', 'korean-ramen-collection', 'Samyang Buldak, Nongshim Shin Ramyun, Chapagetti, Neoguri, and Ottogi Jin Ramen.', 'theme', 3, true, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.collections (name, slug, description, collection_type, display_order, is_featured, status) VALUES ('Spicy Snacks Collection', 'spicy-snacks-collection', 'Fiery ramen, Takis Fuego, chili-lime corn snacks, wasabi peas, and Indian spicy mixtures.', 'flavour', 4, true, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.collections (name, slug, description, collection_type, display_order, is_featured, status) VALUES ('Chocolate Lovers Collection', 'chocolate-lovers-collection', 'Imported milk, dark, wafer, and filled chocolates from USA, UK, Germany, Japan, and Belgium.', 'theme', 5, true, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.collections (name, slug, description, collection_type, display_order, is_featured, status) VALUES ('International Candy Collection', 'international-candy-collection', 'Haribo gummies, Skittles, Jolly Rancher, Ramune, tamarind, and fruit candies.', 'theme', 6, false, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.collections (name, slug, description, collection_type, display_order, is_featured, status) VALUES ('American Snack Collection', 'american-snack-collection', 'Classic US pantry snacks: Reese''s, Hershey''s, Cheetos, Pringles, Oreo, and Pop-Tarts.', 'country', 7, false, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.collections (name, slug, description, collection_type, display_order, is_featured, status) VALUES ('European Snack Collection', 'european-snack-collection', 'British biscuits, German chocolates & pretzels, and Belgian Biscoff & pralines.', 'region', 8, false, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.collections (name, slug, description, collection_type, display_order, is_featured, status) VALUES ('Asian Snack Collection', 'asian-snack-collection', 'Packaged delicacies from South Korea, Japan, Thailand, and India.', 'region', 9, false, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.collections (name, slug, description, collection_type, display_order, is_featured, status) VALUES ('Healthy Snack Collection', 'healthy-snack-collection', 'Roasted makhana, chickpeas, granola bars, dried fruits, and lightly roasted nuts.', 'diet', 10, false, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.collections (name, slug, description, collection_type, display_order, is_featured, status) VALUES ('Crunchy Snacks Collection', 'crunchy-snacks-collection', 'Crisps, rice crackers, tortilla chips, pretzels, murukku, chakli, and namkeen.', 'texture', 11, true, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.collections (name, slug, description, collection_type, display_order, is_featured, status) VALUES ('Premium Imported Snacks', 'premium-imported-snacks', 'Flagship imported chocolates, matcha treats, baklava, and Belgian confections.', 'tier', 12, true, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.collections (name, slug, description, collection_type, display_order, is_featured, status) VALUES ('Trending International Snacks', 'trending-international-snacks', 'Customer-favourite viral noodles, snacks, and imported classics.', 'merchandising', 13, true, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.collections (name, slug, description, collection_type, display_order, is_featured, status) VALUES ('New Arrivals', 'new-arrivals', 'Recently catalogued international packaged snacks and dry noodles.', 'merchandising', 14, true, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.collections (name, slug, description, collection_type, display_order, is_featured, status) VALUES ('Best Sellers', 'best-sellers', 'Most sought-after global packaged snacks and instant ramen.', 'merchandising', 15, true, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.collections (name, slug, description, collection_type, display_order, is_featured, status) VALUES ('Rare International Finds', 'rare-international-finds', 'Distinctive regional specialties from Japan, Korea, Turkey, Mexico, and Belgium.', 'merchandising', 16, false, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.collections (name, slug, description, collection_type, display_order, is_featured, status) VALUES ('Under ₹99', 'under-99', 'Pocket-friendly international and regional snacks priced at ₹99 or below.', 'price', 17, false, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.collections (name, slug, description, collection_type, display_order, is_featured, status) VALUES ('Mystery Snack Boxes', 'mystery-snack-boxes', 'Curated multi-country packaged snack tasting boxes.', 'bundle', 18, false, 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Samyang', 'samyang', 'South Korea', 'South Korean instant noodle maker famed for the Buldak spicy ramen range.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Nongshim', 'nongshim', 'South Korea', 'Leading South Korean food company behind Shin Ramyun, Chapagetti, and Neoguri.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Ottogi', 'ottogi', 'South Korea', 'South Korean packaged food brand known for Jin Ramen.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Orion', 'orion', 'South Korea', 'South Korean confectionery and snack maker behind Turtle Chips and Choco Pie.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Lotte', 'lotte', 'South Korea', 'Korean snack and confectionery manufacturer known for Pepero.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Glico', 'glico', 'Japan', 'Japanese confectionery company producing Pocky and Pretz biscuit sticks.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Nestlé', 'nestle', 'Japan', 'Producer of regional Japanese KitKat varieties including Uji Matcha.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Hershey''s', 'hersheys', 'USA', 'American chocolate and confectionery maker producing Hershey''s, Reese''s, Twizzlers, and Jolly Rancher.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Frito-Lay', 'frito-lay', 'USA', 'American packaged snack producer behind Cheetos.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Kellogg''s', 'kelloggs', 'USA', 'American packaged food maker producing Pringles and Pop-Tarts.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Barcel', 'barcel', 'Mexico', 'Producer of rolled tortilla snack Takis.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Mondelez', 'mondelez', 'USA', 'Global snack maker behind Oreo and Ritz.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Mars', 'mars', 'USA', 'Confectionery maker behind Skittles, M&M''s, and Maltesers.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Pepperidge Farm', 'pepperidge-farm', 'USA', 'American baked snack producer known for Goldfish crackers.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('General Mills', 'general-mills', 'USA', 'Producer of Nature Valley granola bars.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Cadbury', 'cadbury', 'United Kingdom', 'British chocolatier known for Dairy Milk and Flake.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Walkers', 'walkers', 'United Kingdom', 'British potato crisps brand.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('McVitie''s', 'mcvities', 'United Kingdom', 'British biscuit maker behind Digestive Biscuits, Hobnobs, and Jaffa Cakes.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Maynards Bassetts', 'maynards-bassetts', 'United Kingdom', 'British confectionery maker known for Wine Gums.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Fox''s', 'foxs', 'United Kingdom', 'British biscuit manufacturer.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Haribo', 'haribo', 'Germany', 'German gummy confectionery producer behind Goldbears and Happy Cola.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Ritter Sport', 'ritter-sport', 'Germany', 'German square chocolate bar producer.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Storck', 'storck', 'Germany', 'German confectionery maker producing Knoppers wafers.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Ferrero', 'ferrero', 'Germany', 'Confectionery maker producing Kinder Chocolate and Kinder Bueno.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Bahlsen', 'bahlsen', 'Germany', 'German biscuit maker behind Leibniz butter biscuits.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Tao Kae Noi', 'tao-kae-noi', 'Thailand', 'Thai crispy roasted seaweed snack brand.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Haldiram''s', 'haldirams', 'India', 'Indian packaged namkeen, bhujia, and traditional snack brand.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Lotus Bakeries', 'lotus-bakeries', 'Belgium', 'Belgian maker of Lotus Biscoff caramelized biscuits and spread.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.brands (name, slug, country_of_origin, description, status) VALUES ('Ni Hao Selections', 'ni-hao-selections', 'India', 'Curated commercially packaged regional and international shelf-stable snacks.', 'active') ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Samyang Buldak Original Ramen', 'samyang-buldak-original-ramen', 'SNK-RAM-KOR-001',
  (SELECT id FROM public.brands WHERE slug = 'samyang' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'instant-noodles-packaged-ramen' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'korean-ramen' LIMIT 1),
  'Commercially packaged shelf-stable Samyang Buldak Original Ramen from South Korea.', 'Samyang Buldak Original Ramen — commercially sealed and shelf-stable packaged snack from South Korea (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'South Korea', 'KOR',
  'Foil Pouch', 'Foil Pouch', 'Spicy', 'Packaged dry noodles — follow verified manufacturer cooking instructions on pack.',
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (South Korea).',
  155, 139, 'active'::public.product_status,
  false, true, true,
  true, false, true, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-RAM-KOR-001' OR ex.slug = 'samyang-buldak-original-ramen');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-RAM-KOR-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-RAM-KOR-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-ramen-collection' AND p.sku = 'SNK-RAM-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-snack-collection' AND p.sku = 'SNK-RAM-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-RAM-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'trending-international-snacks' AND p.sku = 'SNK-RAM-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'best-sellers' AND p.sku = 'SNK-RAM-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Samyang Buldak Carbonara', 'samyang-buldak-carbonara', 'SNK-RAM-KOR-002',
  (SELECT id FROM public.brands WHERE slug = 'samyang' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'instant-noodles-packaged-ramen' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'korean-ramen' LIMIT 1),
  'Commercially packaged shelf-stable Samyang Buldak Carbonara from South Korea.', 'Samyang Buldak Carbonara — commercially sealed and shelf-stable packaged snack from South Korea (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'South Korea', 'KOR',
  'Foil Pouch', 'Foil Pouch', 'Spicy', 'Packaged dry noodles — follow verified manufacturer cooking instructions on pack.',
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (South Korea).',
  165, 149, 'active'::public.product_status,
  false, true, true,
  true, false, true, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-RAM-KOR-002' OR ex.slug = 'samyang-buldak-carbonara');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-RAM-KOR-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-RAM-KOR-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-ramen-collection' AND p.sku = 'SNK-RAM-KOR-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-snack-collection' AND p.sku = 'SNK-RAM-KOR-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-RAM-KOR-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'trending-international-snacks' AND p.sku = 'SNK-RAM-KOR-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'best-sellers' AND p.sku = 'SNK-RAM-KOR-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Samyang Buldak Cheese', 'samyang-buldak-cheese', 'SNK-RAM-KOR-003',
  (SELECT id FROM public.brands WHERE slug = 'samyang' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'instant-noodles-packaged-ramen' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'korean-ramen' LIMIT 1),
  'Commercially packaged shelf-stable Samyang Buldak Cheese from South Korea.', 'Samyang Buldak Cheese — commercially sealed and shelf-stable packaged snack from South Korea (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'South Korea', 'KOR',
  'Foil Pouch', 'Foil Pouch', 'Spicy', 'Packaged dry noodles — follow verified manufacturer cooking instructions on pack.',
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (South Korea).',
  165, 149, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-RAM-KOR-003' OR ex.slug = 'samyang-buldak-cheese');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-RAM-KOR-003' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-RAM-KOR-003' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-ramen-collection' AND p.sku = 'SNK-RAM-KOR-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-snack-collection' AND p.sku = 'SNK-RAM-KOR-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-RAM-KOR-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Samyang Buldak 2X Spicy', 'samyang-buldak-2x-spicy', 'SNK-RAM-KOR-004',
  (SELECT id FROM public.brands WHERE slug = 'samyang' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'instant-noodles-packaged-ramen' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'korean-ramen' LIMIT 1),
  'Commercially packaged shelf-stable Samyang Buldak 2X Spicy from South Korea.', 'Samyang Buldak 2X Spicy — commercially sealed and shelf-stable packaged snack from South Korea (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'South Korea', 'KOR',
  'Foil Pouch', 'Foil Pouch', 'Spicy', 'Packaged dry noodles — follow verified manufacturer cooking instructions on pack.',
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (South Korea).',
  169, 149, 'active'::public.product_status,
  false, true, false,
  false, false, true, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-RAM-KOR-004' OR ex.slug = 'samyang-buldak-2x-spicy');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-RAM-KOR-004' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-RAM-KOR-004' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-ramen-collection' AND p.sku = 'SNK-RAM-KOR-004' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-snack-collection' AND p.sku = 'SNK-RAM-KOR-004' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-RAM-KOR-004' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'trending-international-snacks' AND p.sku = 'SNK-RAM-KOR-004' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Nongshim Shin Ramyun', 'nongshim-shin-ramyun', 'SNK-RAM-KOR-005',
  (SELECT id FROM public.brands WHERE slug = 'nongshim' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'instant-noodles-packaged-ramen' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'korean-ramen' LIMIT 1),
  'Commercially packaged shelf-stable Nongshim Shin Ramyun from South Korea.', 'Nongshim Shin Ramyun — commercially sealed and shelf-stable packaged snack from South Korea (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'South Korea', 'KOR',
  'Foil Pouch', 'Foil Pouch', 'Spicy', 'Packaged dry noodles — follow verified manufacturer cooking instructions on pack.',
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (South Korea).',
  125, 115, 'active'::public.product_status,
  false, true, true,
  true, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-RAM-KOR-005' OR ex.slug = 'nongshim-shin-ramyun');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-RAM-KOR-005' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-RAM-KOR-005' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-ramen-collection' AND p.sku = 'SNK-RAM-KOR-005' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-snack-collection' AND p.sku = 'SNK-RAM-KOR-005' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-RAM-KOR-005' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'best-sellers' AND p.sku = 'SNK-RAM-KOR-005' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Nongshim Shin Ramyun Black', 'nongshim-shin-ramyun-black', 'SNK-RAM-KOR-006',
  (SELECT id FROM public.brands WHERE slug = 'nongshim' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'instant-noodles-packaged-ramen' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'korean-ramen' LIMIT 1),
  'Commercially packaged shelf-stable Nongshim Shin Ramyun Black from South Korea.', 'Nongshim Shin Ramyun Black — commercially sealed and shelf-stable packaged snack from South Korea (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'South Korea', 'KOR',
  'Foil Pouch', 'Foil Pouch', NULL, 'Packaged dry noodles — follow verified manufacturer cooking instructions on pack.',
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (South Korea).',
  199, 179, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-RAM-KOR-006' OR ex.slug = 'nongshim-shin-ramyun-black');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-RAM-KOR-006' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-RAM-KOR-006' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-ramen-collection' AND p.sku = 'SNK-RAM-KOR-006' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-snack-collection' AND p.sku = 'SNK-RAM-KOR-006' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'premium-imported-snacks' AND p.sku = 'SNK-RAM-KOR-006' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Nongshim Chapagetti', 'nongshim-chapagetti', 'SNK-RAM-KOR-007',
  (SELECT id FROM public.brands WHERE slug = 'nongshim' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'instant-noodles-packaged-ramen' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'packaged-stir-fry-noodles' LIMIT 1),
  'Commercially packaged shelf-stable Nongshim Chapagetti from South Korea.', 'Nongshim Chapagetti — commercially sealed and shelf-stable packaged snack from South Korea (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'South Korea', 'KOR',
  'Foil Pouch', 'Foil Pouch', NULL, 'Packaged dry noodles — follow verified manufacturer cooking instructions on pack.',
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (South Korea).',
  140, 125, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-RAM-KOR-007' OR ex.slug = 'nongshim-chapagetti');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-RAM-KOR-007' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-RAM-KOR-007' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-ramen-collection' AND p.sku = 'SNK-RAM-KOR-007' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-snack-collection' AND p.sku = 'SNK-RAM-KOR-007' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-RAM-KOR-007' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Nongshim Neoguri', 'nongshim-neoguri', 'SNK-RAM-KOR-008',
  (SELECT id FROM public.brands WHERE slug = 'nongshim' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'instant-noodles-packaged-ramen' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'korean-ramen' LIMIT 1),
  'Commercially packaged shelf-stable Nongshim Neoguri from South Korea.', 'Nongshim Neoguri — commercially sealed and shelf-stable packaged snack from South Korea (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'South Korea', 'KOR',
  'Foil Pouch', 'Foil Pouch', 'Spicy', 'Packaged dry noodles — follow verified manufacturer cooking instructions on pack.',
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (South Korea).',
  135, 119, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-RAM-KOR-008' OR ex.slug = 'nongshim-neoguri');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-RAM-KOR-008' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-RAM-KOR-008' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-ramen-collection' AND p.sku = 'SNK-RAM-KOR-008' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-snack-collection' AND p.sku = 'SNK-RAM-KOR-008' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-RAM-KOR-008' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Ottogi Jin Ramen Spicy', 'ottogi-jin-ramen-spicy', 'SNK-RAM-KOR-009',
  (SELECT id FROM public.brands WHERE slug = 'ottogi' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'instant-noodles-packaged-ramen' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'korean-ramen' LIMIT 1),
  'Commercially packaged shelf-stable Ottogi Jin Ramen Spicy from South Korea.', 'Ottogi Jin Ramen Spicy — commercially sealed and shelf-stable packaged snack from South Korea (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'South Korea', 'KOR',
  'Foil Pouch', 'Foil Pouch', 'Spicy', 'Packaged dry noodles — follow verified manufacturer cooking instructions on pack.',
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (South Korea).',
  110, 99, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-RAM-KOR-009' OR ex.slug = 'ottogi-jin-ramen-spicy');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-RAM-KOR-009' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-RAM-KOR-009' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-ramen-collection' AND p.sku = 'SNK-RAM-KOR-009' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-snack-collection' AND p.sku = 'SNK-RAM-KOR-009' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-RAM-KOR-009' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'under-99' AND p.sku = 'SNK-RAM-KOR-009' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Ottogi Jin Ramen Mild', 'ottogi-jin-ramen-mild', 'SNK-RAM-KOR-010',
  (SELECT id FROM public.brands WHERE slug = 'ottogi' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'instant-noodles-packaged-ramen' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'korean-ramen' LIMIT 1),
  'Commercially packaged shelf-stable Ottogi Jin Ramen Mild from South Korea.', 'Ottogi Jin Ramen Mild — commercially sealed and shelf-stable packaged snack from South Korea (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'South Korea', 'KOR',
  'Foil Pouch', 'Foil Pouch', NULL, 'Packaged dry noodles — follow verified manufacturer cooking instructions on pack.',
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (South Korea).',
  110, 99, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-RAM-KOR-010' OR ex.slug = 'ottogi-jin-ramen-mild');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-RAM-KOR-010' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-RAM-KOR-010' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-ramen-collection' AND p.sku = 'SNK-RAM-KOR-010' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-snack-collection' AND p.sku = 'SNK-RAM-KOR-010' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-RAM-KOR-010' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'under-99' AND p.sku = 'SNK-RAM-KOR-010' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Korean Honey Butter Chips', 'korean-honey-butter-chips', 'SNK-CHP-KOR-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chips-crisps' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'flavoured-chips' LIMIT 1),
  'Commercially packaged shelf-stable Korean Honey Butter Chips from South Korea.', 'Korean Honey Butter Chips — commercially sealed and shelf-stable packaged snack from South Korea (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'South Korea', 'KOR',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (South Korea).',
  249, 225, 'active'::public.product_status,
  false, true, true,
  false, false, true, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHP-KOR-001' OR ex.slug = 'korean-honey-butter-chips');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHP-KOR-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHP-KOR-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-snack-collection' AND p.sku = 'SNK-CHP-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-CHP-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'trending-international-snacks' AND p.sku = 'SNK-CHP-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-CHP-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Orion Turtle Chips', 'orion-turtle-chips', 'SNK-CHP-KOR-002',
  (SELECT id FROM public.brands WHERE slug = 'orion' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chips-crisps' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'corn-chips' LIMIT 1),
  'Commercially packaged shelf-stable Orion Turtle Chips from South Korea.', 'Orion Turtle Chips — commercially sealed and shelf-stable packaged snack from South Korea (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'South Korea', 'KOR',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (South Korea).',
  199, 179, 'active'::public.product_status,
  false, true, false,
  false, false, true, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHP-KOR-002' OR ex.slug = 'orion-turtle-chips');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHP-KOR-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHP-KOR-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-snack-collection' AND p.sku = 'SNK-CHP-KOR-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-CHP-KOR-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'trending-international-snacks' AND p.sku = 'SNK-CHP-KOR-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Orion Choco Pie', 'orion-choco-pie', 'SNK-BAK-KOR-001',
  (SELECT id FROM public.brands WHERE slug = 'orion' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'packaged-bakery-dry-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'long-shelf-life-snack-cakes' LIMIT 1),
  'Commercially packaged shelf-stable Orion Choco Pie from South Korea.', 'Orion Choco Pie — commercially sealed and shelf-stable packaged snack from South Korea (Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'South Korea', 'KOR',
  'Box', 'Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (South Korea).',
  160, 145, 'active'::public.product_status,
  false, true, false,
  true, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-BAK-KOR-001' OR ex.slug = 'orion-choco-pie');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-BAK-KOR-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-BAK-KOR-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-snack-collection' AND p.sku = 'SNK-BAK-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-BAK-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'best-sellers' AND p.sku = 'SNK-BAK-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Lotte Pepero Chocolate Sticks', 'lotte-pepero-chocolate-sticks', 'SNK-BIS-KOR-001',
  (SELECT id FROM public.brands WHERE slug = 'lotte' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'biscuits-cookies-wafers' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolate-cookies' LIMIT 1),
  'Commercially packaged shelf-stable Lotte Pepero Chocolate Sticks from South Korea.', 'Lotte Pepero Chocolate Sticks — commercially sealed and shelf-stable packaged snack from South Korea (Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'South Korea', 'KOR',
  'Box', 'Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (South Korea).',
  145, 129, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-BIS-KOR-001' OR ex.slug = 'lotte-pepero-chocolate-sticks');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-BIS-KOR-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-BIS-KOR-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-snack-collection' AND p.sku = 'SNK-BIS-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-BIS-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-BIS-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Korean Roasted Seaweed Snacks', 'korean-roasted-seaweed-snacks', 'SNK-TRD-KOR-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'traditional-regional-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'korean-seaweed-snacks' LIMIT 1),
  'Commercially packaged shelf-stable Korean Roasted Seaweed Snacks from South Korea.', 'Korean Roasted Seaweed Snacks — commercially sealed and shelf-stable packaged snack from South Korea (Tray Pack). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'South Korea', 'KOR',
  'Tray Pack', 'Tray Pack', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (South Korea).',
  160, 145, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-TRD-KOR-001' OR ex.slug = 'korean-roasted-seaweed-snacks');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-TRD-KOR-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-TRD-KOR-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-snack-collection' AND p.sku = 'SNK-TRD-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'healthy-snack-collection' AND p.sku = 'SNK-TRD-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-TRD-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Korean Spicy Rice Crackers', 'korean-spicy-rice-crackers', 'SNK-SAV-KOR-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'rice-crackers' LIMIT 1),
  'Commercially packaged shelf-stable Korean Spicy Rice Crackers from South Korea.', 'Korean Spicy Rice Crackers — commercially sealed and shelf-stable packaged snack from South Korea (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'South Korea', 'KOR',
  'Foil Pouch', 'Foil Pouch', 'Spicy', NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (South Korea).',
  225, 199, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-KOR-001' OR ex.slug = 'korean-spicy-rice-crackers');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-KOR-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-KOR-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-snack-collection' AND p.sku = 'SNK-SAV-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-SAV-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-SAV-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Korean Almond Snacks', 'korean-almond-snacks', 'SNK-NUT-KOR-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'nuts-seeds' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'flavoured-nuts' LIMIT 1),
  'Commercially packaged shelf-stable Korean Almond Snacks from South Korea.', 'Korean Almond Snacks — commercially sealed and shelf-stable packaged snack from South Korea (Resealable Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'South Korea', 'KOR',
  'Resealable Pouch', 'Resealable Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (South Korea).',
  349, 315, 'active'::public.product_status,
  false, true, false,
  false, false, false, true, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-NUT-KOR-001' OR ex.slug = 'korean-almond-snacks');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-NUT-KOR-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-NUT-KOR-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-snack-collection' AND p.sku = 'SNK-NUT-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'healthy-snack-collection' AND p.sku = 'SNK-NUT-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'rare-international-finds' AND p.sku = 'SNK-NUT-KOR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Korean Shrimp Crackers', 'korean-shrimp-crackers', 'SNK-CHP-KOR-003',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chips-crisps' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'prawn-crackers' LIMIT 1),
  'Commercially packaged shelf-stable Korean Shrimp Crackers from South Korea.', 'Korean Shrimp Crackers — commercially sealed and shelf-stable packaged snack from South Korea (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'South Korea', 'KOR',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (South Korea).',
  185, 165, 'active'::public.product_status,
  false, true, false,
  false, true, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHP-KOR-003' OR ex.slug = 'korean-shrimp-crackers');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHP-KOR-003' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHP-KOR-003' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'korean-snack-collection' AND p.sku = 'SNK-CHP-KOR-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-CHP-KOR-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-CHP-KOR-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Pocky Chocolate Sticks', 'pocky-chocolate-sticks', 'SNK-BIS-JPN-001',
  (SELECT id FROM public.brands WHERE slug = 'glico' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'biscuits-cookies-wafers' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolate-cookies' LIMIT 1),
  'Commercially packaged shelf-stable Pocky Chocolate Sticks from Japan.', 'Pocky Chocolate Sticks — commercially sealed and shelf-stable packaged snack from Japan (Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Japan', 'JPN',
  'Box', 'Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Japan).',
  145, 129, 'active'::public.product_status,
  false, true, true,
  true, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-BIS-JPN-001' OR ex.slug = 'pocky-chocolate-sticks');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-BIS-JPN-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-BIS-JPN-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'japanese-snack-collection' AND p.sku = 'SNK-BIS-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-BIS-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'best-sellers' AND p.sku = 'SNK-BIS-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-BIS-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Pocky Strawberry Sticks', 'pocky-strawberry-sticks', 'SNK-BIS-JPN-002',
  (SELECT id FROM public.brands WHERE slug = 'glico' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'biscuits-cookies-wafers' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'international-cookies' LIMIT 1),
  'Commercially packaged shelf-stable Pocky Strawberry Sticks from Japan.', 'Pocky Strawberry Sticks — commercially sealed and shelf-stable packaged snack from Japan (Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Japan', 'JPN',
  'Box', 'Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Japan).',
  145, 129, 'active'::public.product_status,
  false, true, false,
  false, false, true, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-BIS-JPN-002' OR ex.slug = 'pocky-strawberry-sticks');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-BIS-JPN-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-BIS-JPN-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'japanese-snack-collection' AND p.sku = 'SNK-BIS-JPN-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'trending-international-snacks' AND p.sku = 'SNK-BIS-JPN-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-BIS-JPN-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Japanese Matcha KitKat', 'japanese-matcha-kitkat', 'SNK-CHO-JPN-001',
  (SELECT id FROM public.brands WHERE slug = 'nestle' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolates-cocoa-treats' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolate-wafers' LIMIT 1),
  'Commercially packaged shelf-stable Japanese Matcha KitKat from Japan.', 'Japanese Matcha KitKat — commercially sealed and shelf-stable packaged snack from Japan (Multi-Pack Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Japan', 'JPN',
  'Multi-Pack Pouch', 'Multi-Pack Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Japan).',
  499, 449, 'active'::public.product_status,
  false, true, true,
  false, false, false, true, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHO-JPN-001' OR ex.slug = 'japanese-matcha-kitkat');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHO-JPN-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHO-JPN-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'japanese-snack-collection' AND p.sku = 'SNK-CHO-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-CHO-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'premium-imported-snacks' AND p.sku = 'SNK-CHO-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'rare-international-finds' AND p.sku = 'SNK-CHO-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Japanese Chocolate KitKat', 'japanese-chocolate-kitkat', 'SNK-CHO-JPN-002',
  (SELECT id FROM public.brands WHERE slug = 'nestle' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolates-cocoa-treats' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolate-wafers' LIMIT 1),
  'Commercially packaged shelf-stable Japanese Chocolate KitKat from Japan.', 'Japanese Chocolate KitKat — commercially sealed and shelf-stable packaged snack from Japan (Multi-Pack Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Japan', 'JPN',
  'Multi-Pack Pouch', 'Multi-Pack Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Japan).',
  449, 399, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHO-JPN-002' OR ex.slug = 'japanese-chocolate-kitkat');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHO-JPN-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHO-JPN-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'japanese-snack-collection' AND p.sku = 'SNK-CHO-JPN-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-CHO-JPN-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'premium-imported-snacks' AND p.sku = 'SNK-CHO-JPN-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Japanese Mochi (Shelf-Stable Packaged)', 'japanese-mochi-shelf-stable-packaged', 'SNK-CAN-JPN-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'candies-sweets' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'international-sweets' LIMIT 1),
  'Commercially packaged shelf-stable Japanese Mochi (Shelf-Stable Packaged) from Japan.', 'Japanese Mochi (Shelf-Stable Packaged) — commercially sealed and shelf-stable packaged snack from Japan (Sealed Tray Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Japan', 'JPN',
  'Sealed Tray Box', 'Sealed Tray Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Japan).',
  399, 359, 'active'::public.product_status,
  false, true, false,
  false, false, false, true, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CAN-JPN-001' OR ex.slug = 'japanese-mochi-shelf-stable-packaged');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CAN-JPN-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CAN-JPN-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'japanese-snack-collection' AND p.sku = 'SNK-CAN-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'rare-international-finds' AND p.sku = 'SNK-CAN-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-CAN-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Japanese Senbei Rice Crackers', 'japanese-senbei-rice-crackers', 'SNK-TRD-JPN-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'traditional-regional-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'japanese-senbei' LIMIT 1),
  'Commercially packaged shelf-stable Japanese Senbei Rice Crackers from Japan.', 'Japanese Senbei Rice Crackers — commercially sealed and shelf-stable packaged snack from Japan (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Japan', 'JPN',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Japan).',
  249, 225, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-TRD-JPN-001' OR ex.slug = 'japanese-senbei-rice-crackers');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-TRD-JPN-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-TRD-JPN-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'japanese-snack-collection' AND p.sku = 'SNK-TRD-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-TRD-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-TRD-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Japanese Wasabi Peas', 'japanese-wasabi-peas', 'SNK-SAV-JPN-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'wasabi-peas' LIMIT 1),
  'Commercially packaged shelf-stable Japanese Wasabi Peas from Japan.', 'Japanese Wasabi Peas — commercially sealed and shelf-stable packaged snack from Japan (Canister / Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Japan', 'JPN',
  'Canister / Pouch', 'Canister / Pouch', 'Spicy', NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Japan).',
  199, 179, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-JPN-001' OR ex.slug = 'japanese-wasabi-peas');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-JPN-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-JPN-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'japanese-snack-collection' AND p.sku = 'SNK-SAV-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-SAV-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-SAV-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Japanese Udon Noodles (Dry Packaged)', 'japanese-udon-noodles-dry-packaged', 'SNK-NOD-JPN-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'instant-noodles-packaged-ramen' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'dry-udon-noodles' LIMIT 1),
  'Commercially packaged shelf-stable Japanese Udon Noodles (Dry Packaged) from Japan.', 'Japanese Udon Noodles (Dry Packaged) — commercially sealed and shelf-stable packaged snack from Japan (Sealed Dry Pack). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Japan', 'JPN',
  'Sealed Dry Pack', 'Sealed Dry Pack', NULL, 'Packaged dry noodles — follow verified manufacturer cooking instructions on pack.',
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Japan).',
  299, 269, 'active'::public.product_status,
  false, true, false,
  false, true, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-NOD-JPN-001' OR ex.slug = 'japanese-udon-noodles-dry-packaged');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-NOD-JPN-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-NOD-JPN-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'japanese-snack-collection' AND p.sku = 'SNK-NOD-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-NOD-JPN-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Japanese Soba Noodles (Dry Packaged)', 'japanese-soba-noodles-dry-packaged', 'SNK-NOD-JPN-002',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'instant-noodles-packaged-ramen' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'dry-soba-noodles' LIMIT 1),
  'Commercially packaged shelf-stable Japanese Soba Noodles (Dry Packaged) from Japan.', 'Japanese Soba Noodles (Dry Packaged) — commercially sealed and shelf-stable packaged snack from Japan (Sealed Dry Pack). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Japan', 'JPN',
  'Sealed Dry Pack', 'Sealed Dry Pack', NULL, 'Packaged dry noodles — follow verified manufacturer cooking instructions on pack.',
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Japan).',
  299, 269, 'active'::public.product_status,
  false, true, false,
  false, true, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-NOD-JPN-002' OR ex.slug = 'japanese-soba-noodles-dry-packaged');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-NOD-JPN-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-NOD-JPN-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'japanese-snack-collection' AND p.sku = 'SNK-NOD-JPN-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-NOD-JPN-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Japanese Rice Crackers', 'japanese-rice-crackers', 'SNK-TRD-JPN-002',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'traditional-regional-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'japanese-rice-crackers' LIMIT 1),
  'Commercially packaged shelf-stable Japanese Rice Crackers from Japan.', 'Japanese Rice Crackers — commercially sealed and shelf-stable packaged snack from Japan (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Japan', 'JPN',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Japan).',
  249, 219, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-TRD-JPN-002' OR ex.slug = 'japanese-rice-crackers');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-TRD-JPN-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-TRD-JPN-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'japanese-snack-collection' AND p.sku = 'SNK-TRD-JPN-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-TRD-JPN-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Japanese Seaweed Snacks', 'japanese-seaweed-snacks', 'SNK-SAV-JPN-002',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'seaweed-snacks' LIMIT 1),
  'Commercially packaged shelf-stable Japanese Seaweed Snacks from Japan.', 'Japanese Seaweed Snacks — commercially sealed and shelf-stable packaged snack from Japan (Tray Pack). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Japan', 'JPN',
  'Tray Pack', 'Tray Pack', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Japan).',
  179, 159, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-JPN-002' OR ex.slug = 'japanese-seaweed-snacks');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-JPN-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-JPN-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'japanese-snack-collection' AND p.sku = 'SNK-SAV-JPN-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'healthy-snack-collection' AND p.sku = 'SNK-SAV-JPN-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Japanese Pretz Biscuits', 'japanese-pretz-biscuits', 'SNK-BIS-JPN-003',
  (SELECT id FROM public.brands WHERE slug = 'glico' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'biscuits-cookies-wafers' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'salted-biscuits' LIMIT 1),
  'Commercially packaged shelf-stable Japanese Pretz Biscuits from Japan.', 'Japanese Pretz Biscuits — commercially sealed and shelf-stable packaged snack from Japan (Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Japan', 'JPN',
  'Box', 'Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Japan).',
  135, 119, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-BIS-JPN-003' OR ex.slug = 'japanese-pretz-biscuits');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-BIS-JPN-003' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-BIS-JPN-003' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'japanese-snack-collection' AND p.sku = 'SNK-BIS-JPN-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-BIS-JPN-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Japanese Curry Flavoured Crackers', 'japanese-curry-flavoured-crackers', 'SNK-SAV-JPN-003',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-crackers' LIMIT 1),
  'Commercially packaged shelf-stable Japanese Curry Flavoured Crackers from Japan.', 'Japanese Curry Flavoured Crackers — commercially sealed and shelf-stable packaged snack from Japan (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Japan', 'JPN',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Japan).',
  275, 245, 'active'::public.product_status,
  false, true, false,
  false, false, false, true, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-JPN-003' OR ex.slug = 'japanese-curry-flavoured-crackers');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-JPN-003' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-JPN-003' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'japanese-snack-collection' AND p.sku = 'SNK-SAV-JPN-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-SAV-JPN-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'rare-international-finds' AND p.sku = 'SNK-SAV-JPN-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Japanese Matcha Cookies', 'japanese-matcha-cookies', 'SNK-BIS-JPN-004',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'biscuits-cookies-wafers' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'international-cookies' LIMIT 1),
  'Commercially packaged shelf-stable Japanese Matcha Cookies from Japan.', 'Japanese Matcha Cookies — commercially sealed and shelf-stable packaged snack from Japan (Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Japan', 'JPN',
  'Box', 'Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Japan).',
  320, 289, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-BIS-JPN-004' OR ex.slug = 'japanese-matcha-cookies');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-BIS-JPN-004' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-BIS-JPN-004' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'japanese-snack-collection' AND p.sku = 'SNK-BIS-JPN-004' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'premium-imported-snacks' AND p.sku = 'SNK-BIS-JPN-004' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Japanese Ramune Candy', 'japanese-ramune-candy', 'SNK-CAN-JPN-002',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'candies-sweets' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'hard-candies' LIMIT 1),
  'Commercially packaged shelf-stable Japanese Ramune Candy from Japan.', 'Japanese Ramune Candy — commercially sealed and shelf-stable packaged snack from Japan (Pocket Tin / Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Japan', 'JPN',
  'Pocket Tin / Pouch', 'Pocket Tin / Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Japan).',
  165, 149, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CAN-JPN-002' OR ex.slug = 'japanese-ramune-candy');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CAN-JPN-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CAN-JPN-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'japanese-snack-collection' AND p.sku = 'SNK-CAN-JPN-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'international-candy-collection' AND p.sku = 'SNK-CAN-JPN-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Japanese Gummy Candies', 'japanese-gummy-candies', 'SNK-CAN-JPN-003',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'candies-sweets' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'gummy-bears' LIMIT 1),
  'Commercially packaged shelf-stable Japanese Gummy Candies from Japan.', 'Japanese Gummy Candies — commercially sealed and shelf-stable packaged snack from Japan (Resealable Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Japan', 'JPN',
  'Resealable Pouch', 'Resealable Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Japan).',
  195, 175, 'active'::public.product_status,
  false, true, false,
  false, false, true, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CAN-JPN-003' OR ex.slug = 'japanese-gummy-candies');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CAN-JPN-003' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CAN-JPN-003' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'japanese-snack-collection' AND p.sku = 'SNK-CAN-JPN-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'international-candy-collection' AND p.sku = 'SNK-CAN-JPN-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'trending-international-snacks' AND p.sku = 'SNK-CAN-JPN-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Reese''s Peanut Butter Cups', 'reeses-peanut-butter-cups', 'SNK-CHO-USA-001',
  (SELECT id FROM public.brands WHERE slug = 'hersheys' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolates-cocoa-treats' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'filled-chocolates' LIMIT 1),
  'Commercially packaged shelf-stable Reese''s Peanut Butter Cups from USA.', 'Reese''s Peanut Butter Cups — commercially sealed and shelf-stable packaged snack from USA (Wrapper Pack). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'USA', 'USA',
  'Wrapper Pack', 'Wrapper Pack', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (USA).',
  175, 159, 'active'::public.product_status,
  false, true, true,
  true, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHO-USA-001' OR ex.slug = 'reeses-peanut-butter-cups');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHO-USA-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHO-USA-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'american-snack-collection' AND p.sku = 'SNK-CHO-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-CHO-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'best-sellers' AND p.sku = 'SNK-CHO-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Hershey''s Milk Chocolate', 'hersheys-milk-chocolate', 'SNK-CHO-USA-002',
  (SELECT id FROM public.brands WHERE slug = 'hersheys' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolates-cocoa-treats' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'milk-chocolate' LIMIT 1),
  'Commercially packaged shelf-stable Hershey''s Milk Chocolate from USA.', 'Hershey''s Milk Chocolate — commercially sealed and shelf-stable packaged snack from USA (Bar Wrapper). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'USA', 'USA',
  'Bar Wrapper', 'Bar Wrapper', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (USA).',
  199, 179, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHO-USA-002' OR ex.slug = 'hersheys-milk-chocolate');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHO-USA-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHO-USA-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'american-snack-collection' AND p.sku = 'SNK-CHO-USA-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-CHO-USA-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Hershey''s Kisses', 'hersheys-kisses', 'SNK-CHO-USA-003',
  (SELECT id FROM public.brands WHERE slug = 'hersheys' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolates-cocoa-treats' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolate-bites' LIMIT 1),
  'Commercially packaged shelf-stable Hershey''s Kisses from USA.', 'Hershey''s Kisses — commercially sealed and shelf-stable packaged snack from USA (Sealed Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'USA', 'USA',
  'Sealed Pouch', 'Sealed Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (USA).',
  299, 269, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHO-USA-003' OR ex.slug = 'hersheys-kisses');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHO-USA-003' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHO-USA-003' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'american-snack-collection' AND p.sku = 'SNK-CHO-USA-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-CHO-USA-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Cheetos', 'cheetos', 'SNK-POP-USA-001',
  (SELECT id FROM public.brands WHERE slug = 'frito-lay' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'popcorn-puffed-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'corn-puffs' LIMIT 1),
  'Commercially packaged shelf-stable Cheetos from USA.', 'Cheetos — commercially sealed and shelf-stable packaged snack from USA (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'USA', 'USA',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (USA).',
  299, 269, 'active'::public.product_status,
  false, true, false,
  true, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-POP-USA-001' OR ex.slug = 'cheetos');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-POP-USA-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-POP-USA-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'american-snack-collection' AND p.sku = 'SNK-POP-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-POP-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'best-sellers' AND p.sku = 'SNK-POP-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Pringles', 'pringles', 'SNK-CHP-USA-001',
  (SELECT id FROM public.brands WHERE slug = 'kelloggs' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chips-crisps' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'potato-chips' LIMIT 1),
  'Commercially packaged shelf-stable Pringles from USA.', 'Pringles — commercially sealed and shelf-stable packaged snack from USA (Rigid Canister). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'USA', 'USA',
  'Rigid Canister', 'Rigid Canister', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (USA).',
  145, 129, 'active'::public.product_status,
  false, true, false,
  true, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHP-USA-001' OR ex.slug = 'pringles');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHP-USA-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHP-USA-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'american-snack-collection' AND p.sku = 'SNK-CHP-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-CHP-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'best-sellers' AND p.sku = 'SNK-CHP-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Takis Fuego', 'takis-fuego', 'SNK-CHP-USA-002',
  (SELECT id FROM public.brands WHERE slug = 'barcel' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chips-crisps' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'tortilla-chips' LIMIT 1),
  'Commercially packaged shelf-stable Takis Fuego from USA.', 'Takis Fuego — commercially sealed and shelf-stable packaged snack from USA (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'USA', 'USA',
  'Foil Pouch', 'Foil Pouch', 'Spicy', NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (USA).',
  349, 315, 'active'::public.product_status,
  false, true, true,
  false, false, true, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHP-USA-002' OR ex.slug = 'takis-fuego');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHP-USA-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHP-USA-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'american-snack-collection' AND p.sku = 'SNK-CHP-USA-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-CHP-USA-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'trending-international-snacks' AND p.sku = 'SNK-CHP-USA-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-CHP-USA-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Pop-Tarts', 'pop-tarts', 'SNK-BAK-USA-001',
  (SELECT id FROM public.brands WHERE slug = 'kelloggs' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'packaged-bakery-dry-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'long-shelf-life-snack-cakes' LIMIT 1),
  'Commercially packaged shelf-stable Pop-Tarts from USA.', 'Pop-Tarts — commercially sealed and shelf-stable packaged snack from USA (Foil Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'USA', 'USA',
  'Foil Box', 'Foil Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (USA).',
  499, 449, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-BAK-USA-001' OR ex.slug = 'pop-tarts');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-BAK-USA-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-BAK-USA-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'american-snack-collection' AND p.sku = 'SNK-BAK-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'trending-international-snacks' AND p.sku = 'SNK-BAK-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Oreo Cookies', 'oreo-cookies', 'SNK-BIS-USA-001',
  (SELECT id FROM public.brands WHERE slug = 'mondelez' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'biscuits-cookies-wafers' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'sandwich-cookies' LIMIT 1),
  'Commercially packaged shelf-stable Oreo Cookies from USA.', 'Oreo Cookies — commercially sealed and shelf-stable packaged snack from USA (Flow Wrap). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'USA', 'USA',
  'Flow Wrap', 'Flow Wrap', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (USA).',
  95, 85, 'active'::public.product_status,
  false, true, false,
  true, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-BIS-USA-001' OR ex.slug = 'oreo-cookies');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-BIS-USA-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-BIS-USA-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'american-snack-collection' AND p.sku = 'SNK-BIS-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'best-sellers' AND p.sku = 'SNK-BIS-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'under-99' AND p.sku = 'SNK-BIS-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Twizzlers', 'twizzlers', 'SNK-CAN-USA-001',
  (SELECT id FROM public.brands WHERE slug = 'hersheys' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'candies-sweets' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chewy-candies' LIMIT 1),
  'Commercially packaged shelf-stable Twizzlers from USA.', 'Twizzlers — commercially sealed and shelf-stable packaged snack from USA (Sealed Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'USA', 'USA',
  'Sealed Pouch', 'Sealed Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (USA).',
  249, 225, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CAN-USA-001' OR ex.slug = 'twizzlers');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CAN-USA-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CAN-USA-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'american-snack-collection' AND p.sku = 'SNK-CAN-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'international-candy-collection' AND p.sku = 'SNK-CAN-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Jolly Rancher Candies', 'jolly-rancher-candies', 'SNK-CAN-USA-002',
  (SELECT id FROM public.brands WHERE slug = 'hersheys' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'candies-sweets' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'hard-candies' LIMIT 1),
  'Commercially packaged shelf-stable Jolly Rancher Candies from USA.', 'Jolly Rancher Candies — commercially sealed and shelf-stable packaged snack from USA (Sealed Bag). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'USA', 'USA',
  'Sealed Bag', 'Sealed Bag', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (USA).',
  225, 199, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CAN-USA-002' OR ex.slug = 'jolly-rancher-candies');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CAN-USA-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CAN-USA-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'american-snack-collection' AND p.sku = 'SNK-CAN-USA-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'international-candy-collection' AND p.sku = 'SNK-CAN-USA-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Skittles', 'skittles', 'SNK-CAN-USA-003',
  (SELECT id FROM public.brands WHERE slug = 'mars' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'candies-sweets' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'fruit-candies' LIMIT 1),
  'Commercially packaged shelf-stable Skittles from USA.', 'Skittles — commercially sealed and shelf-stable packaged snack from USA (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'USA', 'USA',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (USA).',
  140, 125, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CAN-USA-003' OR ex.slug = 'skittles');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CAN-USA-003' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CAN-USA-003' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'american-snack-collection' AND p.sku = 'SNK-CAN-USA-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'international-candy-collection' AND p.sku = 'SNK-CAN-USA-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'M&M''s', 'mms', 'SNK-CHO-USA-004',
  (SELECT id FROM public.brands WHERE slug = 'mars' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolates-cocoa-treats' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolate-bites' LIMIT 1),
  'Commercially packaged shelf-stable M&M''s from USA.', 'M&M''s — commercially sealed and shelf-stable packaged snack from USA (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'USA', 'USA',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (USA).',
  149, 135, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHO-USA-004' OR ex.slug = 'mms');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHO-USA-004' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHO-USA-004' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'american-snack-collection' AND p.sku = 'SNK-CHO-USA-004' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-CHO-USA-004' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Ritz Crackers', 'ritz-crackers', 'SNK-BIS-USA-002',
  (SELECT id FROM public.brands WHERE slug = 'mondelez' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'biscuits-cookies-wafers' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'crackers' LIMIT 1),
  'Commercially packaged shelf-stable Ritz Crackers from USA.', 'Ritz Crackers — commercially sealed and shelf-stable packaged snack from USA (Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'USA', 'USA',
  'Box', 'Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (USA).',
  249, 225, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-BIS-USA-002' OR ex.slug = 'ritz-crackers');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-BIS-USA-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-BIS-USA-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'american-snack-collection' AND p.sku = 'SNK-BIS-USA-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-BIS-USA-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Goldfish Crackers', 'goldfish-crackers', 'SNK-SAV-USA-001',
  (SELECT id FROM public.brands WHERE slug = 'pepperidge-farm' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'cheese-bites' LIMIT 1),
  'Commercially packaged shelf-stable Goldfish Crackers from USA.', 'Goldfish Crackers — commercially sealed and shelf-stable packaged snack from USA (Sealed Bag). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'USA', 'USA',
  'Sealed Bag', 'Sealed Bag', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (USA).',
  349, 315, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-USA-001' OR ex.slug = 'goldfish-crackers');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-USA-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-USA-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'american-snack-collection' AND p.sku = 'SNK-SAV-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-SAV-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Nature Valley Granola Bars', 'nature-valley-granola-bars', 'SNK-HLT-USA-001',
  (SELECT id FROM public.brands WHERE slug = 'general-mills' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'healthy-protein-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'granola-bars' LIMIT 1),
  'Commercially packaged shelf-stable Nature Valley Granola Bars from USA.', 'Nature Valley Granola Bars — commercially sealed and shelf-stable packaged snack from USA (Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'USA', 'USA',
  'Box', 'Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (USA).',
  299, 269, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-HLT-USA-001' OR ex.slug = 'nature-valley-granola-bars');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-HLT-USA-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-HLT-USA-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'american-snack-collection' AND p.sku = 'SNK-HLT-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'healthy-snack-collection' AND p.sku = 'SNK-HLT-USA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'American Pretzels', 'american-pretzels', 'SNK-SAV-USA-002',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'pretzels' LIMIT 1),
  'Commercially packaged shelf-stable American Pretzels from USA.', 'American Pretzels — commercially sealed and shelf-stable packaged snack from USA (Sealed Bag). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'USA', 'USA',
  'Sealed Bag', 'Sealed Bag', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (USA).',
  249, 225, 'active'::public.product_status,
  false, true, false,
  false, true, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-USA-002' OR ex.slug = 'american-pretzels');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-USA-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-USA-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'american-snack-collection' AND p.sku = 'SNK-SAV-USA-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-SAV-USA-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Peanut Butter Cups', 'peanut-butter-cups', 'SNK-CHO-USA-005',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolates-cocoa-treats' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'filled-chocolates' LIMIT 1),
  'Commercially packaged shelf-stable Peanut Butter Cups from USA.', 'Peanut Butter Cups — commercially sealed and shelf-stable packaged snack from USA (Wrapper Pack). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'USA', 'USA',
  'Wrapper Pack', 'Wrapper Pack', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (USA).',
  185, 165, 'active'::public.product_status,
  false, true, false,
  false, true, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHO-USA-005' OR ex.slug = 'peanut-butter-cups');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHO-USA-005' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHO-USA-005' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'american-snack-collection' AND p.sku = 'SNK-CHO-USA-005' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-CHO-USA-005' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Cadbury Dairy Milk', 'cadbury-dairy-milk', 'SNK-CHO-GBR-001',
  (SELECT id FROM public.brands WHERE slug = 'cadbury' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolates-cocoa-treats' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'milk-chocolate' LIMIT 1),
  'Commercially packaged shelf-stable Cadbury Dairy Milk from United Kingdom.', 'Cadbury Dairy Milk — commercially sealed and shelf-stable packaged snack from United Kingdom (Bar Wrapper). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'United Kingdom', 'GBR',
  'Bar Wrapper', 'Bar Wrapper', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (United Kingdom).',
  199, 179, 'active'::public.product_status,
  false, true, false,
  true, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHO-GBR-001' OR ex.slug = 'cadbury-dairy-milk');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHO-GBR-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHO-GBR-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-CHO-GBR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-CHO-GBR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'best-sellers' AND p.sku = 'SNK-CHO-GBR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Cadbury Flake', 'cadbury-flake', 'SNK-CHO-GBR-002',
  (SELECT id FROM public.brands WHERE slug = 'cadbury' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolates-cocoa-treats' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolate-bars' LIMIT 1),
  'Commercially packaged shelf-stable Cadbury Flake from United Kingdom.', 'Cadbury Flake — commercially sealed and shelf-stable packaged snack from United Kingdom (Bar Wrapper). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'United Kingdom', 'GBR',
  'Bar Wrapper', 'Bar Wrapper', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (United Kingdom).',
  149, 135, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHO-GBR-002' OR ex.slug = 'cadbury-flake');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHO-GBR-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHO-GBR-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-CHO-GBR-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-CHO-GBR-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Jaffa Cakes', 'jaffa-cakes', 'SNK-BAK-GBR-001',
  (SELECT id FROM public.brands WHERE slug = 'mcvities' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'packaged-bakery-dry-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'long-shelf-life-snack-cakes' LIMIT 1),
  'Commercially packaged shelf-stable Jaffa Cakes from United Kingdom.', 'Jaffa Cakes — commercially sealed and shelf-stable packaged snack from United Kingdom (Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'United Kingdom', 'GBR',
  'Box', 'Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (United Kingdom).',
  249, 225, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-BAK-GBR-001' OR ex.slug = 'jaffa-cakes');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-BAK-GBR-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-BAK-GBR-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-BAK-GBR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-BAK-GBR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Walkers Crisps', 'walkers-crisps', 'SNK-CHP-GBR-001',
  (SELECT id FROM public.brands WHERE slug = 'walkers' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chips-crisps' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'potato-chips' LIMIT 1),
  'Commercially packaged shelf-stable Walkers Crisps from United Kingdom.', 'Walkers Crisps — commercially sealed and shelf-stable packaged snack from United Kingdom (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'United Kingdom', 'GBR',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (United Kingdom).',
  165, 149, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHP-GBR-001' OR ex.slug = 'walkers-crisps');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHP-GBR-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHP-GBR-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-CHP-GBR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-CHP-GBR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'McVitie''s Digestive Biscuits', 'mcvities-digestive-biscuits', 'SNK-BIS-GBR-001',
  (SELECT id FROM public.brands WHERE slug = 'mcvities' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'biscuits-cookies-wafers' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'digestive-biscuits' LIMIT 1),
  'Commercially packaged shelf-stable McVitie''s Digestive Biscuits from United Kingdom.', 'McVitie''s Digestive Biscuits — commercially sealed and shelf-stable packaged snack from United Kingdom (Flow Wrap). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'United Kingdom', 'GBR',
  'Flow Wrap', 'Flow Wrap', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (United Kingdom).',
  220, 199, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-BIS-GBR-001' OR ex.slug = 'mcvities-digestive-biscuits');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-BIS-GBR-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-BIS-GBR-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-BIS-GBR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'best-sellers' AND p.sku = 'SNK-BIS-GBR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'McVitie''s Hobnobs', 'mcvities-hobnobs', 'SNK-BIS-GBR-002',
  (SELECT id FROM public.brands WHERE slug = 'mcvities' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'biscuits-cookies-wafers' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'digestive-biscuits' LIMIT 1),
  'Commercially packaged shelf-stable McVitie''s Hobnobs from United Kingdom.', 'McVitie''s Hobnobs — commercially sealed and shelf-stable packaged snack from United Kingdom (Flow Wrap). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'United Kingdom', 'GBR',
  'Flow Wrap', 'Flow Wrap', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (United Kingdom).',
  249, 225, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-BIS-GBR-002' OR ex.slug = 'mcvities-hobnobs');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-BIS-GBR-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-BIS-GBR-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-BIS-GBR-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-BIS-GBR-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Maltesers', 'maltesers', 'SNK-CHO-GBR-003',
  (SELECT id FROM public.brands WHERE slug = 'mars' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolates-cocoa-treats' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolate-bites' LIMIT 1),
  'Commercially packaged shelf-stable Maltesers from United Kingdom.', 'Maltesers — commercially sealed and shelf-stable packaged snack from United Kingdom (Box / Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'United Kingdom', 'GBR',
  'Box / Pouch', 'Box / Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (United Kingdom).',
  225, 199, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHO-GBR-003' OR ex.slug = 'maltesers');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHO-GBR-003' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHO-GBR-003' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-CHO-GBR-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-CHO-GBR-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Wine Gums', 'wine-gums', 'SNK-CAN-GBR-001',
  (SELECT id FROM public.brands WHERE slug = 'maynards-bassetts' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'candies-sweets' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'jelly-candies' LIMIT 1),
  'Commercially packaged shelf-stable Wine Gums from United Kingdom.', 'Wine Gums — commercially sealed and shelf-stable packaged snack from United Kingdom (Sealed Bag). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'United Kingdom', 'GBR',
  'Sealed Bag', 'Sealed Bag', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (United Kingdom).',
  249, 225, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CAN-GBR-001' OR ex.slug = 'wine-gums');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CAN-GBR-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CAN-GBR-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-CAN-GBR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'international-candy-collection' AND p.sku = 'SNK-CAN-GBR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Fox''s Biscuits', 'foxs-biscuits', 'SNK-BIS-GBR-003',
  (SELECT id FROM public.brands WHERE slug = 'foxs' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'biscuits-cookies-wafers' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolate-cookies' LIMIT 1),
  'Commercially packaged shelf-stable Fox''s Biscuits from United Kingdom.', 'Fox''s Biscuits — commercially sealed and shelf-stable packaged snack from United Kingdom (Tray Pack). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'United Kingdom', 'GBR',
  'Tray Pack', 'Tray Pack', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (United Kingdom).',
  299, 269, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-BIS-GBR-003' OR ex.slug = 'foxs-biscuits');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-BIS-GBR-003' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-BIS-GBR-003' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-BIS-GBR-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'premium-imported-snacks' AND p.sku = 'SNK-BIS-GBR-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Shortbread Biscuits', 'shortbread-biscuits', 'SNK-BIS-GBR-004',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'biscuits-cookies-wafers' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'shortbread' LIMIT 1),
  'Commercially packaged shelf-stable Shortbread Biscuits from United Kingdom.', 'Shortbread Biscuits — commercially sealed and shelf-stable packaged snack from United Kingdom (Tin / Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'United Kingdom', 'GBR',
  'Tin / Box', 'Tin / Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (United Kingdom).',
  399, 359, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-BIS-GBR-004' OR ex.slug = 'shortbread-biscuits');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-BIS-GBR-004' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-BIS-GBR-004' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-BIS-GBR-004' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'premium-imported-snacks' AND p.sku = 'SNK-BIS-GBR-004' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Haribo Goldbears', 'haribo-goldbears', 'SNK-CAN-GER-001',
  (SELECT id FROM public.brands WHERE slug = 'haribo' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'candies-sweets' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'gummy-bears' LIMIT 1),
  'Commercially packaged shelf-stable Haribo Goldbears from Germany.', 'Haribo Goldbears — commercially sealed and shelf-stable packaged snack from Germany (Sealed Bag). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Germany', 'GER',
  'Sealed Bag', 'Sealed Bag', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Germany).',
  199, 179, 'active'::public.product_status,
  false, true, false,
  true, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CAN-GER-001' OR ex.slug = 'haribo-goldbears');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CAN-GER-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CAN-GER-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-CAN-GER-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'international-candy-collection' AND p.sku = 'SNK-CAN-GER-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'best-sellers' AND p.sku = 'SNK-CAN-GER-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Haribo Happy Cola', 'haribo-happy-cola', 'SNK-CAN-GER-002',
  (SELECT id FROM public.brands WHERE slug = 'haribo' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'candies-sweets' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'gummy-bears' LIMIT 1),
  'Commercially packaged shelf-stable Haribo Happy Cola from Germany.', 'Haribo Happy Cola — commercially sealed and shelf-stable packaged snack from Germany (Sealed Bag). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Germany', 'GER',
  'Sealed Bag', 'Sealed Bag', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Germany).',
  199, 179, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CAN-GER-002' OR ex.slug = 'haribo-happy-cola');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CAN-GER-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CAN-GER-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-CAN-GER-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'international-candy-collection' AND p.sku = 'SNK-CAN-GER-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Ritter Sport Chocolate', 'ritter-sport-chocolate', 'SNK-CHO-GER-001',
  (SELECT id FROM public.brands WHERE slug = 'ritter-sport' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolates-cocoa-treats' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolate-bars' LIMIT 1),
  'Commercially packaged shelf-stable Ritter Sport Chocolate from Germany.', 'Ritter Sport Chocolate — commercially sealed and shelf-stable packaged snack from Germany (Square Wrapper). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Germany', 'GER',
  'Square Wrapper', 'Square Wrapper', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Germany).',
  299, 269, 'active'::public.product_status,
  false, true, true,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHO-GER-001' OR ex.slug = 'ritter-sport-chocolate');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHO-GER-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHO-GER-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-CHO-GER-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-CHO-GER-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'premium-imported-snacks' AND p.sku = 'SNK-CHO-GER-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Knoppers Wafer', 'knoppers-wafer', 'SNK-BIS-GER-001',
  (SELECT id FROM public.brands WHERE slug = 'storck' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'biscuits-cookies-wafers' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'biscuits-chocolate-wafers' LIMIT 1),
  'Commercially packaged shelf-stable Knoppers Wafer from Germany.', 'Knoppers Wafer — commercially sealed and shelf-stable packaged snack from Germany (Multi-Pack Flow Wrap). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Germany', 'GER',
  'Multi-Pack Flow Wrap', 'Multi-Pack Flow Wrap', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Germany).',
  299, 269, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-BIS-GER-001' OR ex.slug = 'knoppers-wafer');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-BIS-GER-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-BIS-GER-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-BIS-GER-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-BIS-GER-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-BIS-GER-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Kinder Chocolate', 'kinder-chocolate', 'SNK-CHO-GER-002',
  (SELECT id FROM public.brands WHERE slug = 'ferrero' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolates-cocoa-treats' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'milk-chocolate' LIMIT 1),
  'Commercially packaged shelf-stable Kinder Chocolate from Germany.', 'Kinder Chocolate — commercially sealed and shelf-stable packaged snack from Germany (Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Germany', 'GER',
  'Box', 'Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Germany).',
  249, 225, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHO-GER-002' OR ex.slug = 'kinder-chocolate');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHO-GER-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHO-GER-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-CHO-GER-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-CHO-GER-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Kinder Bueno', 'kinder-bueno', 'SNK-CHO-GER-003',
  (SELECT id FROM public.brands WHERE slug = 'ferrero' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolates-cocoa-treats' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolate-wafers' LIMIT 1),
  'Commercially packaged shelf-stable Kinder Bueno from Germany.', 'Kinder Bueno — commercially sealed and shelf-stable packaged snack from Germany (Twin Bar Pack). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Germany', 'GER',
  'Twin Bar Pack', 'Twin Bar Pack', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Germany).',
  185, 165, 'active'::public.product_status,
  false, true, false,
  true, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHO-GER-003' OR ex.slug = 'kinder-bueno');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHO-GER-003' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHO-GER-003' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-CHO-GER-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-CHO-GER-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'best-sellers' AND p.sku = 'SNK-CHO-GER-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'German Pretzels (Shelf-Stable Packaged)', 'german-pretzels-shelf-stable-packaged', 'SNK-SAV-GER-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'pretzels' LIMIT 1),
  'Commercially packaged shelf-stable German Pretzels (Shelf-Stable Packaged) from Germany.', 'German Pretzels (Shelf-Stable Packaged) — commercially sealed and shelf-stable packaged snack from Germany (Sealed Bag). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Germany', 'GER',
  'Sealed Bag', 'Sealed Bag', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Germany).',
  249, 219, 'active'::public.product_status,
  false, true, false,
  false, true, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-GER-001' OR ex.slug = 'german-pretzels-shelf-stable-packaged');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-GER-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-GER-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-SAV-GER-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-SAV-GER-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Leibniz Butter Biscuits', 'leibniz-butter-biscuits', 'SNK-BIS-GER-002',
  (SELECT id FROM public.brands WHERE slug = 'bahlsen' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'biscuits-cookies-wafers' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'butter-cookies' LIMIT 1),
  'Commercially packaged shelf-stable Leibniz Butter Biscuits from Germany.', 'Leibniz Butter Biscuits — commercially sealed and shelf-stable packaged snack from Germany (Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Germany', 'GER',
  'Box', 'Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Germany).',
  299, 269, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-BIS-GER-002' OR ex.slug = 'leibniz-butter-biscuits');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-BIS-GER-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-BIS-GER-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-BIS-GER-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'premium-imported-snacks' AND p.sku = 'SNK-BIS-GER-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Thai Dried Mango', 'thai-dried-mango', 'SNK-DRF-THA-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'dried-fruits-fruit-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'dried-mango' LIMIT 1),
  'Commercially packaged shelf-stable Thai Dried Mango from Thailand.', 'Thai Dried Mango — commercially sealed and shelf-stable packaged snack from Thailand (Resealable Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Thailand', 'THA',
  'Resealable Pouch', 'Resealable Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Thailand).',
  299, 269, 'active'::public.product_status,
  false, true, false,
  false, false, true, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-DRF-THA-001' OR ex.slug = 'thai-dried-mango');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-DRF-THA-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-DRF-THA-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-DRF-THA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'healthy-snack-collection' AND p.sku = 'SNK-DRF-THA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'trending-international-snacks' AND p.sku = 'SNK-DRF-THA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Thai Coconut Chips', 'thai-coconut-chips', 'SNK-DRF-THA-002',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'dried-fruits-fruit-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'dried-coconut' LIMIT 1),
  'Commercially packaged shelf-stable Thai Coconut Chips from Thailand.', 'Thai Coconut Chips — commercially sealed and shelf-stable packaged snack from Thailand (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Thailand', 'THA',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Thailand).',
  199, 179, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-DRF-THA-002' OR ex.slug = 'thai-coconut-chips');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-DRF-THA-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-DRF-THA-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-DRF-THA-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'healthy-snack-collection' AND p.sku = 'SNK-DRF-THA-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-DRF-THA-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Tao Kae Noi Seaweed Snacks', 'tao-kae-noi-seaweed-snacks', 'SNK-SAV-THA-001',
  (SELECT id FROM public.brands WHERE slug = 'tao-kae-noi' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'seaweed-snacks' LIMIT 1),
  'Commercially packaged shelf-stable Tao Kae Noi Seaweed Snacks from Thailand.', 'Tao Kae Noi Seaweed Snacks — commercially sealed and shelf-stable packaged snack from Thailand (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Thailand', 'THA',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Thailand).',
  149, 135, 'active'::public.product_status,
  false, true, false,
  true, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-THA-001' OR ex.slug = 'tao-kae-noi-seaweed-snacks');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-THA-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-THA-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-SAV-THA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-SAV-THA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'best-sellers' AND p.sku = 'SNK-SAV-THA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Thai Rice Crackers', 'thai-rice-crackers', 'SNK-SAV-THA-002',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'rice-crackers' LIMIT 1),
  'Commercially packaged shelf-stable Thai Rice Crackers from Thailand.', 'Thai Rice Crackers — commercially sealed and shelf-stable packaged snack from Thailand (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Thailand', 'THA',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Thailand).',
  185, 165, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-THA-002' OR ex.slug = 'thai-rice-crackers');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-THA-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-THA-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-SAV-THA-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-SAV-THA-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Tom Yum Instant Noodles', 'tom-yum-instant-noodles', 'SNK-RAM-THA-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'instant-noodles-packaged-ramen' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'thai-instant-noodles' LIMIT 1),
  'Commercially packaged shelf-stable Tom Yum Instant Noodles from Thailand.', 'Tom Yum Instant Noodles — commercially sealed and shelf-stable packaged snack from Thailand (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Thailand', 'THA',
  'Foil Pouch', 'Foil Pouch', 'Spicy', 'Packaged dry noodles — follow verified manufacturer cooking instructions on pack.',
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Thailand).',
  99, 89, 'active'::public.product_status,
  false, true, false,
  false, true, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-RAM-THA-001' OR ex.slug = 'tom-yum-instant-noodles');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-RAM-THA-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-RAM-THA-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-RAM-THA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-RAM-THA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'under-99' AND p.sku = 'SNK-RAM-THA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Thai Spicy Peanuts', 'thai-spicy-peanuts', 'SNK-SAV-THA-003',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'spicy-peanuts' LIMIT 1),
  'Commercially packaged shelf-stable Thai Spicy Peanuts from Thailand.', 'Thai Spicy Peanuts — commercially sealed and shelf-stable packaged snack from Thailand (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Thailand', 'THA',
  'Foil Pouch', 'Foil Pouch', 'Spicy', NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Thailand).',
  175, 159, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-THA-003' OR ex.slug = 'thai-spicy-peanuts');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-THA-003' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-THA-003' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-SAV-THA-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-SAV-THA-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-SAV-THA-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Thai Banana Chips', 'thai-banana-chips', 'SNK-CHP-THA-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chips-crisps' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'banana-chips' LIMIT 1),
  'Commercially packaged shelf-stable Thai Banana Chips from Thailand.', 'Thai Banana Chips — commercially sealed and shelf-stable packaged snack from Thailand (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Thailand', 'THA',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Thailand).',
  165, 149, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHP-THA-001' OR ex.slug = 'thai-banana-chips');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHP-THA-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHP-THA-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-CHP-THA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-CHP-THA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Thai Fruit Candies', 'thai-fruit-candies', 'SNK-CAN-THA-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'candies-sweets' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'fruit-candies' LIMIT 1),
  'Commercially packaged shelf-stable Thai Fruit Candies from Thailand.', 'Thai Fruit Candies — commercially sealed and shelf-stable packaged snack from Thailand (Sealed Bag). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Thailand', 'THA',
  'Sealed Bag', 'Sealed Bag', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Thailand).',
  149, 135, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CAN-THA-001' OR ex.slug = 'thai-fruit-candies');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CAN-THA-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CAN-THA-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-CAN-THA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'international-candy-collection' AND p.sku = 'SNK-CAN-THA-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Takis', 'takis', 'SNK-CHP-MEX-001',
  (SELECT id FROM public.brands WHERE slug = 'barcel' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chips-crisps' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'tortilla-chips' LIMIT 1),
  'Commercially packaged shelf-stable Takis from Mexico.', 'Takis — commercially sealed and shelf-stable packaged snack from Mexico (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Mexico', 'MEX',
  'Foil Pouch', 'Foil Pouch', 'Spicy', NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Mexico).',
  325, 295, 'active'::public.product_status,
  false, true, false,
  false, false, true, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHP-MEX-001' OR ex.slug = 'takis');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHP-MEX-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHP-MEX-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-CHP-MEX-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-CHP-MEX-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'trending-international-snacks' AND p.sku = 'SNK-CHP-MEX-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Mexican Tortilla Chips', 'mexican-tortilla-chips', 'SNK-CHP-MEX-002',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chips-crisps' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'tortilla-chips' LIMIT 1),
  'Commercially packaged shelf-stable Mexican Tortilla Chips from Mexico.', 'Mexican Tortilla Chips — commercially sealed and shelf-stable packaged snack from Mexico (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Mexico', 'MEX',
  'Foil Pouch', 'Foil Pouch', 'Spicy', NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Mexico).',
  249, 219, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHP-MEX-002' OR ex.slug = 'mexican-tortilla-chips');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHP-MEX-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHP-MEX-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-CHP-MEX-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-CHP-MEX-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Chili Lime Corn Snacks', 'chili-lime-corn-snacks', 'SNK-CHP-MEX-003',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chips-crisps' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'corn-chips' LIMIT 1),
  'Commercially packaged shelf-stable Chili Lime Corn Snacks from Mexico.', 'Chili Lime Corn Snacks — commercially sealed and shelf-stable packaged snack from Mexico (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Mexico', 'MEX',
  'Foil Pouch', 'Foil Pouch', 'Spicy', NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Mexico).',
  199, 179, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHP-MEX-003' OR ex.slug = 'chili-lime-corn-snacks');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHP-MEX-003' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHP-MEX-003' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-CHP-MEX-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-CHP-MEX-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Mexican Spicy Peanuts', 'mexican-spicy-peanuts', 'SNK-SAV-MEX-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'spicy-peanuts' LIMIT 1),
  'Commercially packaged shelf-stable Mexican Spicy Peanuts from Mexico.', 'Mexican Spicy Peanuts — commercially sealed and shelf-stable packaged snack from Mexico (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Mexico', 'MEX',
  'Foil Pouch', 'Foil Pouch', 'Spicy', NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Mexico).',
  199, 179, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-MEX-001' OR ex.slug = 'mexican-spicy-peanuts');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-MEX-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-MEX-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-SAV-MEX-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-SAV-MEX-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Packaged Salsa Chips', 'packaged-salsa-chips', 'SNK-CHP-MEX-004',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chips-crisps' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'nachos' LIMIT 1),
  'Commercially packaged shelf-stable Packaged Salsa Chips from Mexico.', 'Packaged Salsa Chips — commercially sealed and shelf-stable packaged snack from Mexico (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Mexico', 'MEX',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Mexico).',
  225, 199, 'active'::public.product_status,
  false, true, false,
  false, true, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHP-MEX-004' OR ex.slug = 'packaged-salsa-chips');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHP-MEX-004' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHP-MEX-004' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-CHP-MEX-004' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Churro Chips', 'churro-chips', 'SNK-CHP-MEX-005',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chips-crisps' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'flavoured-chips' LIMIT 1),
  'Commercially packaged shelf-stable Churro Chips from Mexico.', 'Churro Chips — commercially sealed and shelf-stable packaged snack from Mexico (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Mexico', 'MEX',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Mexico).',
  249, 225, 'active'::public.product_status,
  false, true, false,
  false, false, false, true, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHP-MEX-005' OR ex.slug = 'churro-chips');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHP-MEX-005' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHP-MEX-005' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'rare-international-finds' AND p.sku = 'SNK-CHP-MEX-005' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-CHP-MEX-005' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Mexican Tamarind Candies', 'mexican-tamarind-candies', 'SNK-CAN-MEX-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'candies-sweets' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'sour-candies' LIMIT 1),
  'Commercially packaged shelf-stable Mexican Tamarind Candies from Mexico.', 'Mexican Tamarind Candies — commercially sealed and shelf-stable packaged snack from Mexico (Sealed Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Mexico', 'MEX',
  'Sealed Pouch', 'Sealed Pouch', 'Spicy', NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Mexico).',
  175, 155, 'active'::public.product_status,
  false, true, false,
  false, false, false, true, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CAN-MEX-001' OR ex.slug = 'mexican-tamarind-candies');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CAN-MEX-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CAN-MEX-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'international-candy-collection' AND p.sku = 'SNK-CAN-MEX-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-CAN-MEX-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'rare-international-finds' AND p.sku = 'SNK-CAN-MEX-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Mexican Fruit Candies', 'mexican-fruit-candies', 'SNK-CAN-MEX-002',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'candies-sweets' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'fruit-candies' LIMIT 1),
  'Commercially packaged shelf-stable Mexican Fruit Candies from Mexico.', 'Mexican Fruit Candies — commercially sealed and shelf-stable packaged snack from Mexico (Sealed Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Mexico', 'MEX',
  'Sealed Pouch', 'Sealed Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Mexico).',
  165, 149, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CAN-MEX-002' OR ex.slug = 'mexican-fruit-candies');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CAN-MEX-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CAN-MEX-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'international-candy-collection' AND p.sku = 'SNK-CAN-MEX-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Haldiram''s Aloo Bhujia', 'haldirams-aloo-bhujia', 'SNK-SAV-IND-001',
  (SELECT id FROM public.brands WHERE slug = 'haldirams' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'sev-and-bhujia' LIMIT 1),
  'Commercially packaged shelf-stable Haldiram''s Aloo Bhujia from India.', 'Haldiram''s Aloo Bhujia — commercially sealed and shelf-stable packaged snack from India (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'India', 'IND',
  'Foil Pouch', 'Foil Pouch', 'Spicy', NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Domestic India packaged food product.',
  65, 59, 'active'::public.product_status,
  false, true, false,
  true, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-IND-001' OR ex.slug = 'haldirams-aloo-bhujia');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-IND-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-IND-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-SAV-IND-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-SAV-IND-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'best-sellers' AND p.sku = 'SNK-SAV-IND-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'under-99' AND p.sku = 'SNK-SAV-IND-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Haldiram''s Khatta Meetha', 'haldirams-khatta-meetha', 'SNK-SAV-IND-002',
  (SELECT id FROM public.brands WHERE slug = 'haldirams' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'indian-namkeen' LIMIT 1),
  'Commercially packaged shelf-stable Haldiram''s Khatta Meetha from India.', 'Haldiram''s Khatta Meetha — commercially sealed and shelf-stable packaged snack from India (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'India', 'IND',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Domestic India packaged food product.',
  65, 59, 'active'::public.product_status,
  false, true, false,
  true, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-IND-002' OR ex.slug = 'haldirams-khatta-meetha');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-IND-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-IND-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-SAV-IND-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'best-sellers' AND p.sku = 'SNK-SAV-IND-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'under-99' AND p.sku = 'SNK-SAV-IND-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Haldiram''s Moong Dal', 'haldirams-moong-dal', 'SNK-SAV-IND-003',
  (SELECT id FROM public.brands WHERE slug = 'haldirams' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'indian-namkeen' LIMIT 1),
  'Commercially packaged shelf-stable Haldiram''s Moong Dal from India.', 'Haldiram''s Moong Dal — commercially sealed and shelf-stable packaged snack from India (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'India', 'IND',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Domestic India packaged food product.',
  65, 59, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-IND-003' OR ex.slug = 'haldirams-moong-dal');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-IND-003' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-IND-003' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-SAV-IND-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'healthy-snack-collection' AND p.sku = 'SNK-SAV-IND-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'under-99' AND p.sku = 'SNK-SAV-IND-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Haldiram''s Bhujia Sev', 'haldirams-bhujia-sev', 'SNK-SAV-IND-004',
  (SELECT id FROM public.brands WHERE slug = 'haldirams' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'sev-and-bhujia' LIMIT 1),
  'Commercially packaged shelf-stable Haldiram''s Bhujia Sev from India.', 'Haldiram''s Bhujia Sev — commercially sealed and shelf-stable packaged snack from India (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'India', 'IND',
  'Foil Pouch', 'Foil Pouch', 'Spicy', NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Domestic India packaged food product.',
  65, 59, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-IND-004' OR ex.slug = 'haldirams-bhujia-sev');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-IND-004' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-IND-004' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-SAV-IND-004' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-SAV-IND-004' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'under-99' AND p.sku = 'SNK-SAV-IND-004' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Banana Chips', 'banana-chips', 'SNK-CHP-IND-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chips-crisps' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'banana-chips' LIMIT 1),
  'Commercially packaged shelf-stable Banana Chips from India.', 'Banana Chips — commercially sealed and shelf-stable packaged snack from India (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'India', 'IND',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Domestic India packaged food product.',
  99, 89, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHP-IND-001' OR ex.slug = 'banana-chips');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHP-IND-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHP-IND-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-CHP-IND-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'asian-snack-collection' AND p.sku = 'SNK-CHP-IND-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'under-99' AND p.sku = 'SNK-CHP-IND-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Murukku', 'murukku', 'SNK-TRD-IND-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'traditional-regional-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'indian-murukku' LIMIT 1),
  'Commercially packaged shelf-stable Murukku from India.', 'Murukku — commercially sealed and shelf-stable packaged snack from India (Sealed Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'India', 'IND',
  'Sealed Pouch', 'Sealed Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Domestic India packaged food product.',
  95, 85, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-TRD-IND-001' OR ex.slug = 'murukku');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-TRD-IND-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-TRD-IND-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-TRD-IND-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'under-99' AND p.sku = 'SNK-TRD-IND-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Chakli', 'chakli', 'SNK-TRD-IND-002',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'traditional-regional-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chakli' LIMIT 1),
  'Commercially packaged shelf-stable Chakli from India.', 'Chakli — commercially sealed and shelf-stable packaged snack from India (Sealed Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'India', 'IND',
  'Sealed Pouch', 'Sealed Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Domestic India packaged food product.',
  95, 85, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-TRD-IND-002' OR ex.slug = 'chakli');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-TRD-IND-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-TRD-IND-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-TRD-IND-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'under-99' AND p.sku = 'SNK-TRD-IND-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Masala Peanuts', 'masala-peanuts', 'SNK-SAV-IND-005',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'spicy-peanuts' LIMIT 1),
  'Commercially packaged shelf-stable Masala Peanuts from India.', 'Masala Peanuts — commercially sealed and shelf-stable packaged snack from India (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'India', 'IND',
  'Foil Pouch', 'Foil Pouch', 'Spicy', NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Domestic India packaged food product.',
  85, 75, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-IND-005' OR ex.slug = 'masala-peanuts');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-IND-005' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-IND-005' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-SAV-IND-005' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-SAV-IND-005' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'under-99' AND p.sku = 'SNK-SAV-IND-005' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Roasted Makhana', 'roasted-makhana', 'SNK-HLT-IND-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'healthy-protein-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'roasted-makhana' LIMIT 1),
  'Commercially packaged shelf-stable Roasted Makhana from India.', 'Roasted Makhana — commercially sealed and shelf-stable packaged snack from India (Nitrogen-Flushed Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'India', 'IND',
  'Nitrogen-Flushed Pouch', 'Nitrogen-Flushed Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Domestic India packaged food product.',
  149, 129, 'active'::public.product_status,
  false, true, false,
  false, false, true, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-HLT-IND-001' OR ex.slug = 'roasted-makhana');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-HLT-IND-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-HLT-IND-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'healthy-snack-collection' AND p.sku = 'SNK-HLT-IND-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-HLT-IND-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'trending-international-snacks' AND p.sku = 'SNK-HLT-IND-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Chikki', 'chikki', 'SNK-TRD-IND-003',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'traditional-regional-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chikki' LIMIT 1),
  'Commercially packaged shelf-stable Chikki from India.', 'Chikki — commercially sealed and shelf-stable packaged snack from India (Sealed Tray / Wrapper). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'India', 'IND',
  'Sealed Tray / Wrapper', 'Sealed Tray / Wrapper', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Domestic India packaged food product.',
  99, 89, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-TRD-IND-003' OR ex.slug = 'chikki');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-TRD-IND-003' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-TRD-IND-003' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'healthy-snack-collection' AND p.sku = 'SNK-TRD-IND-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'under-99' AND p.sku = 'SNK-TRD-IND-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Mixture', 'mixture', 'SNK-SAV-IND-006',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'spicy-mixtures' LIMIT 1),
  'Commercially packaged shelf-stable Mixture from India.', 'Mixture — commercially sealed and shelf-stable packaged snack from India (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'India', 'IND',
  'Foil Pouch', 'Foil Pouch', 'Spicy', NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Domestic India packaged food product.',
  85, 79, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-IND-006' OR ex.slug = 'mixture');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-IND-006' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-IND-006' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-SAV-IND-006' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-SAV-IND-006' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'under-99' AND p.sku = 'SNK-SAV-IND-006' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Masala Papad', 'masala-papad', 'SNK-TRD-IND-004',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'traditional-regional-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'regional-indian-snacks' LIMIT 1),
  'Commercially packaged shelf-stable Masala Papad from India.', 'Masala Papad — commercially sealed and shelf-stable packaged snack from India (Sealed Pack). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'India', 'IND',
  'Sealed Pack', 'Sealed Pack', 'Spicy', NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Domestic India packaged food product.',
  95, 85, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-TRD-IND-004' OR ex.slug = 'masala-papad');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-TRD-IND-004' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-TRD-IND-004' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-TRD-IND-004' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-TRD-IND-004' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'under-99' AND p.sku = 'SNK-TRD-IND-004' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Spicy Corn Mixture', 'spicy-corn-mixture', 'SNK-SAV-IND-007',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'spicy-mixtures' LIMIT 1),
  'Commercially packaged shelf-stable Spicy Corn Mixture from India.', 'Spicy Corn Mixture — commercially sealed and shelf-stable packaged snack from India (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'India', 'IND',
  'Foil Pouch', 'Foil Pouch', 'Spicy', NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Domestic India packaged food product.',
  85, 79, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-IND-007' OR ex.slug = 'spicy-corn-mixture');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-IND-007' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-IND-007' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'spicy-snacks-collection' AND p.sku = 'SNK-SAV-IND-007' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-SAV-IND-007' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'under-99' AND p.sku = 'SNK-SAV-IND-007' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Roasted Chickpeas', 'roasted-chickpeas', 'SNK-HLT-IND-002',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'healthy-protein-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'healthy-roasted-chickpeas' LIMIT 1),
  'Commercially packaged shelf-stable Roasted Chickpeas from India.', 'Roasted Chickpeas — commercially sealed and shelf-stable packaged snack from India (Resealable Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'India', 'IND',
  'Resealable Pouch', 'Resealable Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Domestic India packaged food product.',
  99, 89, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-HLT-IND-002' OR ex.slug = 'roasted-chickpeas');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-HLT-IND-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-HLT-IND-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'healthy-snack-collection' AND p.sku = 'SNK-HLT-IND-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-HLT-IND-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'under-99' AND p.sku = 'SNK-HLT-IND-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Indian Khakhra', 'indian-khakhra', 'SNK-TRD-IND-005',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'traditional-regional-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'regional-indian-snacks' LIMIT 1),
  'Commercially packaged shelf-stable Indian Khakhra from India.', 'Indian Khakhra — commercially sealed and shelf-stable packaged snack from India (Vacuum-Sealed Pack). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'India', 'IND',
  'Vacuum-Sealed Pack', 'Vacuum-Sealed Pack', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Domestic India packaged food product.',
  110, 95, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-TRD-IND-005' OR ex.slug = 'indian-khakhra');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-TRD-IND-005' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-TRD-IND-005' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'healthy-snack-collection' AND p.sku = 'SNK-TRD-IND-005' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-TRD-IND-005' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'under-99' AND p.sku = 'SNK-TRD-IND-005' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Packaged Coconut Chips', 'packaged-coconut-chips', 'SNK-DRF-IND-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'dried-fruits-fruit-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'dried-coconut' LIMIT 1),
  'Commercially packaged shelf-stable Packaged Coconut Chips from India.', 'Packaged Coconut Chips — commercially sealed and shelf-stable packaged snack from India (Foil Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'India', 'IND',
  'Foil Pouch', 'Foil Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Domestic India packaged food product.',
  135, 119, 'active'::public.product_status,
  false, true, false,
  false, true, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-DRF-IND-001' OR ex.slug = 'packaged-coconut-chips');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-DRF-IND-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-DRF-IND-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'healthy-snack-collection' AND p.sku = 'SNK-DRF-IND-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-DRF-IND-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Turkish Delight', 'turkish-delight', 'SNK-TRD-TUR-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'traditional-regional-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'turkish-delight' LIMIT 1),
  'Commercially packaged shelf-stable Turkish Delight from Turkey.', 'Turkish Delight — commercially sealed and shelf-stable packaged snack from Turkey (Sealed Gift Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Turkey', 'TUR',
  'Sealed Gift Box', 'Sealed Gift Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Turkey).',
  449, 399, 'active'::public.product_status,
  false, true, true,
  false, false, false, true, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-TRD-TUR-001' OR ex.slug = 'turkish-delight');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-TRD-TUR-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-TRD-TUR-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'premium-imported-snacks' AND p.sku = 'SNK-TRD-TUR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'international-candy-collection' AND p.sku = 'SNK-TRD-TUR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'rare-international-finds' AND p.sku = 'SNK-TRD-TUR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Turkish Pistachio Sweets (Shelf-Stable Packaged)', 'turkish-pistachio-sweets-shelf-stable-packaged', 'SNK-CAN-TUR-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'candies-sweets' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'international-sweets' LIMIT 1),
  'Commercially packaged shelf-stable Turkish Pistachio Sweets (Shelf-Stable Packaged) from Turkey.', 'Turkish Pistachio Sweets (Shelf-Stable Packaged) — commercially sealed and shelf-stable packaged snack from Turkey (Sealed Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Turkey', 'TUR',
  'Sealed Box', 'Sealed Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Turkey).',
  549, 499, 'active'::public.product_status,
  false, true, false,
  false, false, false, true, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CAN-TUR-001' OR ex.slug = 'turkish-pistachio-sweets-shelf-stable-packaged');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CAN-TUR-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CAN-TUR-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'premium-imported-snacks' AND p.sku = 'SNK-CAN-TUR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'rare-international-finds' AND p.sku = 'SNK-CAN-TUR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Turkish Sesame Crackers', 'turkish-sesame-crackers', 'SNK-SAV-TUR-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-spicy-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'savoury-crackers' LIMIT 1),
  'Commercially packaged shelf-stable Turkish Sesame Crackers from Turkey.', 'Turkish Sesame Crackers — commercially sealed and shelf-stable packaged snack from Turkey (Flow Wrap). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Turkey', 'TUR',
  'Flow Wrap', 'Flow Wrap', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Turkey).',
  249, 219, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-SAV-TUR-001' OR ex.slug = 'turkish-sesame-crackers');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-SAV-TUR-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-SAV-TUR-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-SAV-TUR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Turkish Dried Apricots', 'turkish-dried-apricots', 'SNK-DRF-TUR-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'dried-fruits-fruit-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'dried-apricots' LIMIT 1),
  'Commercially packaged shelf-stable Turkish Dried Apricots from Turkey.', 'Turkish Dried Apricots — commercially sealed and shelf-stable packaged snack from Turkey (Resealable Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Turkey', 'TUR',
  'Resealable Pouch', 'Resealable Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Turkey).',
  399, 359, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-DRF-TUR-001' OR ex.slug = 'turkish-dried-apricots');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-DRF-TUR-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-DRF-TUR-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'healthy-snack-collection' AND p.sku = 'SNK-DRF-TUR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'premium-imported-snacks' AND p.sku = 'SNK-DRF-TUR-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Turkish Dried Figs', 'turkish-dried-figs', 'SNK-DRF-TUR-002',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'dried-fruits-fruit-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'dried-figs' LIMIT 1),
  'Commercially packaged shelf-stable Turkish Dried Figs from Turkey.', 'Turkish Dried Figs — commercially sealed and shelf-stable packaged snack from Turkey (Resealable Pouch). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Turkey', 'TUR',
  'Resealable Pouch', 'Resealable Pouch', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Turkey).',
  449, 399, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-DRF-TUR-002' OR ex.slug = 'turkish-dried-figs');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-DRF-TUR-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-DRF-TUR-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'healthy-snack-collection' AND p.sku = 'SNK-DRF-TUR-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'premium-imported-snacks' AND p.sku = 'SNK-DRF-TUR-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Packaged Baklava (Shelf-Stable Packaged)', 'packaged-baklava-shelf-stable-packaged', 'SNK-TRD-TUR-002',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'traditional-regional-snacks' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'packaged-baklava' LIMIT 1),
  'Commercially packaged shelf-stable Packaged Baklava (Shelf-Stable Packaged) from Turkey.', 'Packaged Baklava (Shelf-Stable Packaged) — commercially sealed and shelf-stable packaged snack from Turkey (Vacuum-Sealed Tin / Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Turkey', 'TUR',
  'Vacuum-Sealed Tin / Box', 'Vacuum-Sealed Tin / Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Turkey).',
  699, 629, 'active'::public.product_status,
  false, true, false,
  false, false, false, true, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-TRD-TUR-002' OR ex.slug = 'packaged-baklava-shelf-stable-packaged');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-TRD-TUR-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-TRD-TUR-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'premium-imported-snacks' AND p.sku = 'SNK-TRD-TUR-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'rare-international-finds' AND p.sku = 'SNK-TRD-TUR-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Lotus Biscoff Biscuits', 'lotus-biscoff-biscuits', 'SNK-BIS-BEL-001',
  (SELECT id FROM public.brands WHERE slug = 'lotus-bakeries' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'biscuits-cookies-wafers' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'international-cookies' LIMIT 1),
  'Commercially packaged shelf-stable Lotus Biscoff Biscuits from Belgium.', 'Lotus Biscoff Biscuits — commercially sealed and shelf-stable packaged snack from Belgium (Flow Wrap). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Belgium', 'BEL',
  'Flow Wrap', 'Flow Wrap', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Belgium).',
  299, 269, 'active'::public.product_status,
  false, true, true,
  true, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-BIS-BEL-001' OR ex.slug = 'lotus-biscoff-biscuits');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-BIS-BEL-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-BIS-BEL-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-BIS-BEL-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'premium-imported-snacks' AND p.sku = 'SNK-BIS-BEL-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'best-sellers' AND p.sku = 'SNK-BIS-BEL-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Lotus Biscoff Spread', 'lotus-biscoff-spread', 'SNK-ING-BEL-001',
  (SELECT id FROM public.brands WHERE slug = 'lotus-bakeries' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'packaged-snack-ingredients-toppings' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolate-spread' LIMIT 1),
  'Commercially packaged shelf-stable Lotus Biscoff Spread from Belgium.', 'Lotus Biscoff Spread — commercially sealed and shelf-stable packaged snack from Belgium (Sealed Glass Jar). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Belgium', 'BEL',
  'Sealed Glass Jar', 'Sealed Glass Jar', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Belgium).',
  499, 449, 'active'::public.product_status,
  false, true, false,
  false, false, true, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-ING-BEL-001' OR ex.slug = 'lotus-biscoff-spread');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-ING-BEL-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-ING-BEL-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-ING-BEL-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'premium-imported-snacks' AND p.sku = 'SNK-ING-BEL-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'trending-international-snacks' AND p.sku = 'SNK-ING-BEL-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Belgian Chocolate Bars', 'belgian-chocolate-bars', 'SNK-CHO-BEL-001',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolates-cocoa-treats' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'premium-chocolate' LIMIT 1),
  'Commercially packaged shelf-stable Belgian Chocolate Bars from Belgium.', 'Belgian Chocolate Bars — commercially sealed and shelf-stable packaged snack from Belgium (Bar Box / Wrapper). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Belgium', 'BEL',
  'Bar Box / Wrapper', 'Bar Box / Wrapper', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Belgium).',
  399, 359, 'active'::public.product_status,
  false, true, true,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHO-BEL-001' OR ex.slug = 'belgian-chocolate-bars');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHO-BEL-001' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHO-BEL-001' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-CHO-BEL-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-CHO-BEL-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'premium-imported-snacks' AND p.sku = 'SNK-CHO-BEL-001' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Belgian Chocolate Wafers', 'belgian-chocolate-wafers', 'SNK-CHO-BEL-002',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolates-cocoa-treats' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolate-wafers' LIMIT 1),
  'Commercially packaged shelf-stable Belgian Chocolate Wafers from Belgium.', 'Belgian Chocolate Wafers — commercially sealed and shelf-stable packaged snack from Belgium (Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Belgium', 'BEL',
  'Box', 'Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Belgium).',
  349, 315, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHO-BEL-002' OR ex.slug = 'belgian-chocolate-wafers');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHO-BEL-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHO-BEL-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-CHO-BEL-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-CHO-BEL-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'crunchy-snacks-collection' AND p.sku = 'SNK-CHO-BEL-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Belgian Butter Cookies', 'belgian-butter-cookies', 'SNK-BIS-BEL-002',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'biscuits-cookies-wafers' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'butter-cookies' LIMIT 1),
  'Commercially packaged shelf-stable Belgian Butter Cookies from Belgium.', 'Belgian Butter Cookies — commercially sealed and shelf-stable packaged snack from Belgium (Tin / Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Belgium', 'BEL',
  'Tin / Box', 'Tin / Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Belgium).',
  449, 399, 'active'::public.product_status,
  false, true, false,
  false, false, false, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-BIS-BEL-002' OR ex.slug = 'belgian-butter-cookies');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-BIS-BEL-002' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-BIS-BEL-002' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-BIS-BEL-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'premium-imported-snacks' AND p.sku = 'SNK-BIS-BEL-002' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.products (name, slug, sku, brand_id, category_id, subcategory_id, short_description, description, country_of_origin, country_code, pack_size, packaging_type, spice_level, preparation_instructions, storage_instructions, diet_type, import_info, mrp_inr, selling_price_inr, status, compliance_verified, is_shelf_stable_packaged, is_featured, is_bestseller, is_new_arrival, is_trending, is_rare_find, is_mystery_box)
SELECT 'Belgian Chocolate Pralines (Shelf-Stable)', 'belgian-chocolate-pralines-shelf-stable', 'SNK-CHO-BEL-003',
  (SELECT id FROM public.brands WHERE slug = 'ni-hao-selections' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'chocolates-cocoa-treats' LIMIT 1),
  (SELECT id FROM public.categories WHERE slug = 'filled-chocolates' LIMIT 1),
  'Commercially packaged shelf-stable Belgian Chocolate Pralines (Shelf-Stable) from Belgium.', 'Belgian Chocolate Pralines (Shelf-Stable) — commercially sealed and shelf-stable packaged snack from Belgium (Sealed Box). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.', 'Belgium', 'BEL',
  'Sealed Box', 'Sealed Box', NULL, NULL,
  'Store in a cool, dry place away from direct sunlight. Keep pack sealed.', 'not_applicable'::public.food_diet_type, 'Imported packaged food product (Belgium).',
  699, 629, 'active'::public.product_status,
  false, true, false,
  false, false, false, true, false
WHERE NOT EXISTS (SELECT 1 FROM public.products ex WHERE ex.sku = 'SNK-CHO-BEL-003' OR ex.slug = 'belgian-chocolate-pralines-shelf-stable');
INSERT INTO public.product_variants (product_id, sku, variant_name, pack_size, packaging_format, mrp_inr, selling_price_inr, is_default, status) SELECT p.id, p.sku, COALESCE(p.pack_size, 'Standard Pack'), p.pack_size, p.packaging_type, p.mrp_inr, p.selling_price_inr, true, 'active' FROM public.products p WHERE p.sku = 'SNK-CHO-BEL-003' ON CONFLICT (sku) DO NOTHING;
INSERT INTO public.inventory_levels (variant_id, current_stock, low_stock_threshold) SELECT pv.id, 0, 10 FROM public.product_variants pv WHERE pv.sku = 'SNK-CHO-BEL-003' ON CONFLICT (variant_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'european-snack-collection' AND p.sku = 'SNK-CHO-BEL-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'chocolate-lovers-collection' AND p.sku = 'SNK-CHO-BEL-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'premium-imported-snacks' AND p.sku = 'SNK-CHO-BEL-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
INSERT INTO public.collection_products (collection_id, product_id) SELECT c.id, p.id FROM public.collections c, public.products p WHERE c.slug = 'rare-international-finds' AND p.sku = 'SNK-CHO-BEL-003' ON CONFLICT (collection_id, product_id) DO NOTHING;
COMMIT;