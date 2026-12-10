import { query } from '../config/db.js';

export const SAMPLE_PRODUCTS = [
  {
    name: 'Studio ANC Wireless Headphones',
    description:
      'Over-ear active noise-cancelling headphones engineered with 40mm custom planar drivers, memory-foam lambskin earpads, and 38 hours of continuous playback over USB-C fast charging.',
    price: 249.0,
    category: 'Audio & Tech',
    image_url:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    stock: 18,
  },
  {
    name: 'Tactile Mechanical Keyboard 75%',
    description:
      'CNC-machined anodized aluminum chassis with gasket-mounted hot-swappable tactile switches, PBT dye-sub keycaps, and tri-mode wireless connectivity.',
    price: 169.5,
    category: 'Audio & Tech',
    image_url:
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
    stock: 12,
  },
  {
    name: 'Precision Ergonomic Wireless Mouse',
    description:
      'Sculpted matte wireless mouse featuring an 8,000 DPI optical sensor on glass, magnetic silent scroll wheel, and multi-device Bluetooth pairing.',
    price: 89.0,
    category: 'Audio & Tech',
    image_url:
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80',
    stock: 25,
  },
  {
    name: 'Walnut & Felt Desk Mat',
    description:
      'Architectural merino wool felt desk pad paired with a vegetable-tanned walnut wrist rest strip. Protects surfaces while organizing your daily workspace.',
    price: 54.0,
    category: 'Workspace',
    image_url:
      'https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=900&q=80',
    stock: 30,
  },
  {
    name: 'Minimalist Task Desk Lamp',
    description:
      'Balanced architectural aluminum task lamp with CRI 97+ warm-to-daylight dimming, touch-capacitive base control, and zero-flicker optical diffuser.',
    price: 124.0,
    category: 'Workspace',
    image_url:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
    stock: 9,
  },
  {
    name: 'Solid Oak Monitor Riser',
    description:
      'Hand-finished solid European oak monitor shelf with hidden cable channel and brushed steel legs to elevate displays to an ergonomic eye level.',
    price: 110.0,
    category: 'Workspace',
    image_url:
      'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=900&q=80',
    stock: 14,
  },
  {
    name: 'Chrono Minimalist Steel Watch',
    description:
      '39mm brushed 316L stainless steel case with domed sapphire crystal, Japanese automatic movement, and quick-release Italian calfskin strap.',
    price: 215.0,
    category: 'Wearables',
    image_url:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    stock: 7,
  },
  {
    name: 'Polarized Acetate Sunglasses',
    description:
      'Handcrafted bio-acetate frames fitted with UV400 polarized CR-39 lenses and five-barrel German hinges for all-day comfort.',
    price: 135.0,
    category: 'Wearables',
    image_url:
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80',
    stock: 20,
  },
  {
    name: 'Everyday Waxed Canvas Backpack',
    description:
      'Weather-resistant 18L commuter pack with a suspended 16-inch laptop sleeve, YKK AquaGuard zippers, and breathable sculpted back panel.',
    price: 158.0,
    category: 'Wearables',
    image_url:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
    stock: 4,
  },
  {
    name: 'Artisan Stoneware Pour-Over Set',
    description:
      'Matte speckled ceramic dripper and matching carafe glazed by hand for thermal stability and clean single-origin coffee extraction.',
    price: 68.0,
    category: 'Home & Living',
    image_url:
      'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80',
    stock: 22,
  },
  {
    name: 'Double-Wall Insulated Tumbler',
    description:
      'Vacuum-insulated 18/8 stainless steel travel mug with ceramic-lined interior to preserve true coffee aroma without metallic aftertaste.',
    price: 36.0,
    category: 'Home & Living',
    image_url:
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80',
    stock: 40,
  },
  {
    name: 'Botanical Cedarwood Soy Candle',
    description:
      'Small-batch 9oz natural soy-coconut wax candle blended with Atlas cedarwood, bergamot peel, and smoked vetiver essential oils.',
    price: 32.0,
    category: 'Home & Living',
    image_url:
      'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=80',
    stock: 3,
  },
];

/**
 * Seeds sample products only if the products table is currently empty.
 */
export const seedProductsIfEmpty = async () => {
  const countRes = await query('SELECT COUNT(*)::int AS count FROM products');
  const existingCount = countRes.rows[0]?.count ?? 0;

  if (existingCount > 0) {
    return { seeded: false, count: existingCount };
  }

  const insertSql = `
    INSERT INTO products (name, description, price, category, image_url, stock)
    VALUES ($1, $2, $3, $4, $5, $6)
  `;

  for (const item of SAMPLE_PRODUCTS) {
    await query(insertSql, [
      item.name,
      item.description,
      item.price,
      item.category,
      item.image_url,
      item.stock,
    ]);
  }

  return { seeded: true, count: SAMPLE_PRODUCTS.length };
};
