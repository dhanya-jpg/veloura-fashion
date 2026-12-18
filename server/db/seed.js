import { fileURLToPath } from 'node:url';
import { execute, queryGet, runTransaction } from './database.js';
import { hashPassword } from '../utils/crypto.js';

const BRANDS = [
  {
    name: 'KRONOS ATELIER',
    slug: 'kronos-atelier',
    tagline: 'Architectural Tailoring & Obsidian Minimalism',
    description: 'Milan-inspired structured outerwear, sharp wool blazers, and tailored silhouettes crafted from fine merino and linen.',
    origin: 'Milan / Mumbai',
    hero_image: '/images/mens-editorial.jpg',
    is_luxe: 1,
    is_sustainable: 1
  },
  {
    name: 'AURELIA SOIE',
    slug: 'aurelia-soie',
    tagline: 'Fluid Couture & Liquid Silk Draping',
    description: 'Asymmetric evening silhouettes, satin trenches, wrap dresses, and effortless liquid-draped gowns.',
    origin: 'Paris / New Delhi',
    hero_image: '/images/womens-editorial.jpg',
    is_luxe: 1,
    is_sustainable: 0
  },
  {
    name: 'AEROSTRIDE LAB',
    slug: 'aerostride-lab',
    tagline: 'Engineered Footwear & Kinetic Soles',
    description: 'Sculpted low-top trainers, Chelsea boots, and loafers blending calfskin with featherlight cushioning.',
    origin: 'Tokyo / Bengaluru',
    hero_image: '/images/sneaker-vault.jpg',
    is_luxe: 0,
    is_sustainable: 1
  },
  {
    name: 'KAVERI LOOM',
    slug: 'kaveri-loom',
    tagline: 'Contemporary Heritage Handloom & Zari',
    description: 'Hand-spun khadi kurtas, Banarasi silk sarees, Nehru jackets, and organic dyes honoring master Indian weavers.',
    origin: 'Jaipur / Varanasi',
    hero_image: '/images/indie-loom.jpg',
    is_luxe: 0,
    is_sustainable: 1
  },
  {
    name: 'MAISON NOIR',
    slug: 'maison-noir',
    tagline: 'Brutalist Leather Goods & Hardware',
    description: 'Pebbled full-grain handbags, sculptural brass clasps, and collector-grade travel totes built to age gracefully.',
    origin: 'Florence',
    hero_image: '/images/luxe-bag.jpg',
    is_luxe: 1,
    is_sustainable: 0
  },
  {
    name: 'CHRONO VÉLO',
    slug: 'chrono-velo',
    tagline: 'Precision Horology & Titanium Skeletons',
    description: 'Automatic mechanical timepieces and sapphire exhibition dials crafted with crisp minimalist geometry.',
    origin: 'Geneva',
    hero_image: '/images/watch-luxe.jpg',
    is_luxe: 1,
    is_sustainable: 0
  },
  {
    name: 'BOTANICA RITU',
    slug: 'botanica-ritu',
    tagline: 'Clean Botanical Perfumery & Serums',
    description: 'Cold-pressed Himalayan botanicals, saffron-infused barrier serums, and small-batch amberwood Eau de Parfum.',
    origin: 'Grasse / Dehradun',
    hero_image: '/images/beauty-apothecary.jpg',
    is_luxe: 0,
    is_sustainable: 1
  },
  {
    name: 'KINETIC FORM',
    slug: 'kinetic-form',
    tagline: 'Seamless Technical Athleisure',
    description: 'Moisture-reactive compression knits, laser-perforated wind shells, and studio-to-street silhouettes.',
    origin: 'London / Hyderabad',
    hero_image: '/images/activewear-tech.jpg',
    is_luxe: 0,
    is_sustainable: 1
  },
  {
    name: 'PETIT SOL',
    slug: 'petit-sol',
    tagline: 'Organic Linen & Play-Ready Junior Craft',
    description: 'Breathable Belgian flax shirts, soft combed-cotton cable knits, and festive ethnic edits for kids.',
    origin: 'Copenhagen / Pune',
    hero_image: '/images/kids-studio.jpg',
    is_luxe: 0,
    is_sustainable: 1
  },
  {
    name: 'TERRA KILN',
    slug: 'terra-kiln',
    tagline: 'Sculptural Stoneware & Living Textiles',
    description: 'Hand-thrown stoneware vessels, heavyweight linen throws, and mineral-scented soy studio candles.',
    origin: 'Kyoto / Pondicherry',
    hero_image: '/images/home-ceramics.jpg',
    is_luxe: 0,
    is_sustainable: 1
  },
  {
    name: 'RAW SELVEDGE CO.',
    slug: 'raw-selvedge-co',
    tagline: '14oz Japanese Denim & Streetwear',
    description: 'Shuttle-loomed raw indigo denim jackets, relaxed wide-leg silhouettes, cargo joggers, and graphic tees.',
    origin: 'Okayama / Mumbai',
    hero_image: '/images/denim-jacket.jpg',
    is_luxe: 0,
    is_sustainable: 1
  },
  {
    name: 'OPTICA SOLAIRE',
    slug: 'optica-solaire',
    tagline: 'Hand-Beveled Acetate Eyewear',
    description: 'Architectural frames in Italian acetate with polarized mineral-glass lenses and champagne-gold temples.',
    origin: 'Milan',
    hero_image: '/images/sunglasses-noir.jpg',
    is_luxe: 1,
    is_sustainable: 0
  }
];

