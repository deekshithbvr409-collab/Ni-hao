-- ============================================================================
-- MIGRATION 006: REGISTER PRODUCT IMAGES FOR ALL 113 INTERNATIONAL SNACKS
-- ============================================================================
BEGIN;

INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-RAM-KOR-001.png', '/product-images/SNK-RAM-KOR-001.png', 'Samyang Buldak Original Ramen', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-RAM-KOR-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-RAM-KOR-002.png', '/product-images/SNK-RAM-KOR-002.png', 'Samyang Buldak Carbonara', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-RAM-KOR-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-RAM-KOR-003.png', '/product-images/SNK-RAM-KOR-003.png', 'Samyang Buldak Cheese', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-RAM-KOR-003'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-RAM-KOR-004.png', '/product-images/SNK-RAM-KOR-004.png', 'Samyang Buldak 2X Spicy', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-RAM-KOR-004'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-RAM-KOR-005.png', '/product-images/SNK-RAM-KOR-005.png', 'Nongshim Shin Ramyun', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-RAM-KOR-005'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-RAM-KOR-006.png', '/product-images/SNK-RAM-KOR-006.png', 'Nongshim Shin Ramyun Black', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-RAM-KOR-006'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-RAM-KOR-007.png', '/product-images/SNK-RAM-KOR-007.png', 'Nongshim Chapagetti', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-RAM-KOR-007'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-RAM-KOR-008.png', '/product-images/SNK-RAM-KOR-008.png', 'Nongshim Neoguri', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-RAM-KOR-008'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-RAM-KOR-009.png', '/product-images/SNK-RAM-KOR-009.png', 'Ottogi Jin Ramen Spicy', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-RAM-KOR-009'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-RAM-KOR-010.png', '/product-images/SNK-RAM-KOR-010.png', 'Ottogi Jin Ramen Mild', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-RAM-KOR-010'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHP-KOR-001.png', '/product-images/SNK-CHP-KOR-001.png', 'Korean Honey Butter Chips', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHP-KOR-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHP-KOR-002.png', '/product-images/SNK-CHP-KOR-002.png', 'Orion Turtle Chips', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHP-KOR-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-BAK-KOR-001.png', '/product-images/SNK-BAK-KOR-001.png', 'Orion Choco Pie', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-BAK-KOR-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-BIS-KOR-001.png', '/product-images/SNK-BIS-KOR-001.png', 'Lotte Pepero Chocolate Sticks', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-BIS-KOR-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-TRD-KOR-001.png', '/product-images/SNK-TRD-KOR-001.png', 'Korean Roasted Seaweed Snacks', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-TRD-KOR-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-KOR-001.png', '/product-images/SNK-SAV-KOR-001.png', 'Korean Spicy Rice Crackers', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-KOR-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-NUT-KOR-001.png', '/product-images/SNK-NUT-KOR-001.png', 'Korean Almond Snacks', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-NUT-KOR-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHP-KOR-003.png', '/product-images/SNK-CHP-KOR-003.png', 'Korean Shrimp Crackers', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHP-KOR-003'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-BIS-JPN-001.png', '/product-images/SNK-BIS-JPN-001.png', 'Pocky Chocolate Sticks', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-BIS-JPN-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-BIS-JPN-002.png', '/product-images/SNK-BIS-JPN-002.png', 'Pocky Strawberry Sticks', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-BIS-JPN-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHO-JPN-001.png', '/product-images/SNK-CHO-JPN-001.png', 'Japanese Matcha KitKat', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHO-JPN-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHO-JPN-002.png', '/product-images/SNK-CHO-JPN-002.png', 'Japanese Chocolate KitKat', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHO-JPN-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CAN-JPN-001.png', '/product-images/SNK-CAN-JPN-001.png', 'Japanese Mochi (Shelf-Stable Packaged)', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CAN-JPN-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-TRD-JPN-001.png', '/product-images/SNK-TRD-JPN-001.png', 'Japanese Senbei Rice Crackers', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-TRD-JPN-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-JPN-001.png', '/product-images/SNK-SAV-JPN-001.png', 'Japanese Wasabi Peas', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-JPN-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-NOD-JPN-001.png', '/product-images/SNK-NOD-JPN-001.png', 'Japanese Udon Noodles (Dry Packaged)', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-NOD-JPN-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-NOD-JPN-002.png', '/product-images/SNK-NOD-JPN-002.png', 'Japanese Soba Noodles (Dry Packaged)', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-NOD-JPN-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-TRD-JPN-002.png', '/product-images/SNK-TRD-JPN-002.png', 'Japanese Rice Crackers', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-TRD-JPN-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-JPN-002.png', '/product-images/SNK-SAV-JPN-002.png', 'Japanese Seaweed Snacks', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-JPN-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-BIS-JPN-003.png', '/product-images/SNK-BIS-JPN-003.png', 'Japanese Pretz Biscuits', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-BIS-JPN-003'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-JPN-003.png', '/product-images/SNK-SAV-JPN-003.png', 'Japanese Curry Flavoured Crackers', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-JPN-003'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-BIS-JPN-004.png', '/product-images/SNK-BIS-JPN-004.png', 'Japanese Matcha Cookies', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-BIS-JPN-004'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CAN-JPN-002.png', '/product-images/SNK-CAN-JPN-002.png', 'Japanese Ramune Candy', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CAN-JPN-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CAN-JPN-003.png', '/product-images/SNK-CAN-JPN-003.png', 'Japanese Gummy Candies', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CAN-JPN-003'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHO-USA-001.png', '/product-images/SNK-CHO-USA-001.png', 'Reese''s Peanut Butter Cups', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHO-USA-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHO-USA-002.png', '/product-images/SNK-CHO-USA-002.png', 'Hershey''s Milk Chocolate', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHO-USA-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHO-USA-003.png', '/product-images/SNK-CHO-USA-003.png', 'Hershey''s Kisses', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHO-USA-003'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-POP-USA-001.png', '/product-images/SNK-POP-USA-001.png', 'Cheetos', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-POP-USA-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHP-USA-001.png', '/product-images/SNK-CHP-USA-001.png', 'Pringles', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHP-USA-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHP-USA-002.png', '/product-images/SNK-CHP-USA-002.png', 'Takis Fuego', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHP-USA-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-BAK-USA-001.png', '/product-images/SNK-BAK-USA-001.png', 'Pop-Tarts', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-BAK-USA-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-BIS-USA-001.png', '/product-images/SNK-BIS-USA-001.png', 'Oreo Cookies', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-BIS-USA-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CAN-USA-001.png', '/product-images/SNK-CAN-USA-001.png', 'Twizzlers', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CAN-USA-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CAN-USA-002.png', '/product-images/SNK-CAN-USA-002.png', 'Jolly Rancher Candies', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CAN-USA-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CAN-USA-003.png', '/product-images/SNK-CAN-USA-003.png', 'Skittles', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CAN-USA-003'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHO-USA-004.png', '/product-images/SNK-CHO-USA-004.png', 'M&M''s', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHO-USA-004'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-BIS-USA-002.png', '/product-images/SNK-BIS-USA-002.png', 'Ritz Crackers', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-BIS-USA-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-USA-001.png', '/product-images/SNK-SAV-USA-001.png', 'Goldfish Crackers', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-USA-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-HLT-USA-001.png', '/product-images/SNK-HLT-USA-001.png', 'Nature Valley Granola Bars', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-HLT-USA-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-USA-002.png', '/product-images/SNK-SAV-USA-002.png', 'American Pretzels', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-USA-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHO-USA-005.png', '/product-images/SNK-CHO-USA-005.png', 'Peanut Butter Cups', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHO-USA-005'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHO-GBR-001.png', '/product-images/SNK-CHO-GBR-001.png', 'Cadbury Dairy Milk', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHO-GBR-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHO-GBR-002.png', '/product-images/SNK-CHO-GBR-002.png', 'Cadbury Flake', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHO-GBR-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-BAK-GBR-001.png', '/product-images/SNK-BAK-GBR-001.png', 'Jaffa Cakes', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-BAK-GBR-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHP-GBR-001.png', '/product-images/SNK-CHP-GBR-001.png', 'Walkers Crisps', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHP-GBR-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-BIS-GBR-001.png', '/product-images/SNK-BIS-GBR-001.png', 'McVitie''s Digestive Biscuits', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-BIS-GBR-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-BIS-GBR-002.png', '/product-images/SNK-BIS-GBR-002.png', 'McVitie''s Hobnobs', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-BIS-GBR-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHO-GBR-003.png', '/product-images/SNK-CHO-GBR-003.png', 'Maltesers', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHO-GBR-003'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CAN-GBR-001.png', '/product-images/SNK-CAN-GBR-001.png', 'Wine Gums', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CAN-GBR-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-BIS-GBR-003.png', '/product-images/SNK-BIS-GBR-003.png', 'Fox''s Biscuits', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-BIS-GBR-003'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-BIS-GBR-004.png', '/product-images/SNK-BIS-GBR-004.png', 'Shortbread Biscuits', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-BIS-GBR-004'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CAN-GER-001.png', '/product-images/SNK-CAN-GER-001.png', 'Haribo Goldbears', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CAN-GER-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CAN-GER-002.png', '/product-images/SNK-CAN-GER-002.png', 'Haribo Happy Cola', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CAN-GER-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHO-GER-001.png', '/product-images/SNK-CHO-GER-001.png', 'Ritter Sport Chocolate', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHO-GER-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-BIS-GER-001.png', '/product-images/SNK-BIS-GER-001.png', 'Knoppers Wafer', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-BIS-GER-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHO-GER-002.png', '/product-images/SNK-CHO-GER-002.png', 'Kinder Chocolate', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHO-GER-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHO-GER-003.png', '/product-images/SNK-CHO-GER-003.png', 'Kinder Bueno', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHO-GER-003'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-GER-001.png', '/product-images/SNK-SAV-GER-001.png', 'German Pretzels (Shelf-Stable Packaged)', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-GER-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-BIS-GER-002.png', '/product-images/SNK-BIS-GER-002.png', 'Leibniz Butter Biscuits', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-BIS-GER-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-DRF-THA-001.png', '/product-images/SNK-DRF-THA-001.png', 'Thai Dried Mango', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-DRF-THA-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-DRF-THA-002.png', '/product-images/SNK-DRF-THA-002.png', 'Thai Coconut Chips', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-DRF-THA-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-THA-001.png', '/product-images/SNK-SAV-THA-001.png', 'Tao Kae Noi Seaweed Snacks', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-THA-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-THA-002.png', '/product-images/SNK-SAV-THA-002.png', 'Thai Rice Crackers', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-THA-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-RAM-THA-001.png', '/product-images/SNK-RAM-THA-001.png', 'Tom Yum Instant Noodles', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-RAM-THA-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-THA-003.png', '/product-images/SNK-SAV-THA-003.png', 'Thai Spicy Peanuts', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-THA-003'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHP-THA-001.png', '/product-images/SNK-CHP-THA-001.png', 'Thai Banana Chips', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHP-THA-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CAN-THA-001.png', '/product-images/SNK-CAN-THA-001.png', 'Thai Fruit Candies', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CAN-THA-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHP-MEX-001.png', '/product-images/SNK-CHP-MEX-001.png', 'Takis', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHP-MEX-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHP-MEX-002.png', '/product-images/SNK-CHP-MEX-002.png', 'Mexican Tortilla Chips', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHP-MEX-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHP-MEX-003.png', '/product-images/SNK-CHP-MEX-003.png', 'Chili Lime Corn Snacks', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHP-MEX-003'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-MEX-001.png', '/product-images/SNK-SAV-MEX-001.png', 'Mexican Spicy Peanuts', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-MEX-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHP-MEX-004.png', '/product-images/SNK-CHP-MEX-004.png', 'Packaged Salsa Chips', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHP-MEX-004'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHP-MEX-005.png', '/product-images/SNK-CHP-MEX-005.png', 'Churro Chips', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHP-MEX-005'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CAN-MEX-001.png', '/product-images/SNK-CAN-MEX-001.png', 'Mexican Tamarind Candies', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CAN-MEX-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CAN-MEX-002.png', '/product-images/SNK-CAN-MEX-002.png', 'Mexican Fruit Candies', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CAN-MEX-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-IND-001.png', '/product-images/SNK-SAV-IND-001.png', 'Haldiram''s Aloo Bhujia', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-IND-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-IND-002.png', '/product-images/SNK-SAV-IND-002.png', 'Haldiram''s Khatta Meetha', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-IND-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-IND-003.png', '/product-images/SNK-SAV-IND-003.png', 'Haldiram''s Moong Dal', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-IND-003'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-IND-004.png', '/product-images/SNK-SAV-IND-004.png', 'Haldiram''s Bhujia Sev', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-IND-004'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHP-IND-001.png', '/product-images/SNK-CHP-IND-001.png', 'Banana Chips', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHP-IND-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-TRD-IND-001.png', '/product-images/SNK-TRD-IND-001.png', 'Murukku', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-TRD-IND-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-TRD-IND-002.png', '/product-images/SNK-TRD-IND-002.png', 'Chakli', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-TRD-IND-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-IND-005.png', '/product-images/SNK-SAV-IND-005.png', 'Masala Peanuts', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-IND-005'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-HLT-IND-001.png', '/product-images/SNK-HLT-IND-001.png', 'Roasted Makhana', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-HLT-IND-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-TRD-IND-003.png', '/product-images/SNK-TRD-IND-003.png', 'Chikki', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-TRD-IND-003'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-IND-006.png', '/product-images/SNK-SAV-IND-006.png', 'Mixture', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-IND-006'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-TRD-IND-004.png', '/product-images/SNK-TRD-IND-004.png', 'Masala Papad', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-TRD-IND-004'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-IND-007.png', '/product-images/SNK-SAV-IND-007.png', 'Spicy Corn Mixture', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-IND-007'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-HLT-IND-002.png', '/product-images/SNK-HLT-IND-002.png', 'Roasted Chickpeas', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-HLT-IND-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-TRD-IND-005.png', '/product-images/SNK-TRD-IND-005.png', 'Indian Khakhra', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-TRD-IND-005'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-DRF-IND-001.png', '/product-images/SNK-DRF-IND-001.png', 'Packaged Coconut Chips', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-DRF-IND-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-TRD-TUR-001.png', '/product-images/SNK-TRD-TUR-001.png', 'Turkish Delight', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-TRD-TUR-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CAN-TUR-001.png', '/product-images/SNK-CAN-TUR-001.png', 'Turkish Pistachio Sweets (Shelf-Stable Packaged)', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CAN-TUR-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-SAV-TUR-001.png', '/product-images/SNK-SAV-TUR-001.png', 'Turkish Sesame Crackers', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-SAV-TUR-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-DRF-TUR-001.png', '/product-images/SNK-DRF-TUR-001.png', 'Turkish Dried Apricots', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-DRF-TUR-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-DRF-TUR-002.png', '/product-images/SNK-DRF-TUR-002.png', 'Turkish Dried Figs', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-DRF-TUR-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-TRD-TUR-002.png', '/product-images/SNK-TRD-TUR-002.png', 'Packaged Baklava (Shelf-Stable Packaged)', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-TRD-TUR-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-BIS-BEL-001.png', '/product-images/SNK-BIS-BEL-001.png', 'Lotus Biscoff Biscuits', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-BIS-BEL-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-ING-BEL-001.png', '/product-images/SNK-ING-BEL-001.png', 'Lotus Biscoff Spread', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-ING-BEL-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHO-BEL-001.png', '/product-images/SNK-CHO-BEL-001.png', 'Belgian Chocolate Bars', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHO-BEL-001'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHO-BEL-002.png', '/product-images/SNK-CHO-BEL-002.png', 'Belgian Chocolate Wafers', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHO-BEL-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-BIS-BEL-002.png', '/product-images/SNK-BIS-BEL-002.png', 'Belgian Butter Cookies', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-BIS-BEL-002'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);
INSERT INTO public.product_images (product_id, storage_path, public_url, alt_text, display_order, is_primary, mime_type)
SELECT p.id, 'seed/SNK-CHO-BEL-003.png', '/product-images/SNK-CHO-BEL-003.png', 'Belgian Chocolate Pralines (Shelf-Stable)', 1, true, 'image/png'
FROM public.products p
WHERE p.sku = 'SNK-CHO-BEL-003'
  AND NOT EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id);

COMMIT;
SELECT count(*) AS total_product_images FROM public.product_images;