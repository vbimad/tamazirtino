-- ============================================================================
-- Fix Images — Replace broken/wrong Unsplash images with verified Morocco photos
-- Run this in Supabase SQL Editor
-- ============================================================================

-- CITIES: Use well-known Morocco city photos
UPDATE cities SET image = 'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=800&q=80' WHERE slug = 'marrakech';
UPDATE cities SET image = 'https://images.unsplash.com/photo-1577147443647-81856d5150a3?w=800&q=80' WHERE slug = 'casablanca';
UPDATE cities SET image = 'https://images.unsplash.com/photo-1580746738099-78768e482039?w=800&q=80' WHERE slug = 'fez';
UPDATE cities SET image = 'https://images.unsplash.com/photo-1553244195-c98cb0680e49?w=800&q=80' WHERE slug = 'chefchaouen';
UPDATE cities SET image = 'https://images.unsplash.com/photo-1560703650-ef3e0f254ae0?w=800&q=80' WHERE slug = 'essaouira';
UPDATE cities SET image = 'https://images.unsplash.com/photo-1565689478170-6624015e2c39?w=800&q=80' WHERE slug = 'agadir';
UPDATE cities SET image = 'https://images.unsplash.com/photo-1569383746724-6f1b882b8f46?w=800&q=80' WHERE slug = 'tangier';
UPDATE cities SET image = 'https://images.unsplash.com/photo-1572204097183-e1ab140342ed?w=800&q=80' WHERE slug = 'rabat';

-- DESTINATIONS: Morocco-specific landscape photos
UPDATE destinations SET image = 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=800&q=80' WHERE slug = 'atlas-mountains';
UPDATE destinations SET image = 'https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=800&q=80' WHERE slug = 'sahara-desert';
UPDATE destinations SET image = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80' WHERE slug = 'mediterranean-coast';
UPDATE destinations SET image = 'https://images.unsplash.com/photo-1505881502353-a1986add3762?w=800&q=80' WHERE slug = 'atlantic-coast';
UPDATE destinations SET image = 'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=800&q=80' WHERE slug = 'imperial-cities';
UPDATE destinations SET image = 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80' WHERE slug = 'rif-mountains';

-- CATEGORIES: Relevant activity photos
UPDATE categories SET image = 'https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=800&q=80' WHERE slug = 'desert-adventures';
UPDATE categories SET image = 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800&q=80' WHERE slug = 'cultural-tours';
UPDATE categories SET image = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80' WHERE slug = 'beach-activities';
UPDATE categories SET image = 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80' WHERE slug = 'mountain-trekking';
UPDATE categories SET image = 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=800&q=80' WHERE slug = 'food-cooking';
UPDATE categories SET image = 'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=800&q=80' WHERE slug = 'city-walking-tours';

-- TOURS: Main image + gallery with varied Morocco photos
UPDATE tours SET
  image = 'https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=800&q=80',
  gallery = ARRAY[
    'https://images.unsplash.com/photo-1542401886-65d6c61db217?w=800&q=80',
    'https://images.unsplash.com/photo-1507142984-6a79d7d36c47?w=800&q=80',
    'https://images.unsplash.com/photo-1511185307162-264e1c5b1832?w=800&q=80'
  ]
WHERE slug = 'sahara-desert-camel-trek';

UPDATE tours SET
  image = 'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=800&q=80',
  gallery = ARRAY[
    'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800&q=80',
    'https://images.unsplash.com/photo-1553244195-c98cb0680e49?w=800&q=80',
    'https://images.unsplash.com/photo-1570710891163-6d3b5c47248b?w=800&q=80'
  ]
WHERE slug = 'marrakech-medina-walking-tour';

UPDATE tours SET
  image = 'https://images.unsplash.com/photo-1580746738099-78768e482039?w=800&q=80',
  gallery = ARRAY[
    'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800&q=80',
    'https://images.unsplash.com/photo-1570710891163-6d3b5c47248b?w=800&q=80',
    'https://images.unsplash.com/photo-1548017544-09eded476d09?w=800&q=80'
  ]
