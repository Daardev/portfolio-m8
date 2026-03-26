BEGIN;

INSERT INTO products (id, name, description, price, image, gallery)
VALUES
  (
    'b2f6e2ec-c9bc-4b8b-a700-4f7dcc85fd31',
    'Polera Braderhud negra',
    'Estilo urbano esencial con caida perfecta para tu dia a dia.',
    20990,
    'img/6.png',
    '["img/6.png","img/5.png","img/7.png","img/d2.png"]'::jsonb
  ),
  (
    '82f2afd4-26c3-48db-89ba-7353f74f6b0e',
    'Polera Braderhud azul',
    'Tono intenso y ajuste oversize para un look streetwear moderno.',
    15990,
    'img/7.png',
    '["img/7.png","img/6.png","img/5.png","img/d2.png"]'::jsonb
  ),
  (
    '4d953f90-15f3-46f3-b305-43195f4761ad',
    'Polera Braderhud blanca',
    'Prenda versatil para combinar con cualquier outfit urbano.',
    17990,
    'img/5.png',
    '["img/5.png","img/6.png","img/7.png","img/d2.png"]'::jsonb
  ),
  (
    '6da530b8-d5f8-4db0-a75f-c03ce33230cf',
    'Polera Braderhud cafe',
    'Color calido con detalle premium y costuras reforzadas.',
    17990,
    'img/d2.png',
    '["img/d2.png","img/6.png","img/7.png","img/5.png"]'::jsonb
  )
ON CONFLICT (id) DO UPDATE
SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  image = EXCLUDED.image,
  gallery = EXCLUDED.gallery,
  updated_at = NOW();

COMMIT;