const PRODUCTS = [
  // ================= MEN (18 items: ₹2,999 – ₹9,499) =================
  {
    slug: 'kronos-obsidian-double-breasted-blazer',
    name: 'Obsidian Double-Breasted Merino Blazer',
    brandSlug: 'kronos-atelier',
    department: 'men',
    category: 'Blazers',
    occasion: 'Formal',
    fit: 'Tailored Fit',
    fabric: 'Merino & Cashmere',
    price: 8999,
    original_price: 12999,
    rating: 4.9,
    popularity: 98,
    description: 'Canvas-constructed Italian virgin wool double-breasted blazer with peak lapels, horn buttons, and sculpted shoulder line.',
    fabric_care: '100% Virgin Merino Wool. Cupro Bemberg lining. Dry clean only.',
    sizes: ['38', '40', '42', '44'],
    colors: [
      { name: 'Obsidian', hex: '#141418', tone: 'natural', imageIdx: 0 },
      { name: 'Slate Charcoal', hex: '#383A40', tone: 'cool', imageIdx: 1 },
      { name: 'Warm Camel', hex: '#B48E62', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/mens-editorial.jpg', '/images/hero-runway.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'kronos-charcoal-architectural-overcoat',
    name: 'Monolith Longline Wool Overcoat',
    brandSlug: 'kronos-atelier',
    department: 'men',
    category: 'Jackets',
    occasion: 'Formal',
    fit: 'Tailored Fit',
    fabric: 'Merino & Cashmere',
    price: 9499,
    original_price: 13999,
    rating: 4.8,
    popularity: 94,
    description: 'Full-length architectural overcoat cut from double-faced brushed wool-cashmere blend with concealed placket.',
    fabric_care: '85% Merino Wool, 15% Cashmere. Specialist dry clean.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Slate Charcoal', hex: '#2B2D33', tone: 'natural', imageIdx: 0 },
      { name: 'Midnight Noir', hex: '#0F1014', tone: 'obsidian', imageIdx: 1 }
    ],
    images: ['/images/hero-runway.jpg', '/images/mens-editorial.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'raw-selvedge-indigo-trucker-jacket',
    name: 'Okayama 14oz Raw Selvedge Jacket',
    brandSlug: 'raw-selvedge-co',
    department: 'men',
    category: 'Denim',
    occasion: 'Streetwear',
    fit: 'Regular Fit',
    fabric: 'Raw Denim',
    price: 5499,
    original_price: 7999,
    rating: 4.8,
    popularity: 96,
    description: 'Boxy cropped heritage trucker jacket woven on vintage shuttle looms with contrast copper stitching.',
    fabric_care: '100% Organic Cotton Denim. Cold soak wash inside out.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Deep Indigo', hex: '#1D2942', tone: 'natural', imageIdx: 0 },
      { name: 'Washed Ink', hex: '#2F3D58', tone: 'cool', imageIdx: 0 },
      { name: 'Obsidian Rinse', hex: '#141519', tone: 'obsidian', imageIdx: 1 }
    ],
    images: ['/images/denim-jacket.jpg', '/images/mens-editorial.jpg'],
    is_trending: 1, is_new: 0, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'raw-selvedge-wide-architectural-jeans',
    name: 'Wide-Cut Selvedge Carpenter Jeans',
    brandSlug: 'raw-selvedge-co',
    department: 'men',
    category: 'Denim',
    occasion: 'Streetwear',
    fit: 'Relaxed / Oversized',
    fabric: 'Raw Denim',
    price: 4299,
    original_price: 5999,
    rating: 4.7,
    popularity: 91,
    description: 'Relaxed full-drape raw selvedge denim trousers featuring reinforced double-stitch seams and brushed steel hardware.',
    fabric_care: '100% Organic Selvedge Cotton. Hang dry in shade.',
    sizes: ['30', '32', '34', '36'],
    colors: [
      { name: 'Raw Indigo', hex: '#1A233A', tone: 'natural', imageIdx: 0 },
      { name: 'Obsidian Rinse', hex: '#16171C', tone: 'obsidian', imageIdx: 1 },
      { name: 'Vintage Stone', hex: '#54647B', tone: 'cool', imageIdx: 0 }
    ],
    images: ['/images/denim-jacket.jpg', '/images/mens-editorial.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'kronos-fine-merino-mockneck',
    name: 'Fine-Gauge Merino Knit Turtleneck',
    brandSlug: 'kronos-atelier',
    department: 'men',
    category: 'Knitwear',
    occasion: 'Party & Evening',
    fit: 'Slim Fit',
    fabric: 'Merino & Cashmere',
    price: 3499,
    original_price: 4999,
    rating: 4.8,
    popularity: 88,
    description: 'Breathable 18-gauge extra-fine merino layering knit engineered to sit smoothly under tailored blazers.',
    fabric_care: '100% ZQ Certified Merino Wool. Hand wash cold flat dry.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Obsidian', hex: '#141418', tone: 'natural', imageIdx: 0 },
      { name: 'Oatmeal', hex: '#D8CFC2', tone: 'ivory', imageIdx: 0 },
      { name: 'Slate Sage', hex: '#5F6E61', tone: 'sage', imageIdx: 0 }
    ],
    images: ['/images/mens-editorial.jpg'],
    is_trending: 0, is_new: 0, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'kinetic-mens-stealth-zip-hoodie',
    name: 'Stealth Perforated Tech Shell Jacket',
    brandSlug: 'kinetic-form',
    department: 'men',
    category: 'Jackets',
    occasion: 'Athleisure',
    fit: 'Regular Fit',
    fabric: 'Recycled Tech',
    price: 4699,
    original_price: 6999,
    rating: 4.7,
    popularity: 92,
    description: 'Water-repellent four-way stretch outer shell with laser-cut underarm ventilation and matte sealed zips.',
    fabric_care: '82% Recycled Polyamide, 18% Elastane. Machine wash cold.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Sage Slate', hex: '#6F7D71', tone: 'natural', imageIdx: 0 },
      { name: 'Obsidian', hex: '#1A1C1F', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/activewear-tech.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'kronos-midnight-tailored-trousers',
    name: 'Pleated Obsidian Virgin Wool Trousers',
    brandSlug: 'kronos-atelier',
    department: 'men',
    category: 'Trousers',
    occasion: 'Formal',
    fit: 'Tailored Fit',
    fabric: 'Merino & Cashmere',
    price: 4499,
    original_price: 6499,
    rating: 4.8,
    popularity: 86,
    description: 'Double-pleated tailored wool trousers with side adjusters and crisp full-length drape.',
    fabric_care: '100% Italian Virgin Wool. Dry clean only.',
    sizes: ['30', '32', '34', '36'],
    colors: [
      { name: 'Obsidian', hex: '#15161A', tone: 'natural', imageIdx: 0 },
      { name: 'Charcoal Slate', hex: '#3B3D44', tone: 'cool', imageIdx: 1 }
    ],
    images: ['/images/hero-runway.jpg', '/images/mens-editorial.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'kronos-supima-mercerized-polo',
    name: 'Mercerized Supima Knit Polo Shirt',
    brandSlug: 'kronos-atelier',
    department: 'men',
    category: 'T-Shirts',
    occasion: 'Casual',
    fit: 'Slim Fit',
    fabric: 'Pure Cotton',
    price: 2999,
    original_price: 3999,
    rating: 4.7,
    popularity: 93,
    description: 'Ultra-lustrous long-staple Supima cotton open-collar knit polo with ribbed cuffs for smart-casual styling.',
    fabric_care: '100% Supima Cotton. Cold gentle machine wash.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Obsidian', hex: '#16161B', tone: 'natural', imageIdx: 0 },
      { name: 'Warm Cream', hex: '#EAE3D5', tone: 'ivory', imageIdx: 0 },
      { name: 'Terracotta', hex: '#B56B54', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/mens-editorial.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'raw-selvedge-heavyweight-oversized-tee',
    name: '300gsm Boxy Heavyweight Atelier Tee',
    brandSlug: 'raw-selvedge-co',
    department: 'men',
    category: 'T-Shirts',
    occasion: 'Streetwear',
    fit: 'Relaxed / Oversized',
    fabric: 'Pure Cotton',
    price: 2999,
    original_price: 4299,
    rating: 4.8,
    popularity: 95,
    description: 'Drop-shoulder heavyweight combed cotton jersey tee with high-density mock rib collar.',
    fabric_care: '100% Heavyweight Organic Cotton. Wash cold inside out.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Chalk White', hex: '#F0EDE6', tone: 'natural', imageIdx: 0 },
      { name: 'Washed Charcoal', hex: '#282930', tone: 'obsidian', imageIdx: 0 },
      { name: 'Sage Earth', hex: '#637165', tone: 'sage', imageIdx: 0 }
    ],
    images: ['/images/denim-jacket.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'kaveri-mens-mandarin-linen-kurta',
    name: 'Handspun Khadi Mandarin Collar Kurta',
    brandSlug: 'kaveri-loom',
    department: 'men',
    category: 'Kurtas',
    occasion: 'Ethnic & Festive',
    fit: 'Regular Fit',
    fabric: 'Linen & Khadi',
    price: 3499,
    original_price: 4999,
    rating: 4.9,
    popularity: 94,
    description: 'Breathable hand-loomed khadi linen straight kurta with concealed wooden buttons and side welt pockets.',
    fabric_care: '100% Handspun Khadi Linen. Gentle cold wash.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Ivory Ecru', hex: '#ECE5D5', tone: 'natural', imageIdx: 0 },
      { name: 'Terracotta', hex: '#B56B54', tone: 'warm', imageIdx: 0 },
      { name: 'Indigo Slate', hex: '#28364E', tone: 'cool', imageIdx: 0 }
    ],
    images: ['/images/indie-loom.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'kaveri-mens-textured-nehru-jacket',
    name: 'Textured Silk-Linen Sleeveless Nehru Jacket',
    brandSlug: 'kaveri-loom',
    department: 'men',
    category: 'Jackets',
    occasion: 'Ethnic & Festive',
    fit: 'Tailored Fit',
    fabric: 'Linen & Khadi',
    price: 4999,
    original_price: 7499,
    rating: 4.9,
    popularity: 91,
    description: 'Festive bandhgala waistcoat cut in slubbed silk-linen weave with antique brushed brass buttons.',
    fabric_care: '60% Linen, 40% Tussar Silk. Dry clean recommended.',
    sizes: ['38', '40', '42', '44'],
    colors: [
      { name: 'Terracotta Gold', hex: '#B56B54', tone: 'natural', imageIdx: 0 },
      { name: 'Obsidian Silk', hex: '#1B1C20', tone: 'obsidian', imageIdx: 1 }
    ],
    images: ['/images/indie-loom.jpg', '/images/mens-editorial.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'kronos-resort-belgian-linen-shirt',
    name: 'Resort Camp-Collar Belgian Linen Shirt',
    brandSlug: 'kronos-atelier',
    department: 'men',
    category: 'Shirts',
    occasion: 'Resort & Linen',
    fit: 'Relaxed / Oversized',
    fabric: 'Linen & Khadi',
    price: 3699,
    original_price: 4999,
    rating: 4.7,
    popularity: 87,
    description: 'Airy stonewashed European flax shirt featuring mother-of-pearl buttons and relaxed Cuban collar.',
    fabric_care: '100% Belgian Flax Linen. Cold delicate wash.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Sandstone', hex: '#CBB89D', tone: 'natural', imageIdx: 0 },
      { name: 'Obsidian Linen', hex: '#1D1E22', tone: 'obsidian', imageIdx: 1 }
    ],
    images: ['/images/hero-runway.jpg', '/images/mens-editorial.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'raw-selvedge-tapered-cargo-joggers',
    name: 'Utility Twill Tapered Cargo Trousers',
    brandSlug: 'raw-selvedge-co',
    department: 'men',
    category: 'Trousers',
    occasion: 'Streetwear',
    fit: 'Relaxed / Oversized',
    fabric: 'Pure Cotton',
    price: 3799,
    original_price: 5499,
    rating: 4.6,
    popularity: 84,
    description: 'Articulated knee twill cargos with bellows side pockets, elasticated cuffs, and matte drawcords.',
    fabric_care: '98% Cotton Twill, 2% Elastane. Machine wash cold.',
    sizes: ['30', '32', '34', '36'],
    colors: [
      { name: 'Sage Olive', hex: '#5D6B5E', tone: 'natural', imageIdx: 0 },
      { name: 'Obsidian', hex: '#18181C', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/activewear-tech.jpg', '/images/denim-jacket.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'kinetic-mens-french-terry-hoodie',
    name: '440gsm Organic French Terry Hoodie',
    brandSlug: 'kinetic-form',
    department: 'men',
    category: 'Hoodies',
    occasion: 'Casual',
    fit: 'Relaxed / Oversized',
    fabric: 'Pure Cotton',
    price: 3899,
    original_price: 5499,
    rating: 4.8,
    popularity: 92,
    description: 'Double-lined architectural hood pullover in heavyweight loopback organic cotton jersey.',
    fabric_care: '100% GOTS Organic Loopback Cotton. Cold wash.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Charcoal Ash', hex: '#383B40', tone: 'natural', imageIdx: 0 },
      { name: 'Sage Mist', hex: '#718073', tone: 'sage', imageIdx: 0 }
    ],
    images: ['/images/activewear-tech.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },

  // ================= WOMEN (18 items: ₹2,999 – ₹9,999) =================
  {
    slug: 'aurelia-champagne-asymmetric-silk-gown',
    name: 'Solstice Asymmetric Champagne Silk Gown',
    brandSlug: 'aurelia-soie',
    department: 'women',
    category: 'Dresses',
    occasion: 'Party & Evening',
    fit: 'Flared / Draped',
    fabric: 'Mulberry Silk',
    price: 8999,
    original_price: 12999,
    rating: 4.9,
    popularity: 99,
    description: 'Bias-cut 22-momme mulberry silk satin evening dress with sculptural knotted one-shoulder drape.',
    fabric_care: '100% Grade-6A Mulberry Silk. Specialist dry clean.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Champagne Gold', hex: '#D5B88E', tone: 'natural', imageIdx: 0 },
      { name: 'Pearl Ivory', hex: '#EFECE6', tone: 'ivory', imageIdx: 0 },
      { name: 'Espresso Satin', hex: '#4A362B', tone: 'warm', imageIdx: 1 }
    ],
    images: ['/images/womens-editorial.jpg', '/images/hero-runway.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 0
  },
  {
    slug: 'aurelia-liquid-satin-trench-coat',
    name: 'Liquid Silk Belted Runway Trench',
    brandSlug: 'aurelia-soie',
    department: 'women',
    category: 'Jackets',
    occasion: 'Formal',
    fit: 'Tailored Fit',
    fabric: 'Mulberry Silk',
    price: 9499,
    original_price: 13999,
    rating: 4.9,
    popularity: 95,
    description: 'Floor-sweeping fluid silk-twill trench featuring storm flaps, self-tie belt, and mother-of-pearl buttons.',
    fabric_care: '70% Mulberry Silk, 30% Tencel Lyocell. Dry clean only.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Champagne Sand', hex: '#CBB89D', tone: 'natural', imageIdx: 0 },
      { name: 'Warm Gold', hex: '#C8A96A', tone: 'warm', imageIdx: 1 }
    ],
    images: ['/images/hero-runway.jpg', '/images/womens-editorial.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'kaveri-terracotta-khadi-blazer-set',
    name: 'Terracotta Handspun Khadi Blazer',
    brandSlug: 'kaveri-loom',
    department: 'women',
    category: 'Blazers',
    occasion: 'Formal',
    fit: 'Tailored Fit',
    fabric: 'Linen & Khadi',
    price: 5999,
    original_price: 8999,
    rating: 4.8,
    popularity: 94,
    description: 'Tailored single-breasted blazer in naturally dyed terracotta handspun khadi linen for sarees or trousers.',
    fabric_care: '100% Handwoven Organic Khadi Linen. Gentle dry clean.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Terracotta Clay', hex: '#B56B54', tone: 'natural', imageIdx: 0 },
      { name: 'Natural Ecru', hex: '#E6DEC8', tone: 'ivory', imageIdx: 0 }
    ],
    images: ['/images/indie-loom.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'aurelia-pleated-champagne-slip-dress',
    name: 'Bias-Cut Evening Satin Slip Dress',
    brandSlug: 'aurelia-soie',
    department: 'women',
    category: 'Dresses',
    occasion: 'Party & Evening',
    fit: 'Flared / Draped',
    fabric: 'Mulberry Silk',
    price: 5499,
    original_price: 8499,
    rating: 4.8,
    popularity: 90,
    description: 'Minimalist draped cowl-back midi slip cut on the true bias for luminous movement.',
    fabric_care: '100% EcoVero Silk Satin. Steam lightly; dry clean.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Warm Gold', hex: '#C8A96A', tone: 'natural', imageIdx: 0 },
      { name: 'Noir', hex: '#141418', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/womens-editorial.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'raw-selvedge-womens-indigo-chore-coat',
    name: 'Studded Collar Raw Denim Overshirt',
    brandSlug: 'raw-selvedge-co',
    department: 'women',
    category: 'Denim',
    occasion: 'Casual',
    fit: 'Relaxed / Oversized',
    fabric: 'Raw Denim',
    price: 4499,
    original_price: 6499,
    rating: 4.7,
    popularity: 85,
    description: 'Architectural boxy denim overshirt with micro-rivet collar detailing and deep utility welt pockets.',
    fabric_care: '100% Organic Cotton Denim. Cold hand wash.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Midnight Indigo', hex: '#1C263B', tone: 'natural', imageIdx: 0 },
      { name: 'Chalk Charcoal', hex: '#2B2C32', tone: 'obsidian', imageIdx: 1 },
      { name: 'Sandstone Wash', hex: '#7A7267', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/denim-jacket.jpg', '/images/mens-editorial.jpg'],
    is_trending: 0, is_new: 0, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'kinetic-sculpt-sage-studio-set',
    name: 'Sculpt Seamless Compression Co-Ord',
    brandSlug: 'kinetic-form',
    department: 'women',
    category: 'Activewear',
    occasion: 'Athleisure',
    fit: 'Slim Fit',
    fabric: 'Recycled Tech',
    price: 3999,
    original_price: 5999,
    rating: 4.8,
    popularity: 92,
    description: 'High-waisted contoured seamless leggings and cropped zip track shell in breathable recycled nylon.',
    fabric_care: '78% Recycled Nylon, 22% Lycra. Cold wash, air dry.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Sage & Charcoal', hex: '#637165', tone: 'natural', imageIdx: 0 },
      { name: 'Obsidian', hex: '#18181C', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/activewear-tech.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'aurelia-sculpted-silk-blouse',
    name: 'Draped Champagne Silk Atelier Shirt',
    brandSlug: 'aurelia-soie',
    department: 'women',
    category: 'Shirts',
    occasion: 'Formal',
    fit: 'Regular Fit',
    fabric: 'Mulberry Silk',
    price: 4299,
    original_price: 6299,
    rating: 4.8,
    popularity: 88,
    description: 'Relaxed silk satin button-down featuring French seams, elongated cuffs, and hidden placket.',
    fabric_care: '100% Mulberry Silk. Hand wash cold or dry clean.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Champagne', hex: '#D8C3A4', tone: 'natural', imageIdx: 0 },
      { name: 'Warm Gold', hex: '#C8A96A', tone: 'warm', imageIdx: 1 },
      { name: 'Midnight Silk', hex: '#191920', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/hero-runway.jpg', '/images/womens-editorial.jpg'],
    is_trending: 1, is_new: 0, is_flash_sale: 1, is_sustainable: 0
  },
  {
    slug: 'kaveri-womens-anarkali-kurta-palazzo',
    name: 'Chanderi Silk Anarkali & Palazzo Set',
    brandSlug: 'kaveri-loom',
    department: 'women',
    category: 'Kurtas',
    occasion: 'Ethnic & Festive',
    fit: 'Flared / Draped',
    fabric: 'Linen & Khadi',
    price: 6499,
    original_price: 9499,
    rating: 4.9,
    popularity: 96,
    description: 'Two-piece Chanderi silk-cotton flared Anarkali kurta with delicate gotta border and wide-leg palazzos.',
    fabric_care: '70% Chanderi Silk, 30% Cotton. Dry clean only.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Ivory Zari', hex: '#ECE5D5', tone: 'natural', imageIdx: 0 },
      { name: 'Terracotta Clay', hex: '#B56B54', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/indie-loom.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'aurelia-belted-linen-midi-wrap-dress',
    name: 'Belted European Flax Wrap Midi Dress',
    brandSlug: 'aurelia-soie',
    department: 'women',
    category: 'Dresses',
    occasion: 'Resort & Linen',
    fit: 'Flared / Draped',
    fabric: 'Linen & Khadi',
    price: 4499,
    original_price: 6499,
    rating: 4.8,
    popularity: 89,
    description: 'Effortless summer-to-evening wrap silhouette with puff sleeves, deep side pockets, and waist sash.',
    fabric_care: '100% European Flax Linen. Gentle cold wash.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Sandstone Champagne', hex: '#D4B98E', tone: 'natural', imageIdx: 0 },
      { name: 'Warm Terracotta', hex: '#B56B54', tone: 'warm', imageIdx: 1 }
    ],
    images: ['/images/womens-editorial.jpg', '/images/indie-loom.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'aurelia-wide-leg-crepe-trousers',
    name: 'High-Waist Pleated Wide-Leg Trousers',
    brandSlug: 'aurelia-soie',
    department: 'women',
    category: 'Trousers',
    occasion: 'Formal',
    fit: 'Relaxed / Oversized',
    fabric: 'Pure Cotton',
    price: 3699,
    original_price: 5299,
    rating: 4.7,
    popularity: 86,
    description: 'Elongating floor-skimming tailored crepe trousers with crisp front creases and concealed hook closure.',
    fabric_care: '100% Tencel Crepe. Cold wash or dry clean.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Champagne Sand', hex: '#D4C2A8', tone: 'natural', imageIdx: 0 },
      { name: 'Obsidian', hex: '#18181D', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/hero-runway.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'kinetic-womens-ribbed-knit-top',
    name: 'Sculpted Square-Neck Ribbed Top',
    brandSlug: 'kinetic-form',
    department: 'women',
    category: 'T-Shirts',
    occasion: 'Casual',
    fit: 'Slim Fit',
    fabric: 'Pure Cotton',
    price: 2999,
    original_price: 3999,
    rating: 4.8,
    popularity: 90,
    description: 'Soft modal-cotton ribbed knit tee with architectural square neckline for effortless everyday layering.',
    fabric_care: '60% Organic Cotton, 40% Modal. Cold wash.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Sage Mist', hex: '#637165', tone: 'natural', imageIdx: 0 },
      { name: 'Obsidian Noir', hex: '#18181C', tone: 'obsidian', imageIdx: 0 },
      { name: 'Alabaster', hex: '#EFEBE2', tone: 'ivory', imageIdx: 0 }
    ],
    images: ['/images/activewear-tech.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },

  // ================= LUXE (7 items: ₹6,999 – ₹9,999) =================
  {
    slug: 'maison-noir-sculpted-calfskin-tophandle',
    name: 'Atelier Pebbled Calfskin Top-Handle Bag',
    brandSlug: 'maison-noir',
    department: 'luxe',
    category: 'Handbags',
    occasion: 'Party & Evening',
    fit: 'Regular Fit',
    fabric: 'Full-Grain Leather',
    price: 9499,
    original_price: 13999,
    rating: 5.0,
    popularity: 98,
    description: 'Hand-assembled full-grain calfskin structured handbag crowned with a faceted solid brass clasp.',
    fabric_care: '100% Full-Grain Calfskin, Suede lining. Store in dust bag.',
    sizes: ['One Size'],
    colors: [
      { name: 'Noir / Brass', hex: '#121215', tone: 'natural', imageIdx: 0 },
      { name: 'Warm Cognac', hex: '#7A4B2C', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/luxe-bag.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 0
  },
  {
    slug: 'chrono-velo-obsidian-skeleton-automatic',
    name: 'Tourbillon Reserve Skeleton Titanium Watch',
    brandSlug: 'chrono-velo',
    department: 'luxe',
    category: 'Watches',
    occasion: 'Party & Evening',
    fit: 'Regular Fit',
    fabric: 'Botanical & Stone',
    price: 9999,
    original_price: 14999,
    rating: 4.9,
    popularity: 97,
    description: 'Brushed matte black titanium 41mm timepiece housing a champagne gold openworked automatic dial.',
    fabric_care: '100m Water Resistant. Anti-reflective sapphire crystal.',
    sizes: ['41mm'],
    colors: [
      { name: 'Titanium / Gold', hex: '#1E1F24', tone: 'natural', imageIdx: 0 },
      { name: 'Brushed Steel', hex: '#7D828A', tone: 'cool', imageIdx: 0 },
      { name: 'Bronze Reserve', hex: '#8A633C', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/watch-luxe.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 0
  },
  {
    slug: 'optica-solaire-champagne-aviator',
    name: 'Noir & Champagne Titanium Aviators',
    brandSlug: 'optica-solaire',
    department: 'luxe',
    category: 'Eyewear',
    occasion: 'Resort & Linen',
    fit: 'Regular Fit',
    fabric: 'Botanical & Stone',
    price: 6999,
    original_price: 9999,
    rating: 4.9,
    popularity: 91,
    description: 'Hand-polished black Italian acetate double-bridge frames with champagne-gold plated titanium arms.',
    fabric_care: '100% UV400 Polarized Mineral Glass. Microfiber pouch included.',
    sizes: ['54mm'],
    colors: [
      { name: 'Obsidian / Gold', hex: '#1A1A1D', tone: 'natural', imageIdx: 0 },
      { name: 'Havana Tortoise', hex: '#6E472B', tone: 'warm', imageIdx: 0 },
      { name: 'Slate Smoke', hex: '#4F555E', tone: 'cool', imageIdx: 0 }
    ],
    images: ['/images/sunglasses-noir.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 0
  },
  {
    slug: 'maison-noir-mini-architectural-clutch',
    name: 'Noir Monolith Evening Saddle Bag',
    brandSlug: 'maison-noir',
    department: 'luxe',
    category: 'Handbags',
    occasion: 'Party & Evening',
    fit: 'Regular Fit',
    fabric: 'Full-Grain Leather',
    price: 7499,
    original_price: 10999,
    rating: 4.8,
    popularity: 88,
    description: 'Compact trapezoidal leather crossbody featuring detachable bridle strap and magnetic gold stone lock.',
    fabric_care: '100% Vegetable-Tanned Calfskin. Wipe with dry cloth.',
    sizes: ['One Size'],
    colors: [
      { name: 'Noir', hex: '#121215', tone: 'natural', imageIdx: 0 },
      { name: 'Saddle Cognac', hex: '#7C4B2B', tone: 'warm', imageIdx: 0 },
      { name: 'Warm Ivory', hex: '#DCD4C6', tone: 'ivory', imageIdx: 0 }
    ],
    images: ['/images/luxe-bag.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 1, is_sustainable: 0
  },
  {
    slug: 'aurelia-imperial-silk-opera-coat',
    name: 'Imperial Champagne Silk Opera Trench',
    brandSlug: 'aurelia-soie',
    department: 'luxe',
    category: 'Jackets',
    occasion: 'Party & Evening',
    fit: 'Flared / Draped',
    fabric: 'Mulberry Silk',
    price: 9799,
    original_price: 13999,
    rating: 5.0,
    popularity: 95,
    description: 'Limited-edition runway couture coat crafted from heavy double-faced satin silk with hand-rolled seams.',
    fabric_care: '100% Italian Silk Twill. Couture dry clean.',
    sizes: ['S', 'M', 'L'],
    colors: [
      { name: 'Champagne', hex: '#D6C2A3', tone: 'natural', imageIdx: 0 },
      { name: 'Pearl Blush', hex: '#E8D6CE', tone: 'ivory', imageIdx: 1 },
      { name: 'Obsidian Silk', hex: '#16161C', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/hero-runway.jpg', '/images/womens-editorial.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 0
  },
  {
    slug: 'kronos-cashmere-atelier-overcoat',
    name: 'Atelier Cashmere Reserve Coat',
    brandSlug: 'kronos-atelier',
    department: 'luxe',
    category: 'Blazers',
    occasion: 'Formal',
    fit: 'Tailored Fit',
    fabric: 'Merino & Cashmere',
    price: 9999,
    original_price: 14999,
    rating: 4.9,
    popularity: 93,
    description: 'Unstructured hand-stitched pure cashmere coat offering cloud-like drape and timeless Milanese silhouette.',
    fabric_care: '100% Pure Cashmere. Specialist clean.',
    sizes: ['38', '40', '42', '44'],
    colors: [
      { name: 'Charcoal', hex: '#28292E', tone: 'natural', imageIdx: 0 },
      { name: 'Camel Hair', hex: '#B48E62', tone: 'warm', imageIdx: 1 },
      { name: 'Midnight Noir', hex: '#111216', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/mens-editorial.jpg', '/images/hero-runway.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },

  // ================= INDIE HANDLOOM (7 items: ₹2,999 – ₹8,999) =================
  {
    slug: 'kaveri-banarasi-zari-ivory-drape',
    name: 'Varanasi Tissue Silk & Zari Drape Saree',
    brandSlug: 'kaveri-loom',
    department: 'indie',
    category: 'Sarees',
    occasion: 'Ethnic & Festive',
    fit: 'Flared / Draped',
    fabric: 'Mulberry Silk',
    price: 8499,
    original_price: 12499,
    rating: 4.9,
    popularity: 97,
    description: 'Loomed over 140 hours in Varanasi using unbleached tussar silk and antique silver-gold zari motifs.',
    fabric_care: '100% Handloom Tussar Silk & Zari. Dry clean; fold in muslin.',
    sizes: ['Free Size'],
    colors: [
      { name: 'Ivory Gold', hex: '#ECE5D5', tone: 'natural', imageIdx: 0 },
      { name: 'Terracotta', hex: '#B56B54', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/indie-loom.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'kaveri-handspun-khadi-bandhgala',
    name: 'Heritage Khadi & Zari Trim Jacket',
    brandSlug: 'kaveri-loom',
    department: 'indie',
    category: 'Ethnic',
    occasion: 'Ethnic & Festive',
    fit: 'Tailored Fit',
    fabric: 'Linen & Khadi',
    price: 5499,
    original_price: 7999,
    rating: 4.8,
    popularity: 91,
    description: 'Tailored fusion jacket woven in artisanal handspun khadi cotton with subtle botanical vegetable dye finish.',
    fabric_care: '100% Handspun Organic Cotton. Cold gentle wash.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Terracotta', hex: '#B56B54', tone: 'natural', imageIdx: 0 },
      { name: 'Sandstone', hex: '#CBB79B', tone: 'ivory', imageIdx: 0 }
    ],
    images: ['/images/indie-loom.jpg'],
    is_trending: 1, is_new: 0, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'kaveri-organic-linen-kurta-tunic',
    name: 'Jaipur Natural-Dyed Mulmul Tunic',
    brandSlug: 'kaveri-loom',
    department: 'indie',
    category: 'Kurtas',
    occasion: 'Ethnic & Festive',
    fit: 'Regular Fit',
    fabric: 'Linen & Khadi',
    price: 3199,
    original_price: 4699,
    rating: 4.7,
    popularity: 89,
    description: 'Featherweight handloom mulmul tunic accented with tone-on-tone kantha running stitch and shell buttons.',
    fabric_care: '100% Handloom Cotton Mulmul. Mild herbal wash.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Ivory', hex: '#F3EFE6', tone: 'natural', imageIdx: 0 },
      { name: 'Terracotta', hex: '#B56B54', tone: 'warm', imageIdx: 0 },
      { name: 'Champagne Gold', hex: '#D4B98E', tone: 'ivory', imageIdx: 1 }
    ],
    images: ['/images/indie-loom.jpg', '/images/womens-editorial.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'terra-artisan-handwoven-stole',
    name: 'Handwoven Eri Peace Silk Stole',
    brandSlug: 'kaveri-loom',
    department: 'indie',
    category: 'Accessories',
    occasion: 'Ethnic & Festive',
    fit: 'Flared / Draped',
    fabric: 'Mulberry Silk',
    price: 2999,
    original_price: 4299,
    rating: 4.8,
    popularity: 83,
    description: 'Cruelty-free Assam Eri peace silk wrap finished with hand-knotted tassels for all-season draping.',
    fabric_care: '100% Peace Silk. Dry clean or cold silk wash.',
    sizes: ['Free Size'],
    colors: [
      { name: 'Oatmeal', hex: '#DFD5C5', tone: 'natural', imageIdx: 0 },
      { name: 'Terracotta Clay', hex: '#B56B54', tone: 'warm', imageIdx: 1 },
      { name: 'Ash Graphite', hex: '#3D3D42', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/home-ceramics.jpg', '/images/indie-loom.jpg'],
    is_trending: 0, is_new: 0, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'kaveri-heritage-linen-wrap',
    name: 'Woven Khadi & Gold Zari Shawl',
    brandSlug: 'kaveri-loom',
    department: 'indie',
    category: 'Ethnic',
    occasion: 'Ethnic & Festive',
    fit: 'Flared / Draped',
    fabric: 'Linen & Khadi',
    price: 3999,
    original_price: 5999,
    rating: 4.9,
    popularity: 88,
    description: 'Generously proportioned artisanal wrap balancing natural khadi texture with luminous gold borders.',
    fabric_care: '80% Khadi Cotton, 20% Silk Zari. Dry clean recommended.',
    sizes: ['Free Size'],
    colors: [
      { name: 'Ivory / Gold', hex: '#EAE1CF', tone: 'natural', imageIdx: 0 },
      { name: 'Terracotta Zari', hex: '#B56B54', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/indie-loom.jpg'],
    is_trending: 1, is_new: 0, is_flash_sale: 1, is_sustainable: 1
  },

  // ================= FOOTWEAR (7 items: ₹2,999 – ₹8,499) =================
  {
    slug: 'aerostride-vanguard-ivory-bronze-sneaker',
    name: 'Vanguard Apex Calfskin Sneaker',
    brandSlug: 'aerostride-lab',
    department: 'footwear',
    category: 'Sneakers',
    occasion: 'Streetwear',
    fit: 'Regular Fit',
    fabric: 'Full-Grain Leather',
    price: 6999,
    original_price: 9999,
    rating: 4.9,
    popularity: 98,
    description: 'Sculpted architectural runner crafted from ivory Italian calfskin, obsidian suede, and anodized bronze heel clip.',
    fabric_care: 'Nappa Calfskin upper, dual-density EVA midsole. Wipe clean.',
    sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
    colors: [
      { name: 'Ivory / Bronze', hex: '#EAE4D8', tone: 'natural', imageIdx: 0 },
      { name: 'Obsidian', hex: '#1B1C20', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/sneaker-vault.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'aerostride-monolith-runner-low',
    name: 'Monolith Kinetic Court Low-Top',
    brandSlug: 'aerostride-lab',
    department: 'footwear',
    category: 'Sneakers',
    occasion: 'Casual',
    fit: 'Regular Fit',
    fabric: 'Full-Grain Leather',
    price: 5499,
    original_price: 7999,
    rating: 4.8,
    popularity: 93,
    description: 'Minimalist court sneaker featuring laser-perforated toe box, memory-foam collar, and traction outsole.',
    fabric_care: 'Recycled leather & Bio-EVA sole. Spot clean with soft brush.',
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
    colors: [
      { name: 'Chalk / Obsidian', hex: '#E3DED3', tone: 'natural', imageIdx: 0 },
      { name: 'Stealth Noir', hex: '#1B1C20', tone: 'obsidian', imageIdx: 0 },
      { name: 'Warm Sand', hex: '#C6B094', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/sneaker-vault.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'aerostride-stealth-carbon-trainer',
    name: 'Stealth Carbon-Plate Studio Trainer',
    brandSlug: 'aerostride-lab',
    department: 'footwear',
    category: 'Sneakers',
    occasion: 'Athleisure',
    fit: 'Slim Fit',
    fabric: 'Recycled Tech',
    price: 5999,
    original_price: 8999,
    rating: 4.7,
    popularity: 89,
    description: 'Lightweight knitted mesh trainer built for high-intensity studio workouts and sleek all-black street rotation.',
    fabric_care: 'Engineered 3D Knit. Air dry away from direct heat.',
    sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10'],
    colors: [
      { name: 'Obsidian', hex: '#16171B', tone: 'natural', imageIdx: 0 },
      { name: 'Chalk Ivory', hex: '#E6E0D5', tone: 'ivory', imageIdx: 1 },
      { name: 'Sage Mist', hex: '#637165', tone: 'sage', imageIdx: 0 }
    ],
    images: ['/images/activewear-tech.jpg', '/images/sneaker-vault.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'aerostride-bronze-edition-high',
    name: 'Apex Bronze-Trim Collector Runner',
    brandSlug: 'aerostride-lab',
    department: 'footwear',
    category: 'Sneakers',
    occasion: 'Streetwear',
    fit: 'Regular Fit',
    fabric: 'Full-Grain Leather',
    price: 7999,
    original_price: 11999,
    rating: 4.9,
    popularity: 95,
    description: 'Limited-edition sculpted trainer combining full-grain cream leather and anodized champagne-bronze chassis.',
    fabric_care: 'Italian Calfskin & Sculpted TPU. Wipe with damp cloth.',
    sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10'],
    colors: [
      { name: 'Cream / Bronze', hex: '#DFD8C8', tone: 'natural', imageIdx: 0 },
      { name: 'Obsidian Carbon', hex: '#1A1B20', tone: 'obsidian', imageIdx: 0 },
      { name: 'Warm Sand', hex: '#B99873', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/sneaker-vault.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'aerostride-junior-cloud-sneaker',
    name: 'Cloud-Step Organic Canvas Kids Sneaker',
    brandSlug: 'petit-sol',
    department: 'footwear',
    category: 'Sneakers',
    occasion: 'Casual',
    fit: 'Regular Fit',
    fabric: 'Pure Cotton',
    price: 2999,
    original_price: 4299,
    rating: 4.8,
    popularity: 85,
    description: 'Flexible barefoot-inspired gum-sole kids sneaker with extra-soft padded heel and quick-lace comfort.',
    fabric_care: 'Organic Cotton & Natural Rubber. Wipe clean.',
    sizes: ['UK 1', 'UK 2', 'UK 3', 'UK 4', 'UK 5'],
    colors: [
      { name: 'Warm Cream', hex: '#EFEBE2', tone: 'natural', imageIdx: 0 },
      { name: 'Sandstone', hex: '#B99873', tone: 'warm', imageIdx: 1 },
      { name: 'Slate Navy', hex: '#28364E', tone: 'cool', imageIdx: 1 }
    ],
    images: ['/images/kids-studio.jpg', '/images/sneaker-vault.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },

  // ================= KIDS (5 items: ₹2,199 – ₹3,999) =================
  {
    slug: 'petit-sol-sandstone-linen-overshirt',
    name: 'Belgian Flax Linen Junior Overshirt',
    brandSlug: 'petit-sol',
    department: 'kids',
    category: 'Shirts',
    occasion: 'Casual',
    fit: 'Regular Fit',
    fabric: 'Linen & Khadi',
    price: 2999,
    original_price: 3999,
    rating: 4.9,
    popularity: 90,
    description: 'Pre-washed ultra-soft linen overshirt tailored for breathable comfort across sunny afternoons and dinners.',
    fabric_care: '100% Organic European Flax Linen. Machine wash gentle.',
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-12Y'],
    colors: [
      { name: 'Sandstone', hex: '#B99873', tone: 'natural', imageIdx: 0 },
      { name: 'Oatmeal', hex: '#E6DDD0', tone: 'ivory', imageIdx: 0 }
    ],
    images: ['/images/kids-studio.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'petit-sol-ivory-cable-knit-sweater',
    name: 'Combed Cotton Heritage Cable Knit',
    brandSlug: 'petit-sol',
    department: 'kids',
    category: 'Knitwear',
    occasion: 'Casual',
    fit: 'Regular Fit',
    fabric: 'Pure Cotton',
    price: 2499,
    original_price: 3499,
    rating: 4.8,
    popularity: 88,
    description: 'Plush non-itch organic combed cotton jumper with classic braided cable motif and ribbed cuffs.',
    fabric_care: '100% GOTS Organic Cotton. Machine wash cold.',
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-12Y'],
    colors: [
      { name: 'Cream Ivory', hex: '#EAE3D5', tone: 'natural', imageIdx: 0 },
      { name: 'Warm Camel', hex: '#B99873', tone: 'warm', imageIdx: 0 },
      { name: 'Sage Mist', hex: '#6F7D71', tone: 'sage', imageIdx: 0 }
    ],
    images: ['/images/kids-studio.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'petit-sol-relaxed-linen-trousers',
    name: 'Elasticated Waist Linen Chinos',
    brandSlug: 'petit-sol',
    department: 'kids',
    category: 'Trousers',
    occasion: 'Casual',
    fit: 'Relaxed / Oversized',
    fabric: 'Linen & Khadi',
    price: 2199,
    original_price: 2999,
    rating: 4.7,
    popularity: 82,
    description: 'Play-tested wide-cut linen trousers with hidden adjustable waist tabs and deep side pockets.',
    fabric_care: '100% Flax Linen. Tumble dry low.',
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-12Y'],
    colors: [
      { name: 'Warm Khaki', hex: '#B39370', tone: 'natural', imageIdx: 0 },
      { name: 'Oatmeal', hex: '#E3DACB', tone: 'ivory', imageIdx: 0 },
      { name: 'Deep Slate', hex: '#343A46', tone: 'cool', imageIdx: 0 }
    ],
    images: ['/images/kids-studio.jpg'],
    is_trending: 0, is_new: 0, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'petit-sol-weekend-capsule-set',
    name: 'Organic Linen & Knit 2-Piece Capsule',
    brandSlug: 'petit-sol',
    department: 'kids',
    category: 'Shirts',
    occasion: 'Party & Evening',
    fit: 'Regular Fit',
    fabric: 'Linen & Khadi',
    price: 3699,
    original_price: 5499,
    rating: 4.9,
    popularity: 92,
    description: 'Coordinated sandstone Belgian linen shirt layered over cream organic cotton knit sweater.',
    fabric_care: '100% Organic Flax & Cotton. Machine wash 30°C.',
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-12Y'],
    colors: [
      { name: 'Sandstone / Cream', hex: '#C2A37E', tone: 'natural', imageIdx: 0 },
      { name: 'Sage / Cream', hex: '#6F7D71', tone: 'sage', imageIdx: 0 },
      { name: 'Slate / Ivory', hex: '#434C5C', tone: 'cool', imageIdx: 0 }
    ],
    images: ['/images/kids-studio.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'petit-sol-festive-khadi-kurta-set',
    name: 'Junior Handloom Festive Kurta & Pyjama',
    brandSlug: 'petit-sol',
    department: 'kids',
    category: 'Kurtas',
    occasion: 'Ethnic & Festive',
    fit: 'Regular Fit',
    fabric: 'Linen & Khadi',
    price: 3199,
    original_price: 4499,
    rating: 4.9,
    popularity: 90,
    description: 'Ultra-soft organic khadi cotton festive kurta paired with relaxed elasticated churidar trousers.',
    fabric_care: '100% Handloom Organic Cotton. Gentle cold wash.',
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-12Y'],
    colors: [
      { name: 'Ivory Sandstone', hex: '#E3DACB', tone: 'natural', imageIdx: 0 },
      { name: 'Terracotta Gold', hex: '#B56B54', tone: 'warm', imageIdx: 1 }
    ],
    images: ['/images/kids-studio.jpg', '/images/indie-loom.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },

  // ================= BEAUTY & APOTHECARY (4 items: ₹2,299 – ₹5,999) =================
  {
    slug: 'botanica-amber-oud-eau-de-parfum',
    name: 'Santal & Smoked Amber Eau de Parfum (100ml)',
    brandSlug: 'botanica-ritu',
    department: 'beauty',
    category: 'Fragrance',
    occasion: 'Party & Evening',
    fit: 'Regular Fit',
    fabric: 'Botanical & Stone',
    price: 4999,
    original_price: 6499,
    rating: 4.9,
    popularity: 95,
    description: 'Sensual fine fragrance opening with Mysore sandalwood, roasted cardamom, and lingering amber resin.',
    fabric_care: '22% Pure Parfum Oil. Vegan & Cruelty-Free. Store away from light.',
    sizes: ['50ml', '100ml'],
    colors: [
      { name: 'Amber Reserve', hex: '#9D5D26', tone: 'natural', imageIdx: 0 },
      { name: 'Smoked Noir Edition', hex: '#2B2420', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/beauty-apothecary.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'botanica-saffron-peptide-barrier-serum',
    name: 'Kashmiri Saffron & Ceramide Glow Serum',
    brandSlug: 'botanica-ritu',
    department: 'beauty',
    category: 'Skincare',
    occasion: 'Casual',
    fit: 'Regular Fit',
    fabric: 'Botanical & Stone',
    price: 2999,
    original_price: 3999,
    rating: 4.8,
    popularity: 90,
    description: 'Concentrated botanical elixir pairing bioactive saffron extract, 5% niacinamide, and ceramides.',
    fabric_care: 'Dermatologically tested. Fragrance-free ceramic dropper bottle.',
    sizes: ['30ml', '50ml'],
    colors: [
      { name: 'Alabaster Ceramic', hex: '#EDE8DC', tone: 'natural', imageIdx: 0 },
      { name: 'Saffron Gold', hex: '#C8913A', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/beauty-apothecary.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'botanica-vetiver-body-oil',
    name: 'Wild Vetiver & Rosehip Botanical Body Oil',
    brandSlug: 'botanica-ritu',
    department: 'beauty',
    category: 'Skincare',
    occasion: 'Resort & Linen',
    fit: 'Regular Fit',
    fabric: 'Botanical & Stone',
    price: 2499,
    original_price: 3499,
    rating: 4.7,
    popularity: 84,
    description: 'Fast-absorbing cold-pressed dry oil leaving skin luminous with earthy vetiver and neroli notes.',
    fabric_care: '100% Cold-Pressed Botanical Oils. Glass bottle recyclable.',
    sizes: ['100ml'],
    colors: [
      { name: 'Golden Amber', hex: '#B97832', tone: 'natural', imageIdx: 0 },
      { name: 'Botanical Sage', hex: '#6F7D71', tone: 'sage', imageIdx: 0 }
    ],
    images: ['/images/beauty-apothecary.jpg'],
    is_trending: 0, is_new: 0, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'botanica-amber-discovery-coffret',
    name: 'Atelier Botanical Scent & Serum Duo',
    brandSlug: 'botanica-ritu',
    department: 'beauty',
    category: 'Fragrance',
    occasion: 'Party & Evening',
    fit: 'Regular Fit',
    fabric: 'Botanical & Stone',
    price: 5999,
    original_price: 7999,
    rating: 4.9,
    popularity: 92,
    description: 'Gift-ready pairing of our signature Santal Amber Eau de Parfum and Saffron Ceramide Glow Elixir.',
    fabric_care: 'Vegan, paraben-free botanical formulations.',
    sizes: ['Duo Set'],
    colors: [
      { name: 'Amber / Ceramic', hex: '#A9672B', tone: 'natural', imageIdx: 0 },
      { name: 'Noir Reserve', hex: '#262426', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/beauty-apothecary.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },

  // ================= ACCESSORIES (5 items: ₹4,999 – ₹9,499) =================
  {
    slug: 'chrono-velo-midnight-chronograph',
    name: 'Nocturne Matte Titanium Automatic Watch',
    brandSlug: 'chrono-velo',
    department: 'accessories',
    category: 'Watches',
    occasion: 'Formal',
    fit: 'Regular Fit',
    fabric: 'Botanical & Stone',
    price: 9499,
    original_price: 13499,
    rating: 4.9,
    popularity: 96,
    description: 'Architectural 40mm timepiece with luminous champagne indices, integrated links, and 72-hour reserve.',
    fabric_care: '5ATM Water Resistance. 5-year international atelier warranty.',
    sizes: ['40mm'],
    colors: [
      { name: 'Obsidian / Gold', hex: '#1E1F24', tone: 'natural', imageIdx: 0 },
      { name: 'Gunmetal Slate', hex: '#545A66', tone: 'cool', imageIdx: 0 },
      { name: 'Champagne Bronze', hex: '#A88450', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/watch-luxe.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 0
  },
  {
    slug: 'maison-noir-structured-daily-tote',
    name: 'Sculpted Pebble Leather Atelier Tote',
    brandSlug: 'maison-noir',
    department: 'accessories',
    category: 'Handbags',
    occasion: 'Formal',
    fit: 'Regular Fit',
    fabric: 'Full-Grain Leather',
    price: 7999,
    original_price: 11499,
    rating: 4.9,
    popularity: 95,
    description: 'Structured daily carryall in drum-dyed calfskin with signature brushed gold sculptural lock.',
    fabric_care: '100% Full-Grain Leather. Condition quarterly.',
    sizes: ['Medium', 'Large'],
    colors: [
      { name: 'Obsidian', hex: '#141418', tone: 'natural', imageIdx: 0 },
      { name: 'Burnished Cognac', hex: '#865232', tone: 'warm', imageIdx: 0 },
      { name: 'Alabaster Stone', hex: '#DCD5C8', tone: 'ivory', imageIdx: 0 }
    ],
    images: ['/images/luxe-bag.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 1, is_sustainable: 0
  },
  {
    slug: 'maison-noir-bridle-crossbody',
    name: 'Sculpted Brass Lock Mini Crossbody',
    brandSlug: 'maison-noir',
    department: 'accessories',
    category: 'Handbags',
    occasion: 'Casual',
    fit: 'Regular Fit',
    fabric: 'Full-Grain Leather',
    price: 6499,
    original_price: 8999,
    rating: 4.8,
    popularity: 89,
    description: 'Everyday structured crossbody bag in matte pebbled leather with distinctive faceted brass closure.',
    fabric_care: '100% Pebbled Calfskin. Store upright stuffed with tissue.',
    sizes: ['One Size'],
    colors: [
      { name: 'Noir', hex: '#141418', tone: 'natural', imageIdx: 0 },
      { name: 'Cognac Tan', hex: '#7A4B2C', tone: 'warm', imageIdx: 0 },
      { name: 'Stone Ivory', hex: '#DCD5C8', tone: 'ivory', imageIdx: 0 }
    ],
    images: ['/images/luxe-bag.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 1, is_sustainable: 0
  },
  {
    slug: 'optica-solaire-sculpted-sunglasses',
    name: 'Mazzucchelli Acetate Navigator Frames',
    brandSlug: 'optica-solaire',
    department: 'accessories',
    category: 'Eyewear',
    occasion: 'Resort & Linen',
    fit: 'Regular Fit',
    fabric: 'Botanical & Stone',
    price: 5499,
    original_price: 7999,
    rating: 4.8,
    popularity: 90,
    description: 'Bold architectural navigator silhouette with subtle gradient smoke lenses and gold bridge inlay.',
    fabric_care: 'Plant-based Italian acetate. Hard leather case included.',
    sizes: ['52mm', '54mm'],
    colors: [
      { name: 'Black / Champagne', hex: '#1C1C1F', tone: 'natural', imageIdx: 0 },
      { name: 'Amber Tortoise', hex: '#8C5832', tone: 'warm', imageIdx: 0 },
      { name: 'Cool Graphite', hex: '#4B525E', tone: 'cool', imageIdx: 0 }
    ],
    images: ['/images/sunglasses-noir.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'optica-solaire-obsidian-square',
    name: 'Architectural Obsidian Polarized Frames',
    brandSlug: 'optica-solaire',
    department: 'accessories',
    category: 'Eyewear',
    occasion: 'Streetwear',
    fit: 'Regular Fit',
    fabric: 'Botanical & Stone',
    price: 4999,
    original_price: 6999,
    rating: 4.7,
    popularity: 85,
    description: 'Bold geometric acetate sunglasses featuring gold core-wire temples and anti-glare mineral lenses.',
    fabric_care: 'Italian Acetate. Clean with supplied optical cloth.',
    sizes: ['53mm'],
    colors: [
      { name: 'Obsidian', hex: '#141418', tone: 'natural', imageIdx: 0 },
      { name: 'Cognac Amber', hex: '#8A542E', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/sunglasses-noir.jpg'],
    is_trending: 0, is_new: 0, is_flash_sale: 1, is_sustainable: 1
  },

  // ================= ACTIVEWEAR (3 items: ₹3,199 – ₹4,299) =================
  {
    slug: 'kinetic-sage-compression-leggings',
    name: 'AeroWeave Contoured Studio Leggings',
    brandSlug: 'kinetic-form',
    department: 'activewear',
    category: 'Activewear',
    occasion: 'Athleisure',
    fit: 'Slim Fit',
    fabric: 'Recycled Tech',
    price: 3199,
    original_price: 4499,
    rating: 4.8,
    popularity: 92,
    description: 'Zero-seam sculpted high-rise studio leggings with micro-rib compression zones and sweat-wicking finish.',
    fabric_care: 'Recycled Polyamide Knit. Machine wash cold, do not soften.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Charcoal / Sage', hex: '#3B423D', tone: 'natural', imageIdx: 0 },
      { name: 'Obsidian Noir', hex: '#18181C', tone: 'obsidian', imageIdx: 0 },
      { name: 'Stone Slate', hex: '#636A73', tone: 'cool', imageIdx: 0 }
    ],
    images: ['/images/activewear-tech.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'kinetic-sage-wind-track-jacket',
    name: 'Kinetic Track Shell Zip Jacket',
    brandSlug: 'kinetic-form',
    department: 'activewear',
    category: 'Activewear',
    occasion: 'Athleisure',
    fit: 'Regular Fit',
    fabric: 'Recycled Tech',
    price: 4199,
    original_price: 5999,
    rating: 4.7,
    popularity: 87,
    description: 'Featherweight breathable outer layer with articulated elbows and laser-cut ventilation.',
    fabric_care: 'Recycled Ripstop Stretch. Cold gentle wash.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Sage Mist', hex: '#7D8B7E', tone: 'natural', imageIdx: 0 },
      { name: 'Matte Obsidian', hex: '#1A1B20', tone: 'obsidian', imageIdx: 0 },
      { name: 'Warm Sand', hex: '#B9AA96', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/activewear-tech.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },

  // ================= HOME & LIVING (3 items: ₹2,999 – ₹4,299) =================
  {
    slug: 'terra-kiln-wabi-stoneware-vase',
    name: 'Hand-Thrown Two-Tone Stoneware Amphora',
    brandSlug: 'terra-kiln',
    department: 'home-living',
    category: 'Decor',
    occasion: 'Casual',
    fit: 'Regular Fit',
    fabric: 'Botanical & Stone',
    price: 3499,
    original_price: 4999,
    rating: 4.9,
    popularity: 91,
    description: 'Wheel-thrown raw volcanic clay vase glazed in matte alabaster and espresso slip for minimalist interiors.',
    fabric_care: '100% High-Fired Stoneware. Watertight interior glaze.',
    sizes: ['28cm Tall'],
    colors: [
      { name: 'Alabaster / Clay', hex: '#D8D0C3', tone: 'natural', imageIdx: 0 },
      { name: 'Smoked Charcoal', hex: '#2D2C30', tone: 'obsidian', imageIdx: 0 },
      { name: 'Terracotta Kiln', hex: '#A5634A', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/home-ceramics.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'terra-kiln-belgian-linen-throw',
    name: 'Heavyweight Belgian Oatmeal Linen Throw',
    brandSlug: 'terra-kiln',
    department: 'home-living',
    category: 'Textiles',
    occasion: 'Resort & Linen',
    fit: 'Regular Fit',
    fabric: 'Linen & Khadi',
    price: 4299,
    original_price: 5999,
    rating: 4.8,
    popularity: 89,
    description: 'Stonewashed 420gsm pure flax throw blanket finished with artisan eyelash fringe for tactile warmth.',
    fabric_care: '100% Belgian Flax Linen. Machine wash cool; soften naturally.',
    sizes: ['150 x 210 cm'],
    colors: [
      { name: 'Natural Oatmeal', hex: '#D7CEC0', tone: 'natural', imageIdx: 0 },
      { name: 'Warm Terracotta', hex: '#B56B54', tone: 'warm', imageIdx: 0 },
      { name: 'Charcoal Flax', hex: '#3A3A40', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/home-ceramics.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'terra-kiln-ceramic-diffuser-set',
    name: 'Travertine Studio Fragrance & Ceramic Vessel',
    brandSlug: 'terra-kiln',
    department: 'home-living',
    category: 'Decor',
    occasion: 'Casual',
    fit: 'Regular Fit',
    fabric: 'Botanical & Stone',
    price: 2999,
    original_price: 3999,
    rating: 4.7,
    popularity: 84,
    description: 'Paired cedarwood botanical scent oil and hand-finished ceramic holder evoking sunlit architectural ateliers.',
    fabric_care: 'Refillable ceramic vessel & soy botanical blend.',
    sizes: ['Set of 2'],
    colors: [
      { name: 'Sandstone', hex: '#CFC5B4', tone: 'natural', imageIdx: 0 },
      { name: 'Smoked Amber', hex: '#8A5226', tone: 'warm', imageIdx: 1 }
    ],
    images: ['/images/beauty-apothecary.jpg', '/images/home-ceramics.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },

  // ================= EXTRA MYNTRA / AJIO VARIETY EXPANSION (15 items: ₹2,499 – ₹8,499) =================
  {
    slug: 'kronos-oxford-tailored-cotton-shirt',
    name: 'Brushed Giza Cotton Oxford Dress Shirt',
    brandSlug: 'kronos-atelier',
    department: 'men',
    category: 'Shirts',
    occasion: 'Formal',
    fit: 'Tailored Fit',
    fabric: 'Pure Cotton',
    price: 3299,
    original_price: 4499,
    rating: 4.8,
    popularity: 92,
    description: 'Crisp button-down Egyptian Giza cotton shirt with mother-of-pearl buttons and French seam finishing.',
    fabric_care: '100% Egyptian Giza Cotton. Warm iron, gentle wash.',
    sizes: ['38', '40', '42', '44'],
    colors: [
      { name: 'Chalk White', hex: '#F2EFE8', tone: 'natural', imageIdx: 0 },
      { name: 'Slate Blue', hex: '#4B5B73', tone: 'cool', imageIdx: 0 },
      { name: 'Obsidian', hex: '#18181C', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/mens-editorial.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'kronos-stretch-tailored-chinos',
    name: 'Italian Stretch Twill Tapered Chinos',
    brandSlug: 'kronos-atelier',
    department: 'men',
    category: 'Trousers',
    occasion: 'Casual',
    fit: 'Slim Fit',
    fabric: 'Pure Cotton',
    price: 3499,
    original_price: 4999,
    rating: 4.7,
    popularity: 89,
    description: 'Clean-front stretch cotton twill chinos with hidden coin pocket and reinforced taped waist.',
    fabric_care: '97% Organic Cotton, 3% Elastane. Cold wash.',
    sizes: ['30', '32', '34', '36'],
    colors: [
      { name: 'Camel Khaki', hex: '#B99A73', tone: 'natural', imageIdx: 0 },
      { name: 'Charcoal', hex: '#34363D', tone: 'obsidian', imageIdx: 1 }
    ],
    images: ['/images/hero-runway.jpg', '/images/mens-editorial.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'raw-selvedge-matte-bomber-jacket',
    name: 'Obsidian Twill Cropped Flight Bomber',
    brandSlug: 'raw-selvedge-co',
    department: 'men',
    category: 'Jackets',
    occasion: 'Streetwear',
    fit: 'Relaxed / Oversized',
    fabric: 'Pure Cotton',
    price: 5999,
    original_price: 8499,
    rating: 4.9,
    popularity: 95,
    description: 'Boxy streetwear flight jacket featuring brushed two-way metal zip, sleeve utility pocket, and quilted lining.',
    fabric_care: '100% Heavy Cotton Gabardine. Dry clean recommended.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Obsidian', hex: '#141418', tone: 'natural', imageIdx: 0 },
      { name: 'Indigo Wash', hex: '#26344E', tone: 'cool', imageIdx: 1 }
    ],
    images: ['/images/mens-editorial.jpg', '/images/denim-jacket.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 0
  },
  {
    slug: 'kaveri-womens-festive-silk-lehenga-set',
    name: 'Banarasi Woven Festive Skirt & Blouse Co-Ord',
    brandSlug: 'kaveri-loom',
    department: 'women',
    category: 'Ethnic',
    occasion: 'Ethnic & Festive',
    fit: 'Flared / Draped',
    fabric: 'Mulberry Silk',
    price: 7999,
    original_price: 11499,
    rating: 4.9,
    popularity: 97,
    description: 'Hand-loomed Banarasi brocade flared skirt paired with sculpted sleeveless zari blouse for weddings and sangeet.',
    fabric_care: '100% Handloom Silk Zari. Specialist dry clean.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Ivory / Antique Gold', hex: '#EBE2CE', tone: 'natural', imageIdx: 0 },
      { name: 'Terracotta Silk', hex: '#B56B54', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/indie-loom.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'aurelia-tailored-linen-coord-set',
    name: 'Sandstone Linen Blazer & Shorts Co-Ord',
    brandSlug: 'aurelia-soie',
    department: 'women',
    category: 'Blazers',
    occasion: 'Resort & Linen',
    fit: 'Relaxed / Oversized',
    fabric: 'Linen & Khadi',
    price: 5499,
    original_price: 7999,
    rating: 4.8,
    popularity: 91,
    description: 'Matching relaxed linen blazer and high-waisted pleated shorts designed for sunlit resort getaways.',
    fabric_care: '100% Belgian Flax Linen. Cold hand wash.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Champagne Linen', hex: '#D8C3A4', tone: 'natural', imageIdx: 0 },
      { name: 'Obsidian Linen', hex: '#1C1C22', tone: 'obsidian', imageIdx: 1 }
    ],
    images: ['/images/womens-editorial.jpg', '/images/hero-runway.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'aurelia-merino-button-cardigan',
    name: 'Fine-Ribbed Merino Cropped Cardigan',
    brandSlug: 'aurelia-soie',
    department: 'women',
    category: 'Knitwear',
    occasion: 'Casual',
    fit: 'Slim Fit',
    fabric: 'Merino & Cashmere',
    price: 3899,
    original_price: 5499,
    rating: 4.7,
    popularity: 86,
    description: 'Soft second-skin ribbed cardigan featuring sculpted horn buttons and elongated bell cuffs.',
    fabric_care: '100% Merino Wool. Hand wash flat dry.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Champagne Oat', hex: '#E4D8C4', tone: 'natural', imageIdx: 0 },
      { name: 'Noir', hex: '#18181D', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/womens-editorial.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'raw-selvedge-womens-flared-denim',
    name: 'High-Rise Wide-Flare Selvedge Jeans',
    brandSlug: 'raw-selvedge-co',
    department: 'women',
    category: 'Denim',
    occasion: 'Casual',
    fit: 'Flared / Draped',
    fabric: 'Raw Denim',
    price: 3999,
    original_price: 5699,
    rating: 4.8,
    popularity: 92,
    description: 'Lengthening high-rise indigo jeans cut in rigid-feel organic denim with clean trouser hem.',
    fabric_care: '100% Organic Selvedge Denim. Cold wash.',
    sizes: ['26', '28', '30', '32'],
    colors: [
      { name: 'Deep Indigo', hex: '#1C263B', tone: 'natural', imageIdx: 0 },
      { name: 'Vintage Stone', hex: '#55657A', tone: 'cool', imageIdx: 0 }
    ],
    images: ['/images/denim-jacket.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'aerostride-penny-calfskin-loafers',
    name: 'Hand-Welted Obsidian Calfskin Penny Loafers',
    brandSlug: 'aerostride-lab',
    department: 'footwear',
    category: 'Loafers',
    occasion: 'Formal',
    fit: 'Regular Fit',
    fabric: 'Full-Grain Leather',
    price: 6499,
    original_price: 9499,
    rating: 4.9,
    popularity: 94,
    description: 'Supple full-grain leather dress loafers constructed on a cushioned stacked crepe-rubber sole.',
    fabric_care: '100% Italian Calfskin. Condition with neutral cream.',
    sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
    colors: [
      { name: 'Obsidian', hex: '#16161B', tone: 'natural', imageIdx: 0 },
      { name: 'Espresso Tan', hex: '#6E462C', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/sneaker-vault.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'aerostride-chelsea-atelier-boots',
    name: 'Architectural Calfskin Chelsea Boots',
    brandSlug: 'aerostride-lab',
    department: 'footwear',
    category: 'Boots',
    occasion: 'Party & Evening',
    fit: 'Regular Fit',
    fabric: 'Full-Grain Leather',
    price: 7499,
    original_price: 10999,
    rating: 4.8,
    popularity: 91,
    description: 'Clean-profile ankle Chelsea boots featuring weather-sealed elastic gussets and Goodyear-stitched lug outsole.',
    fabric_care: '100% Full-Grain Calfskin. Water-resistant finish.',
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
    colors: [
      { name: 'Noir Matte', hex: '#141418', tone: 'natural', imageIdx: 0 },
      { name: 'Saddle Cognac', hex: '#7C4B2B', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/sneaker-vault.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 1, is_sustainable: 0
  },
  {
    slug: 'aurelia-sculpted-block-heels',
    name: 'Champagne Satin Architectural Block Heels',
    brandSlug: 'aurelia-soie',
    department: 'footwear',
    category: 'Heels',
    occasion: 'Party & Evening',
    fit: 'Regular Fit',
    fabric: 'Mulberry Silk',
    price: 5499,
    original_price: 7999,
    rating: 4.8,
    popularity: 88,
    description: 'Minimalist square-toe evening mules wrapped in champagne silk satin over padded calfskin footbeds.',
    fabric_care: 'Silk Satin Upper & Leather Sole. Spot clean gently.',
    sizes: ['UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
    colors: [
      { name: 'Champagne Gold', hex: '#D4B98E', tone: 'natural', imageIdx: 0 },
      { name: 'Obsidian Satin', hex: '#191920', tone: 'obsidian', imageIdx: 1 }
    ],
    images: ['/images/womens-editorial.jpg', '/images/luxe-bag.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 0
  },
  {
    slug: 'petit-sol-organic-cotton-graphic-tee',
    name: 'Atelier Botanical Print Junior Cotton Tee',
    brandSlug: 'petit-sol',
    department: 'kids',
    category: 'T-Shirts',
    occasion: 'Casual',
    fit: 'Regular Fit',
    fabric: 'Pure Cotton',
    price: 1999,
    original_price: 2799,
    rating: 4.8,
    popularity: 86,
    description: 'Super-soft breathable organic cotton crew neck printed with non-toxic water-based inks.',
    fabric_care: '100% GOTS Organic Cotton. Machine wash 30°C.',
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-12Y'],
    colors: [
      { name: 'Warm Cream', hex: '#EFEBE2', tone: 'natural', imageIdx: 0 },
      { name: 'Sage Mist', hex: '#6F7D71', tone: 'sage', imageIdx: 0 }
    ],
    images: ['/images/kids-studio.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'kinetic-seamless-zip-training-tank',
    name: 'AeroDry Seamless Mock-Neck Studio Top',
    brandSlug: 'kinetic-form',
    department: 'activewear',
    category: 'Activewear',
    occasion: 'Athleisure',
    fit: 'Slim Fit',
    fabric: 'Recycled Tech',
    price: 2999,
    original_price: 4199,
    rating: 4.7,
    popularity: 85,
    description: 'Mapped breathable rib active top engineered for running, pilates, and studio intervals.',
    fabric_care: 'Recycled Nylon Blend. Cold machine wash.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Sage / Charcoal', hex: '#637165', tone: 'natural', imageIdx: 0 },
      { name: 'Obsidian', hex: '#16171B', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/activewear-tech.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  },
  {
    slug: 'maison-noir-structured-weekend-duffel',
    name: 'Noir Pebbled Leather Cabin Weekender',
    brandSlug: 'maison-noir',
    department: 'luxe',
    category: 'Handbags',
    occasion: 'Resort & Linen',
    fit: 'Regular Fit',
    fabric: 'Full-Grain Leather',
    price: 9999,
    original_price: 14499,
    rating: 4.9,
    popularity: 94,
    description: 'Carry-on compliant travel weekender with brass padlocks, detachable strap, and suede tech sleeve.',
    fabric_care: '100% Full-Grain Calfskin. Store in cotton dust bag.',
    sizes: ['45L Cabin'],
    colors: [
      { name: 'Obsidian Noir', hex: '#141418', tone: 'natural', imageIdx: 0 },
      { name: 'Warm Cognac', hex: '#7C4B2B', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/luxe-bag.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 0
  },
  {
    slug: 'kaveri-mens-silk-kurta-pajama-set',
    name: 'Jaipur Mulberry Silk Wedding Kurta Set',
    brandSlug: 'kaveri-loom',
    department: 'indie',
    category: 'Kurtas',
    occasion: 'Ethnic & Festive',
    fit: 'Tailored Fit',
    fabric: 'Mulberry Silk',
    price: 6999,
    original_price: 9999,
    rating: 4.9,
    popularity: 95,
    description: 'Lustrous handloom silk festive kurta finished with tonal resham placket and tailored silk-cotton trousers.',
    fabric_care: '100% Mulberry Silk. Dry clean only.',
    sizes: ['38', '40', '42', '44'],
    colors: [
      { name: 'Warm Sandstone', hex: '#D4B98E', tone: 'natural', imageIdx: 0 },
      { name: 'Terracotta Silk', hex: '#B56B54', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/indie-loom.jpg'],
    is_trending: 1, is_new: 1, is_flash_sale: 0, is_sustainable: 1
  },
  {
    slug: 'terra-kiln-handwoven-cushion-duo',
    name: 'Raw Slub Linen Architectural Cushion Pair',
    brandSlug: 'terra-kiln',
    department: 'home-living',
    category: 'Textiles',
    occasion: 'Casual',
    fit: 'Regular Fit',
    fabric: 'Linen & Khadi',
    price: 2999,
    original_price: 4299,
    rating: 4.8,
    popularity: 86,
    description: 'Set of two heavyweight organic flax cushions with concealed brass zips and feather-feel inserts.',
    fabric_care: '100% European Flax Linen covers. Wash cold.',
    sizes: ['50 x 50 cm (Pair)'],
    colors: [
      { name: 'Oatmeal', hex: '#D8D0C3', tone: 'natural', imageIdx: 0 },
      { name: 'Terracotta', hex: '#B56B54', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/home-ceramics.jpg'],
    is_trending: 0, is_new: 1, is_flash_sale: 1, is_sustainable: 1
  }
];

const COUPONS = [
  {
    code: 'VELOURA20',
    description: '20% off sitewide up to ₹2,000 on orders above ₹2,999',
    discount_type: 'percent',
    discount_value: 20,
    min_order: 2999,
    max_discount: 2000
  },
  {
    code: 'LUXE500',
    description: 'Flat ₹500 off on orders above ₹2,499',
    discount_type: 'flat',
    discount_value: 500,
    min_order: 2499,
    max_discount: 500
  },
  {
    code: 'FIRST15',
    description: '15% welcome reward up to ₹1,500 on orders above ₹1,999',
    discount_type: 'percent',
    discount_value: 15,
    min_order: 1999,
    max_discount: 1500
  },
  {
    code: 'INDIE10',
    description: '10% artisan craft appreciation off orders above ₹1,499',
    discount_type: 'percent',
    discount_value: 10,
    min_order: 1499,
    max_discount: 1000
  }
];

export function seedDatabase() {
  runTransaction(() => {
    const brandMap = new Map();

    for (const b of BRANDS) {
      execute(
        `INSERT OR IGNORE INTO brands (name, slug, tagline, description, origin, hero_image, is_luxe, is_sustainable)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [b.name, b.slug, b.tagline, b.description, b.origin, b.hero_image, b.is_luxe, b.is_sustainable]
      );
      const row = queryGet('SELECT id FROM brands WHERE slug = ?', [b.slug]);
      brandMap.set(b.slug, row.id);
    }

    for (const p of PRODUCTS) {
      const brandId = brandMap.get(p.brandSlug);
      const discount = Math.max(0, Math.round(((p.original_price - p.price) / p.original_price) * 100));
      execute(
        `INSERT INTO products (
          slug, name, brand_id, department, category, occasion, fit, fabric,
          price, original_price, discount_percent, rating, review_count, popularity,
          description, fabric_care, sizes_json, colors_json, images_json,
          model_3d_type, stock, is_trending, is_new, is_flash_sale, is_sustainable
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'prism', ?, ?, ?, ?, ?)
        ON CONFLICT(slug) DO UPDATE SET
          name = excluded.name,
          department = excluded.department,
          category = excluded.category,
          occasion = excluded.occasion,
          fit = excluded.fit,
          fabric = excluded.fabric,
          price = excluded.price,
          original_price = excluded.original_price,
          discount_percent = excluded.discount_percent,
          popularity = excluded.popularity,
          sizes_json = excluded.sizes_json,
          colors_json = excluded.colors_json,
          images_json = excluded.images_json`,
        [
          p.slug,
          p.name,
          brandId,
          p.department,
          p.category,
          p.occasion || 'Casual',
          p.fit || 'Regular Fit',
          p.fabric || 'Pure Cotton',
          p.price,
          p.original_price,
          discount,
          p.rating,
          3,
          p.popularity || 85,
          p.description,
          p.fabric_care,
          JSON.stringify(p.sizes),
          JSON.stringify(p.colors),
          JSON.stringify(p.images),
          28,
          p.is_trending,
          p.is_new,
          p.is_flash_sale,
          p.is_sustainable
        ]
      );
    }

    for (const c of COUPONS) {
      execute(
        `INSERT INTO coupons (code, description, discount_type, discount_value, min_order, max_discount, is_active)
         VALUES (?, ?, ?, ?, ?, ?, 1)
         ON CONFLICT(code) DO UPDATE SET
           description = excluded.description,
           min_order = excluded.min_order,
           max_discount = excluded.max_discount`,
        [c.code, c.description, c.discount_type, c.discount_value, c.min_order, c.max_discount]
      );
    }

    // Ensure sample historical tracking order & verified product reviews exist
    const existingOrder = queryGet("SELECT id FROM orders WHERE order_number = 'VLR-2026-10482'");
    if (!existingOrder) {
      const sampleProd = queryGet('SELECT p.*, b.name AS brand_name FROM products p JOIN brands b ON b.id = p.brand_id WHERE p.slug = ?', [
        'aerostride-vanguard-ivory-bronze-sneaker'
      ]);
      const addrJson = JSON.stringify({
        recipientName: 'Aarav Mehta',
        phone: '+91 98201 44510',
        line1: '402 Horizon Crest, Pali Hill',
        line2: 'Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400050'
      });
      if (sampleProd) {
        const o1 = execute(
          `INSERT INTO orders (
            order_number, user_id, email, shipping_address_json, payment_method, payment_status, payment_gateway,
            subtotal, discount_amount, coupon_code, shipping_fee, tax_amount, total_amount, status
          ) VALUES ('VLR-2026-10482', NULL, 'concierge@veloura.in', ?, 'Razorpay UPI', 'Paid', 'razorpay', 6999, 500, 'LUXE500', 0, 325, 6824, 'Shipped')`,
          [addrJson]
        );
        execute(
          `INSERT INTO order_items (order_id, product_id, product_name, product_image, brand_name, selected_size, selected_color, unit_price, quantity)
           VALUES (?, ?, ?, ?, ?, 'UK 9', 'Ivory / Bronze', ?, 1)`,
          [Number(o1.lastInsertRowid), sampleProd.id, sampleProd.name, '/images/sneaker-vault.jpg', sampleProd.brand_name, sampleProd.price]
        );
      }
    }

    const reviewCount = queryGet('SELECT COUNT(*) AS cnt FROM reviews')?.cnt || 0;
    if (reviewCount === 0) {
      const sampleAuthors = [
        ['Riya Kapoor', 5, 'Gallery-grade fabric & impeccable drape', 'Stitching, packaging, and silhouette fit true to editorial measurements.'],
        ['Vikramaditya Rao', 5, 'Even better in person', 'The finish and weight feel unmistakably luxury at a fair price point. Arrived in 48 hours.'],
        ['Meera Nair', 4, 'Refined minimal aesthetic', 'Gorgeous color depth and breathable feel. Worth every rupee.']
      ];
      const allProds = PRODUCTS.map((p) => queryGet('SELECT id FROM products WHERE slug = ?', [p.slug])).filter(Boolean);
      for (const prod of allProds) {
        for (const [author, rating, title, comment] of sampleAuthors) {
          execute(
            'INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified_purchase) VALUES (?, NULL, ?, ?, ?, ?, 1)',
            [prod.id, author, rating, title, comment]
          );
        }
      }
    }

    // Remove legacy demo placeholder user if any? Keep existing registered real users intact!
  });

  console.log('VÉLOURA database seeded with ₹3k–₹10k catalog & extended garments.');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  seedDatabase();
}