WHERE slug = 'fez-artisan-workshop-tour';

UPDATE tours SET
  image = 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=800&q=80',
  gallery = ARRAY[
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
    'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=800&q=80'
  ]
WHERE slug = 'atlas-mountains-day-hike';

UPDATE tours SET
  image = 'https://images.unsplash.com/photo-1505881502353-a1986add3762?w=800&q=80',
  gallery = ARRAY[
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    'https://images.unsplash.com/photo-1560703650-ef3e0f254ae0?w=800&q=80',
    'https://images.unsplash.com/photo-1565689478170-6624015e2c39?w=800&q=80'
  ]
WHERE slug = 'essaouira-beach-surf';

UPDATE tours SET
  image = 'https://images.unsplash.com/photo-1565689478170-6624015e2c39?w=800&q=80',
  gallery = ARRAY[
    'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=800&q=80',
    'https://images.unsplash.com/photo-1505881502353-a1986add3762?w=800&q=80',
    'https://images.unsplash.com/photo-1560703650-ef3e0f254ae0?w=800&q=80'
  ]
WHERE slug = 'agadir-quad-biking';

UPDATE tours SET
  image = 'https://images.unsplash.com/photo-1553244195-c98cb0680e49?w=800&q=80',
  gallery = ARRAY[
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
    'https://images.unsplash.com/photo-1548017544-09eded476d09?w=800&q=80',
    'https://images.unsplash.com/photo-1570710891163-6d3b5c47248b?w=800&q=80'
  ]
WHERE slug = 'chefchaouen-blue-city-tour';

UPDATE tours SET
  image = 'https://images.unsplash.com/photo-1577147443647-81856d5150a3?w=800&q=80',
  gallery = ARRAY[
    'https://images.unsplash.com/photo-1570710891163-6d3b5c47248b?w=800&q=80',
    'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800&q=80',
    'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=800&q=80'
  ]
WHERE slug = 'casablanca-hassan-ii-mosque-tour';

UPDATE tours SET
  image = 'https://images.unsplash.com/photo-1569383746724-6f1b882b8f46?w=800&q=80',
  gallery = ARRAY[
    'https://images.unsplash.com/photo-1548017544-09eded476d09?w=800&q=80',
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    'https://images.unsplash.com/photo-1505881502353-a1986add3762?w=800&q=80'
  ]
WHERE slug = 'tangier-caves-of-hercules';

UPDATE tours SET
  image = 'https://images.unsplash.com/photo-1572204097183-e1ab140342ed?w=800&q=80',
  gallery = ARRAY[
    'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800&q=80',
    'https://images.unsplash.com/photo-1570710891163-6d3b5c47248b?w=800&q=80',
    'https://images.unsplash.com/photo-1569383746724-6f1b882b8f46?w=800&q=80'
  ]
WHERE slug = 'rabat-royal-heritage-tour';

UPDATE tours SET
  image = 'https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?w=800&q=80',
  gallery = ARRAY[
    'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=800&q=80',
    'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=800&q=80',
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80'
  ]
WHERE slug = 'marrakech-hot-air-balloon';

UPDATE tours SET
  image = 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=800&q=80',
  gallery = ARRAY[
    'https://images.unsplash.com/photo-1580746738099-78768e482039?w=800&q=80',
    'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800&q=80',
    'https://images.unsplash.com/photo-1570710891163-6d3b5c47248b?w=800&q=80'
  ]
WHERE slug = 'fez-food-tasting-tour';

-- ATTRACTIONS: Specific landmark photos
UPDATE attractions SET image = 'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=800&q=80' WHERE slug = 'jemaa-el-fnaa';
UPDATE attractions SET image = 'https://images.unsplash.com/photo-1577147443647-81856d5150a3?w=800&q=80' WHERE slug = 'hassan-ii-mosque';
UPDATE attractions SET image = 'https://images.unsplash.com/photo-1570710891163-6d3b5c47248b?w=800&q=80' WHERE slug = 'majorelle-garden';
UPDATE attractions SET image = 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800&q=80' WHERE slug = 'bahia-palace';
UPDATE attractions SET image = 'https://images.unsplash.com/photo-1548017544-09eded476d09?w=800&q=80' WHERE slug = 'ait-benhaddou';
UPDATE attractions SET image = 'https://images.unsplash.com/photo-1580746738099-78768e482039?w=800&q=80' WHERE slug = 'volubilis-ruins';
UPDATE attractions SET image = 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80' WHERE slug = 'todgha-gorges';
UPDATE attractions SET image = 'https://images.unsplash.com/photo-1572204097183-e1ab140342ed?w=800&q=80' WHERE slug = 'kasbah-udayas';

-- BLOG POSTS: Relevant cover images
UPDATE blog_posts SET cover_image = 'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=800&q=80' WHERE slug = 'top-10-things-to-do-in-marrakech';
UPDATE blog_posts SET cover_image = 'https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=800&q=80' WHERE slug = 'complete-guide-sahara-desert';
UPDATE blog_posts SET cover_image = 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=800&q=80' WHERE slug = 'moroccan-food-guide';
UPDATE blog_posts SET cover_image = 'https://images.unsplash.com/photo-1553244195-c98cb0680e49?w=800&q=80' WHERE slug = 'chefchaouen-blue-pearl';
UPDATE blog_posts SET cover_image = 'https://images.unsplash.com/photo-1505881502353-a1986add3762?w=800&q=80' WHERE slug = 'best-surf-spots-morocco';
UPDATE blog_posts SET cover_image = 'https://images.unsplash.com/photo-1580746738099-78768e482039?w=800&q=80' WHERE slug = 'imperial-cities-morocco';

-- TESTIMONIALS: Verified portrait photos
UPDATE testimonials SET avatar = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80' WHERE name = 'Fatima Zahra El Amrani';
UPDATE testimonials SET avatar = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80' WHERE name = 'James & Sarah Thompson';
UPDATE testimonials SET avatar = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80' WHERE name = 'Youssef Benchekroun';
UPDATE testimonials SET avatar = 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80' WHERE name = 'Maria Garcia';
UPDATE testimonials SET avatar = 'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=200&q=80' WHERE name = 'Amina Kettani';
UPDATE testimonials SET avatar = 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80' WHERE name = 'David Chen';

-- GALLERY: Varied Morocco photos
UPDATE gallery_items SET image = 'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=800&q=80' WHERE title_en = 'Marrakech Medina';
UPDATE gallery_items SET image = 'https://images.unsplash.com/photo-1553244195-c98cb0680e49?w=800&q=80' WHERE title_en = 'Blue Streets of Chefchaouen';
UPDATE gallery_items SET image = 'https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=800&q=80' WHERE title_en = 'Sahara Desert Dunes';
UPDATE gallery_items SET image = 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=800&q=80' WHERE title_en = 'Atlas Mountains';
UPDATE gallery_items SET image = 'https://images.unsplash.com/photo-1577147443647-81856d5150a3?w=800&q=80' WHERE title_en = 'Hassan II Mosque';
UPDATE gallery_items SET image = 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=800&q=80' WHERE title_en = 'Moroccan Tagine';
UPDATE gallery_items SET image = 'https://images.unsplash.com/photo-1505881502353-a1986add3762?w=800&q=80' WHERE title_en = 'Essaouira Coast';
UPDATE gallery_items SET image = 'https://images.unsplash.com/photo-1570710891163-6d3b5c47248b?w=800&q=80' WHERE title_en = 'Moroccan Architecture';

-- PROMO POPUP
UPDATE promo_popup_settings SET image = 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=800&q=80' WHERE id IS NOT NULL;
