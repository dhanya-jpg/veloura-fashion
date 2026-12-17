import { fileURLToPath } from 'node:url';
import { execute, queryGet, runTransaction } from './database.js';
import { hashPassword } from '../utils/crypto.js';

const BRANDS = [
  {
    name: 'KRONOS ATELIER',
    slug: 'kronos-atelier',
    tagline: 'Architectural Tailoring & Obsidian Minimalism',
    description: 'Milan-inspired structured outerwear, sharp wool blazers, and sculptural silhouettes crafted from heavyweight Italian merino.',
    origin: 'Milan / Mumbai',
    hero_image: '/images/mens-editorial.jpg',
    is_luxe: 1,
    is_sustainable: 1
  },
  {
    name: 'AURELIA SOIE',
    slug: 'aurelia-soie',
    tagline: 'Fluid Couture & Liquid Silk Draping',
    description: 'Asymmetric evening silhouettes, satin trenches, and effortless liquid-draped gowns celebrating modern femininity.',
    origin: 'Paris / New Delhi',
    hero_image: '/images/womens-editorial.jpg',
    is_luxe: 1,
    is_sustainable: 0
  },
  {
    name: 'AEROSTRIDE LAB',
    slug: 'aerostride-lab',
    tagline: 'Engineered Footwear & Kinetic Soles',
    description: 'Sculpted low-top trainers and architectural Chelsea boots blending vegetable-tanned calfskin with featherlight shock plates.',
    origin: 'Tokyo / Bengaluru',
    hero_image: '/images/sneaker-vault.jpg',
    is_luxe: 0,
    is_sustainable: 1
  },
  {
    name: 'KAVERI LOOM',
    slug: 'kaveri-loom',
    tagline: 'Contemporary Heritage Handloom & Zari',
    description: 'Hand-spun khadi tailoring, Banarasi silk infusions, and organic indigo dyes honoring master Indian weavers.',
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
    description: 'Automatic mechanical timepieces, sapphire exhibition dials, and optical acetate frames crafted with micron tolerance.',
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
    description: 'Breathable Belgian flax shirts, soft combed-cotton cable knits, and supple playground sneakers for kids.',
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
    tagline: '14oz Japanese Denim & Workwear',
    description: 'Shuttle-loomed raw indigo denim jackets, relaxed wide-leg silhouettes, and brushed steel rivet detailing.',
    origin: 'Okayama / Mumbai',
    hero_image: '/images/denim-jacket.jpg',
    is_luxe: 0,
    is_sustainable: 1
  },
  {
    name: 'OPTICA SOLAIRE',
    slug: 'optica-solaire',
    tagline: 'Hand-Beveled Acetate Eyewear',
    description: 'Architectural frames in Japanese Mazzucchelli acetate with polarized mineral-glass lenses and champagne-gold temples.',
    origin: 'Milan',
    hero_image: '/images/sunglasses-noir.jpg',
    is_luxe: 1,
    is_sustainable: 0
  }
];

const PRODUCTS = [
  // MEN (9 items)
  {
    slug: 'kronos-obsidian-double-breasted-blazer',
    name: 'Obsidian Double-Breasted Merino Blazer',
    brandSlug: 'kronos-atelier',
    department: 'men',
    category: 'Blazers',
    price: 11999,
    original_price: 16999,
    rating: 4.9,
    description: 'Canvas-constructed Italian virgin wool double-breasted blazer with peak lapels, horn buttons, and sculpted shoulder line.',
    fabric_care: '100% Virgin Merino Wool. Cupro Bemberg lining. Dry clean only.',
    sizes: ['38', '40', '42', '44'],
    colors: [{ name: 'Obsidian', hex: '#141418' }, { name: 'Charcoal', hex: '#383A40' }],
    images: ['/images/mens-editorial.jpg', '/images/hero-runway.jpg'],
    model_3d_type: 'silk',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 0,
    is_sustainable: 1
  },
  {
    slug: 'kronos-charcoal-architectural-overcoat',
    name: 'Monolith Longline Wool Overcoat',
    brandSlug: 'kronos-atelier',
    department: 'men',
    category: 'Jackets',
    price: 14499,
    original_price: 21999,
    rating: 4.8,
    description: 'Full-length architectural overcoat cut from double-faced brushed wool-cashmere blend with concealed placket.',
    fabric_care: '85% Merino Wool, 15% Cashmere. Specialist dry clean.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Slate Charcoal', hex: '#2B2D33' }, { name: 'Midnight', hex: '#0F1014' }],
    images: ['/images/hero-runway.jpg', '/images/mens-editorial.jpg'],
    model_3d_type: 'silk',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'raw-selvedge-indigo-trucker-jacket',
    name: 'Okayama 14oz Raw Selvedge Jacket',
    brandSlug: 'raw-selvedge-co',
    department: 'men',
    category: 'Denim',
    price: 6499,
    original_price: 9499,
    rating: 4.7,
    description: 'Boxy cropped heritage trucker jacket woven on vintage Toyoda shuttle looms with contrast copper stitching.',
    fabric_care: '100% Organic Japanese Cotton Denim. Cold soak wash inside out.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Deep Indigo', hex: '#1D2942' }, { name: 'Washed Ink', hex: '#2F3D58' }],
    images: ['/images/denim-jacket.jpg', '/images/mens-editorial.jpg'],
    model_3d_type: 'prism',
    is_trending: 1,
    is_new: 0,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'raw-selvedge-wide-architectural-jeans',
    name: 'Wide-Cut Selvedge Carpenter Jeans',
    brandSlug: 'raw-selvedge-co',
    department: 'men',
    category: 'Denim',
    price: 4999,
    original_price: 6999,
    rating: 4.6,
    description: 'Relaxed full-drape raw selvedge denim trousers featuring reinforced double-stitch seams and brushed steel hardware.',
    fabric_care: '100% Organic Selvedge Cotton. Hang dry in shade.',
    sizes: ['30', '32', '34', '36'],
    colors: [
      { name: 'Raw Indigo', hex: '#1A233A', tone: 'natural', imageIdx: 0 },
      { name: 'Obsidian Rinse', hex: '#16171C', tone: 'obsidian', imageIdx: 1 },
      { name: 'Vintage Stone', hex: '#54647B', tone: 'cool', imageIdx: 0 }
    ],
    images: ['/images/denim-jacket.jpg', '/images/mens-editorial.jpg'],
    model_3d_type: 'prism',
    is_trending: 0,
    is_new: 1,
    is_flash_sale: 0,
    is_sustainable: 1
  },
  {
    slug: 'kronos-fine-merino-mockneck',
    name: 'Fine-Gauge Merino Knit Turtleneck',
    brandSlug: 'kronos-atelier',
    department: 'men',
    category: 'Knitwear',
    price: 3899,
    original_price: 5499,
    rating: 4.8,
    description: 'Breathable 18-gauge extra-fine merino layering knit engineered to sit smoothly under tailored blazers.',
    fabric_care: '100% ZQ Certified Merino Wool. Hand wash cold flat dry.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Obsidian', hex: '#141418' }, { name: 'Oatmeal', hex: '#D8CFC2' }],
    images: ['/images/mens-editorial.jpg'],
    model_3d_type: 'silk',
    is_trending: 0,
    is_new: 0,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'kinetic-mens-stealth-zip-hoodie',
    name: 'Stealth Perforated Tech Shell Jacket',
    brandSlug: 'kinetic-form',
    department: 'men',
    category: 'Jackets',
    price: 5299,
    original_price: 7999,
    rating: 4.7,
    description: 'Water-repellent four-way stretch outer shell with laser-cut underarm ventilation and matte sealed zips.',
    fabric_care: '82% Recycled Polyamide, 18% Elastane. Machine wash cold.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Sage Slate', hex: '#6F7D71' }, { name: 'Obsidian', hex: '#1A1C1F' }],
    images: ['/images/activewear-tech.jpg'],
    model_3d_type: 'prism',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 0,
    is_sustainable: 1
  },

  // WOMEN (9 items)
  {
    slug: 'aurelia-champagne-asymmetric-silk-gown',
    name: 'Solstice Asymmetric Champagne Silk Gown',
    brandSlug: 'aurelia-soie',
    department: 'women',
    category: 'Dresses',
    price: 15999,
    original_price: 22999,
    rating: 4.9,
    description: 'Bias-cut 22-momme mulberry silk satin evening dress with sculptural knotted one-shoulder drape and fluid cascade.',
    fabric_care: '100% Grade-6A Mulberry Silk. Specialist dry clean.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [{ name: 'Champagne Gold', hex: '#D5B88E' }, { name: 'Pearl Ivory', hex: '#EFECE6' }],
    images: ['/images/womens-editorial.jpg', '/images/hero-runway.jpg'],
    model_3d_type: 'silk',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 0,
    is_sustainable: 0
  },
  {
    slug: 'aurelia-liquid-satin-trench-coat',
    name: 'Liquid Silk Belted Runway Trench',
    brandSlug: 'aurelia-soie',
    department: 'women',
    category: 'Jackets',
    price: 18499,
    original_price: 25999,
    rating: 4.9,
    description: 'Floor-sweeping fluid silk-twill trench featuring storm flaps, self-tie belt, and iridescent mother-of-pearl buttons.',
    fabric_care: '70% Mulberry Silk, 30% Tencel Lyocell. Dry clean only.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [{ name: 'Champagne Sand', hex: '#CBB89D' }, { name: 'Espresso', hex: '#3B2F28' }],
    images: ['/images/hero-runway.jpg', '/images/womens-editorial.jpg'],
    model_3d_type: 'silk',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 0,
    is_sustainable: 1
  },
  {
    slug: 'kaveri-terracotta-khadi-blazer-set',
    name: 'Terracotta Handspun Khadi Blazer',
    brandSlug: 'kaveri-loom',
    department: 'women',
    category: 'Blazers',
    price: 7499,
    original_price: 10999,
    rating: 4.8,
    description: 'Tailored single-breasted blazer in naturally dyed terracotta handspun khadi linen crafted to pair over sarees or trousers.',
    fabric_care: '100% Handwoven Organic Khadi Linen. Gentle dry clean.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [{ name: 'Terracotta Clay', hex: '#B56B54' }, { name: 'Natural Ecru', hex: '#E6DEC8' }],
    images: ['/images/indie-loom.jpg'],
    model_3d_type: 'silk',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'aurelia-pleated-champagne-slip-dress',
    name: 'Bias-Cut Evening Satin Slip Dress',
    brandSlug: 'aurelia-soie',
    department: 'women',
    category: 'Dresses',
    price: 8999,
    original_price: 13999,
    rating: 4.7,
    description: 'Minimalist draped cowl-back midi slip cut on the true bias for luminous body-skimming movement.',
    fabric_care: '100% EcoVero Silk Satin. Steam lightly; dry clean.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [{ name: 'Warm Gold', hex: '#C8A96A' }, { name: 'Noir', hex: '#141418' }],
    images: ['/images/womens-editorial.jpg'],
    model_3d_type: 'silk',
    is_trending: 0,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'raw-selvedge-womens-indigo-chore-coat',
    name: 'Studded Collar Raw Denim Overshirt',
    brandSlug: 'raw-selvedge-co',
    department: 'women',
    category: 'Denim',
    price: 5799,
    original_price: 8499,
    rating: 4.6,
    description: 'Architectural boxy denim overshirt with micro-rivet collar detailing and deep utility welt pockets.',
    fabric_care: '100% Organic Cotton Denim. Cold hand wash.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Midnight Indigo', hex: '#1C263B', tone: 'natural', imageIdx: 0 },
      { name: 'Chalk Charcoal', hex: '#2B2C32', tone: 'obsidian', imageIdx: 1 },
      { name: 'Sandstone Wash', hex: '#7A7267', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/denim-jacket.jpg', '/images/mens-editorial.jpg'],
    model_3d_type: 'prism',
    is_trending: 0,
    is_new: 0,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'kinetic-sculpt-sage-studio-set',
    name: 'Sculpt Seamless Compression Co-Ord',
    brandSlug: 'kinetic-form',
    department: 'women',
    category: 'Activewear',
    price: 4499,
    original_price: 6499,
    rating: 4.8,
    description: 'High-waisted contoured seamless leggings and cropped zip track shell in breathable recycled nylon.',
    fabric_care: '78% Recycled Nylon, 22% Lycra. Cold wash, air dry.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [{ name: 'Sage & Charcoal', hex: '#637165' }, { name: 'Obsidian', hex: '#18181C' }],
    images: ['/images/activewear-tech.jpg'],
    model_3d_type: 'prism',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 0,
    is_sustainable: 1
  },

  // LUXE (6 items)
  {
    slug: 'maison-noir-sculpted-calfskin-tophandle',
    name: 'Atelier Pebbled Calfskin Top-Handle Bag',
    brandSlug: 'maison-noir',
    department: 'luxe',
    category: 'Handbags',
    price: 32500,
    original_price: 42000,
    rating: 5.0,
    description: 'Hand-assembled full-grain French calfskin structured handbag crowned with a faceted solid brass gold clasp.',
    fabric_care: '100% Full-Grain Calfskin, Suede lining. Store in dust bag.',
    sizes: ['One Size'],
    colors: [{ name: 'Noir / Brass', hex: '#121215' }, { name: 'Warm Cognac', hex: '#7A4B2C' }],
    images: ['/images/luxe-bag.jpg'],
    model_3d_type: 'tote',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 0,
    is_sustainable: 0
  },
  {
    slug: 'chrono-velo-obsidian-skeleton-automatic',
    name: 'Tourbillon Reserve Skeleton Titanium Watch',
    brandSlug: 'chrono-velo',
    department: 'luxe',
    category: 'Watches',
    price: 48900,
    original_price: 62000,
    rating: 4.9,
    description: 'Grade-5 brushed matte black titanium 41mm timepiece housing a hand-finished champagne gold openworked caliber.',
    fabric_care: '100m Water Resistant. Anti-reflective sapphire crystal.',
    sizes: ['41mm'],
    colors: [
      { name: 'Titanium / Gold', hex: '#1E1F24', tone: 'natural', imageIdx: 0 },
      { name: 'Brushed Steel', hex: '#7D828A', tone: 'cool', imageIdx: 0 },
      { name: 'Bronze Reserve', hex: '#8A633C', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/watch-luxe.jpg'],
    model_3d_type: 'watch',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 0,
    is_sustainable: 0
  },
  {
    slug: 'optica-solaire-champagne-aviator',
    name: 'Noir & Champagne Titanium Aviators',
    brandSlug: 'optica-solaire',
    department: 'luxe',
    category: 'Eyewear',
    price: 16500,
    original_price: 21500,
    rating: 4.9,
    description: 'Hand-polished black Japanese acetate double-bridge frames reinforced with 18k champagne-gold plated titanium arms.',
    fabric_care: '100% UV400 Polarized Mineral Glass. Microfiber pouch included.',
    sizes: ['54mm'],
    colors: [
      { name: 'Obsidian / Gold', hex: '#1A1A1D', tone: 'natural', imageIdx: 0 },
      { name: 'Havana Tortoise', hex: '#6E472B', tone: 'warm', imageIdx: 0 },
      { name: 'Slate Smoke', hex: '#4F555E', tone: 'cool', imageIdx: 0 }
    ],
    images: ['/images/sunglasses-noir.jpg'],
    model_3d_type: 'prism',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 0,
    is_sustainable: 0
  },
  {
    slug: 'maison-noir-mini-architectural-clutch',
    name: 'Noir Monolith Evening Saddle Bag',
    brandSlug: 'maison-noir',
    department: 'luxe',
    category: 'Handbags',
    price: 24900,
    original_price: 31000,
    rating: 4.8,
    description: 'Compact trapezoidal leather crossbody featuring detachable bridle strap and magnetic gold stone lock.',
    fabric_care: '100% Vegetable-Tanned Calfskin. Wipe with dry cloth.',
    sizes: ['One Size'],
    colors: [
      { name: 'Noir', hex: '#121215', tone: 'natural', imageIdx: 0 },
      { name: 'Saddle Cognac', hex: '#7C4B2B', tone: 'warm', imageIdx: 0 },
      { name: 'Warm Ivory', hex: '#DCD4C6', tone: 'ivory', imageIdx: 0 }
    ],
    images: ['/images/luxe-bag.jpg'],
    model_3d_type: 'tote',
    is_trending: 0,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 0
  },
  {
    slug: 'aurelia-imperial-silk-opera-coat',
    name: 'Imperial Champagne Silk Opera Trench',
    brandSlug: 'aurelia-soie',
    department: 'luxe',
    category: 'Jackets',
    price: 29500,
    original_price: 38000,
    rating: 5.0,
    description: 'Limited-edition runway couture coat crafted from heavy double-faced satin silk with hand-rolled seams.',
    fabric_care: '100% Italian Silk Twill. Couture dry clean.',
    sizes: ['S', 'M', 'L'],
    colors: [
      { name: 'Champagne', hex: '#D6C2A3', tone: 'natural', imageIdx: 0 },
      { name: 'Pearl Blush', hex: '#E8D6CE', tone: 'ivory', imageIdx: 1 },
      { name: 'Obsidian Silk', hex: '#16161C', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/hero-runway.jpg', '/images/womens-editorial.jpg'],
    model_3d_type: 'silk',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 0,
    is_sustainable: 0
  },
  {
    slug: 'kronos-cashmere-atelier-overcoat',
    name: 'Atelier Cashmere Reserve Coat',
    brandSlug: 'kronos-atelier',
    department: 'luxe',
    category: 'Blazers',
    price: 34900,
    original_price: 44000,
    rating: 4.9,
    description: 'Unstructured hand-stitched pure cashmere coat offering cloud-like drape and timeless Milanese silhouette.',
    fabric_care: '100% Inner Mongolian Cashmere. Specialist clean.',
    sizes: ['38', '40', '42', '44'],
    colors: [
      { name: 'Charcoal', hex: '#28292E', tone: 'natural', imageIdx: 0 },
      { name: 'Camel Hair', hex: '#B48E62', tone: 'warm', imageIdx: 1 },
      { name: 'Midnight Noir', hex: '#111216', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/mens-editorial.jpg', '/images/hero-runway.jpg'],
    model_3d_type: 'silk',
    is_trending: 0,
    is_new: 1,
    is_flash_sale: 0,
    is_sustainable: 1
  },

  // INDIE (6 items)
  {
    slug: 'kaveri-banarasi-zari-ivory-drape',
    name: 'Varanasi Tissue Silk & Zari Drape Saree',
    brandSlug: 'kaveri-loom',
    department: 'indie',
    category: 'Ethnic',
    price: 12999,
    original_price: 17999,
    rating: 4.9,
    description: 'Loomed over 140 hours in Varanasi using unbleached tussar silk and antique silver-gold zari motifs.',
    fabric_care: '100% Handloom Tussar Silk & Zari. Dry clean; fold in muslin.',
    sizes: ['Free Size'],
    colors: [{ name: 'Ivory Gold', hex: '#ECE5D5' }, { name: 'Terracotta', hex: '#B56B54' }],
    images: ['/images/indie-loom.jpg'],
    model_3d_type: 'silk',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 0,
    is_sustainable: 1
  },
  {
    slug: 'kaveri-handspun-khadi-bandhgala',
    name: 'Heritage Khadi & Zari Trim Jacket',
    brandSlug: 'kaveri-loom',
    department: 'indie',
    category: 'Ethnic',
    price: 6899,
    original_price: 9999,
    rating: 4.8,
    description: 'Tailored fusion jacket woven in artisanal handspun khadi cotton with subtle botanical vegetable dye finish.',
    fabric_care: '100% Handspun Organic Cotton. Cold gentle wash.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Terracotta', hex: '#B56B54' }, { name: 'Sandstone', hex: '#CBB79B' }],
    images: ['/images/indie-loom.jpg'],
    model_3d_type: 'silk',
    is_trending: 1,
    is_new: 0,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'kaveri-organic-linen-kurta-tunic',
    name: 'Jaipur Natural-Dyed Mulmul Tunic',
    brandSlug: 'kaveri-loom',
    department: 'indie',
    category: 'Ethnic',
    price: 3499,
    original_price: 5499,
    rating: 4.7,
    description: 'Featherweight handloom mulmul tunic accented with tone-on-tone kantha running stitch and shell buttons.',
    fabric_care: '100% Handloom Cotton Mulmul. Mild herbal wash.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Ivory', hex: '#F3EFE6', tone: 'natural', imageIdx: 0 },
      { name: 'Terracotta', hex: '#B56B54', tone: 'warm', imageIdx: 0 },
      { name: 'Champagne Gold', hex: '#D4B98E', tone: 'ivory', imageIdx: 1 }
    ],
    images: ['/images/indie-loom.jpg', '/images/womens-editorial.jpg'],
    model_3d_type: 'silk',
    is_trending: 0,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'terra-artisan-handwoven-stole',
    name: 'Handwoven Eri Peace Silk Stole',
    brandSlug: 'kaveri-loom',
    department: 'indie',
    category: 'Accessories',
    price: 2799,
    original_price: 4299,
    rating: 4.8,
    description: 'Cruelty-free Assam Eri peace silk wrap finished with hand-knotted tassels for all-season draping.',
    fabric_care: '100% Peace Silk. Dry clean or cold silk wash.',
    sizes: ['Free Size'],
    colors: [
      { name: 'Oatmeal', hex: '#DFD5C5', tone: 'natural', imageIdx: 0 },
      { name: 'Terracotta Clay', hex: '#B56B54', tone: 'warm', imageIdx: 1 },
      { name: 'Ash Graphite', hex: '#3D3D42', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/home-ceramics.jpg', '/images/indie-loom.jpg'],
    model_3d_type: 'silk',
    is_trending: 0,
    is_new: 0,
    is_flash_sale: 1,
    is_sustainable: 1
  },

  // FOOTWEAR (6 items)
  {
    slug: 'aerostride-vanguard-ivory-bronze-sneaker',
    name: 'Vanguard Apex Calfskin Sneaker',
    brandSlug: 'aerostride-lab',
    department: 'footwear',
    category: 'Sneakers',
    price: 8999,
    original_price: 12999,
    rating: 4.9,
    description: 'Sculpted architectural runner crafted from ivory Italian calfskin, matte obsidian suede, and anodized bronze heel stabilizer.',
    fabric_care: 'Nappa Calfskin upper, dual-density EVA midsole. Wipe clean.',
    sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
    colors: [{ name: 'Ivory / Bronze', hex: '#EAE4D8' }, { name: 'Obsidian', hex: '#1B1C20' }],
    images: ['/images/sneaker-vault.jpg'],
    model_3d_type: 'sneaker',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 0,
    is_sustainable: 1
  },
  {
    slug: 'aerostride-monolith-runner-low',
    name: 'Monolith Kinetic Court Low-Top',
    brandSlug: 'aerostride-lab',
    department: 'footwear',
    category: 'Sneakers',
    price: 6999,
    original_price: 9999,
    rating: 4.8,
    description: 'Minimalist court sneaker featuring laser-perforated toe box, memory-foam collar, and Vibram-inspired traction outsole.',
    fabric_care: 'Recycled leather & Bio-EVA sole. Spot clean with soft brush.',
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
    colors: [
      { name: 'Chalk / Obsidian', hex: '#E3DED3', tone: 'natural', imageIdx: 0 },
      { name: 'Stealth Noir', hex: '#1B1C20', tone: 'obsidian', imageIdx: 0 },
      { name: 'Warm Sand', hex: '#C6B094', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/sneaker-vault.jpg'],
    model_3d_type: 'sneaker',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'aerostride-stealth-carbon-trainer',
    name: 'Stealth Carbon-Plate Studio Trainer',
    brandSlug: 'aerostride-lab',
    department: 'footwear',
    category: 'Sneakers',
    price: 7499,
    original_price: 11499,
    rating: 4.7,
    description: 'Lightweight knitted mesh trainer built for high-intensity studio workouts and sleek all-black street rotation.',
    fabric_care: 'Engineered 3D Knit. Air dry away from direct heat.',
    sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10'],
    colors: [
      { name: 'Obsidian', hex: '#16171B', tone: 'natural', imageIdx: 0 },
      { name: 'Chalk Ivory', hex: '#E6E0D5', tone: 'ivory', imageIdx: 1 },
      { name: 'Sage Mist', hex: '#637165', tone: 'sage', imageIdx: 0 }
    ],
    images: ['/images/activewear-tech.jpg', '/images/sneaker-vault.jpg'],
    model_3d_type: 'sneaker',
    is_trending: 0,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'aerostride-junior-cloud-sneaker',
    name: 'Cloud-Step Organic Canvas Kids Sneaker',
    brandSlug: 'petit-sol',
    department: 'footwear',
    category: 'Sneakers',
    price: 2999,
    original_price: 4499,
    rating: 4.8,
    description: 'Flexible barefoot-inspired gum-sole kids sneaker with extra-soft padded heel and quick-lace comfort.',
    fabric_care: 'Organic Cotton & Natural Rubber. Wipe clean.',
    sizes: ['UK 1', 'UK 2', 'UK 3', 'UK 4', 'UK 5'],
    colors: [
      { name: 'Warm Cream', hex: '#EFEBE2', tone: 'natural', imageIdx: 0 },
      { name: 'Sandstone', hex: '#B99873', tone: 'warm', imageIdx: 1 },
      { name: 'Slate Navy', hex: '#28364E', tone: 'cool', imageIdx: 1 }
    ],
    images: ['/images/kids-studio.jpg', '/images/sneaker-vault.jpg'],
    model_3d_type: 'sneaker',
    is_trending: 0,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 1
  },

  // KIDS (5 items)
  {
    slug: 'petit-sol-sandstone-linen-overshirt',
    name: 'Belgian Flax Linen Junior Overshirt',
    brandSlug: 'petit-sol',
    department: 'kids',
    category: 'Shirts',
    price: 2499,
    original_price: 3499,
    rating: 4.9,
    description: 'Pre-washed ultra-soft linen overshirt tailored for breathable comfort across sunny afternoons and festive dinners.',
    fabric_care: '100% Organic European Flax Linen. Machine wash gentle.',
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-12Y'],
    colors: [{ name: 'Sandstone', hex: '#B99873' }, { name: 'Oatmeal', hex: '#E6DDD0' }],
    images: ['/images/kids-studio.jpg'],
    model_3d_type: 'prism',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 0,
    is_sustainable: 1
  },
  {
    slug: 'petit-sol-ivory-cable-knit-sweater',
    name: 'Combed Cotton Heritage Cable Knit',
    brandSlug: 'petit-sol',
    department: 'kids',
    category: 'Knitwear',
    price: 2199,
    original_price: 3299,
    rating: 4.8,
    description: 'Plush non-itch organic combed cotton jumper with classic braided cable motif and ribbed cuffs.',
    fabric_care: '100% GOTS Organic Cotton. Machine wash cold.',
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-12Y'],
    colors: [
      { name: 'Cream Ivory', hex: '#EAE3D5', tone: 'natural', imageIdx: 0 },
      { name: 'Warm Camel', hex: '#B99873', tone: 'warm', imageIdx: 0 },
      { name: 'Sage Mist', hex: '#6F7D71', tone: 'sage', imageIdx: 0 }
    ],
    images: ['/images/kids-studio.jpg'],
    model_3d_type: 'silk',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'petit-sol-relaxed-linen-trousers',
    name: 'Elasticated Waist Linen Chinos',
    brandSlug: 'petit-sol',
    department: 'kids',
    category: 'Trousers',
    price: 1999,
    original_price: 2999,
    rating: 4.7,
    description: 'Play-tested wide-cut linen trousers with hidden adjustable waist tabs and deep side pockets.',
    fabric_care: '100% Flax Linen. Tumble dry low.',
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-12Y'],
    colors: [
      { name: 'Warm Khaki', hex: '#B39370', tone: 'natural', imageIdx: 0 },
      { name: 'Oatmeal', hex: '#E3DACB', tone: 'ivory', imageIdx: 0 },
      { name: 'Deep Slate', hex: '#343A46', tone: 'cool', imageIdx: 0 }
    ],
    images: ['/images/kids-studio.jpg'],
    model_3d_type: 'prism',
    is_trending: 0,
    is_new: 0,
    is_flash_sale: 1,
    is_sustainable: 1
  },

  // BEAUTY (5 items)
  {
    slug: 'botanica-amber-oud-eau-de-parfum',
    name: 'Santal & Smoked Amber Eau de Parfum (100ml)',
    brandSlug: 'botanica-ritu',
    department: 'beauty',
    category: 'Fragrance',
    price: 5499,
    original_price: 6999,
    rating: 4.9,
    description: 'Sensual fine fragrance opening with Mysore sandalwood, roasted cardamom, and lingering amber resin in frosted glass.',
    fabric_care: '22% Pure Parfum Oil. Vegan & Cruelty-Free. Store away from light.',
    sizes: ['50ml', '100ml'],
    colors: [
      { name: 'Amber Reserve', hex: '#9D5D26', tone: 'natural', imageIdx: 0 },
      { name: 'Smoked Noir Edition', hex: '#2B2420', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/beauty-apothecary.jpg'],
    model_3d_type: 'prism',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 0,
    is_sustainable: 1
  },
  {
    slug: 'botanica-saffron-peptide-barrier-serum',
    name: 'Kashmiri Saffron & Ceramide Glow Serum',
    brandSlug: 'botanica-ritu',
    department: 'beauty',
    category: 'Skincare',
    price: 2899,
    original_price: 3999,
    rating: 4.8,
    description: 'Concentrated botanical elixir pairing bioactive saffron extract, 5% niacinamide, and biomimetic ceramides.',
    fabric_care: 'Dermatologically tested. Fragrance-free ceramic dropper bottle.',
    sizes: ['30ml', '50ml'],
    colors: [
      { name: 'Alabaster Ceramic', hex: '#EDE8DC', tone: 'natural', imageIdx: 0 },
      { name: 'Saffron Gold', hex: '#C8913A', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/beauty-apothecary.jpg'],
    model_3d_type: 'prism',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'botanica-vetiver-body-oil',
    name: 'Wild Vetiver & Rosehip Botanical Body Oil',
    brandSlug: 'botanica-ritu',
    department: 'beauty',
    category: 'Skincare',
    price: 2299,
    original_price: 3299,
    rating: 4.7,
    description: 'Fast-absorbing cold-pressed dry oil leaving skin luminous with earthy vetiver and neroli notes.',
    fabric_care: '100% Cold-Pressed Botanical Oils. Glass bottle recyclable.',
    sizes: ['100ml'],
    colors: [
      { name: 'Golden Amber', hex: '#B97832', tone: 'natural', imageIdx: 0 },
      { name: 'Botanical Sage', hex: '#6F7D71', tone: 'sage', imageIdx: 0 }
    ],
    images: ['/images/beauty-apothecary.jpg'],
    model_3d_type: 'prism',
    is_trending: 0,
    is_new: 0,
    is_flash_sale: 1,
    is_sustainable: 1
  },

  // ACCESSORIES (5 items)
  {
    slug: 'chrono-velo-midnight-chronograph',
    name: 'Nocturne Matte Titanium Automatic Watch',
    brandSlug: 'chrono-velo',
    department: 'accessories',
    category: 'Watches',
    price: 27999,
    original_price: 35999,
    rating: 4.9,
    description: 'Architectural 40mm timepiece with luminous champagne indices, integrated links, and 72-hour power reserve.',
    fabric_care: '5ATM Water Resistance. 5-year international atelier warranty.',
    sizes: ['40mm'],
    colors: [
      { name: 'Obsidian / Gold', hex: '#1E1F24', tone: 'natural', imageIdx: 0 },
      { name: 'Gunmetal Slate', hex: '#545A66', tone: 'cool', imageIdx: 0 },
      { name: 'Champagne Bronze', hex: '#A88450', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/watch-luxe.jpg'],
    model_3d_type: 'watch',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 0,
    is_sustainable: 0
  },
  {
    slug: 'maison-noir-structured-daily-tote',
    name: 'Sculpted Pebble Leather Atelier Tote',
    brandSlug: 'maison-noir',
    department: 'accessories',
    category: 'Handbags',
    price: 17999,
    original_price: 24999,
    rating: 4.9,
    description: 'Structured daily carryall in drum-dyed calfskin with signature brushed gold sculptural lock and protective feet.',
    fabric_care: '100% Full-Grain Leather. Condition quarterly.',
    sizes: ['Medium', 'Large'],
    colors: [
      { name: 'Obsidian', hex: '#141418', tone: 'natural', imageIdx: 0 },
      { name: 'Burnished Cognac', hex: '#865232', tone: 'warm', imageIdx: 0 },
      { name: 'Alabaster Stone', hex: '#DCD5C8', tone: 'ivory', imageIdx: 0 }
    ],
    images: ['/images/luxe-bag.jpg'],
    model_3d_type: 'tote',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 0
  },
  {
    slug: 'optica-solaire-sculpted-sunglasses',
    name: 'Mazzucchelli Acetate Navigator Frames',
    brandSlug: 'optica-solaire',
    department: 'accessories',
    category: 'Eyewear',
    price: 7999,
    original_price: 11499,
    rating: 4.8,
    description: 'Bold architectural navigator silhouette with subtle gradient smoke lenses and gold bridge inlay.',
    fabric_care: 'Plant-based Italian acetate. Hard leather case included.',
    sizes: ['52mm', '54mm'],
    colors: [
      { name: 'Black / Champagne', hex: '#1C1C1F', tone: 'natural', imageIdx: 0 },
      { name: 'Amber Tortoise', hex: '#8C5832', tone: 'warm', imageIdx: 0 },
      { name: 'Cool Graphite', hex: '#4B525E', tone: 'cool', imageIdx: 0 }
    ],
    images: ['/images/sunglasses-noir.jpg'],
    model_3d_type: 'prism',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 1
  },

  // ACTIVEWEAR (4 items)
  {
    slug: 'kinetic-sage-compression-leggings',
    name: 'AeroWeave Contoured Studio Leggings',
    brandSlug: 'kinetic-form',
    department: 'activewear',
    category: 'Activewear',
    price: 3199,
    original_price: 4699,
    rating: 4.8,
    description: 'Zero-seam sculpted high-rise studio leggings with micro-rib compression zones and sweat-wicking finish.',
    fabric_care: 'Recycled Polyamide Knit. Machine wash cold, do not soften.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Charcoal / Sage', hex: '#3B423D', tone: 'natural', imageIdx: 0 },
      { name: 'Obsidian Noir', hex: '#18181C', tone: 'obsidian', imageIdx: 0 },
      { name: 'Stone Slate', hex: '#636A73', tone: 'cool', imageIdx: 0 }
    ],
    images: ['/images/activewear-tech.jpg'],
    model_3d_type: 'prism',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'kinetic-sage-wind-track-jacket',
    name: 'Kinetic Track Shell Zip Jacket',
    brandSlug: 'kinetic-form',
    department: 'activewear',
    category: 'Activewear',
    price: 4299,
    original_price: 6299,
    rating: 4.7,
    description: 'Featherweight breathable outer layer with articulated elbows and laser-cut ventilation.',
    fabric_care: 'Recycled Ripstop Stretch. Cold gentle wash.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Sage Mist', hex: '#7D8B7E', tone: 'natural', imageIdx: 0 },
      { name: 'Matte Obsidian', hex: '#1A1B20', tone: 'obsidian', imageIdx: 0 },
      { name: 'Warm Sand', hex: '#B9AA96', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/activewear-tech.jpg'],
    model_3d_type: 'prism',
    is_trending: 0,
    is_new: 1,
    is_flash_sale: 0,
    is_sustainable: 1
  },

  // HOME & LIVING (4 items)
  {
    slug: 'terra-kiln-wabi-stoneware-vase',
    name: 'Hand-Thrown Two-Tone Stoneware Amphora',
    brandSlug: 'terra-kiln',
    department: 'home-living',
    category: 'Decor',
    price: 3499,
    original_price: 4999,
    rating: 4.9,
    description: 'Wheel-thrown raw volcanic clay vase glazed in matte alabaster and espresso slip for minimalist interiors.',
    fabric_care: '100% High-Fired Stoneware. Watertight interior glaze.',
    sizes: ['28cm Tall'],
    colors: [
      { name: 'Alabaster / Clay', hex: '#D8D0C3', tone: 'natural', imageIdx: 0 },
      { name: 'Smoked Charcoal', hex: '#2D2C30', tone: 'obsidian', imageIdx: 0 },
      { name: 'Terracotta Kiln', hex: '#A5634A', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/home-ceramics.jpg'],
    model_3d_type: 'prism',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 0,
    is_sustainable: 1
  },
  {
    slug: 'terra-kiln-belgian-linen-throw',
    name: 'Heavyweight Belgian Oatmeal Linen Throw',
    brandSlug: 'terra-kiln',
    department: 'home-living',
    category: 'Textiles',
    price: 4299,
    original_price: 5999,
    rating: 4.8,
    description: 'Stonewashed 420gsm pure flax throw blanket finished with artisan eyelash fringe for effortless tactile warmth.',
    fabric_care: '100% Belgian Flax Linen. Machine wash cool; soften naturally.',
    sizes: ['150 x 210 cm'],
    colors: [
      { name: 'Natural Oatmeal', hex: '#D7CEC0', tone: 'natural', imageIdx: 0 },
      { name: 'Warm Terracotta', hex: '#B56B54', tone: 'warm', imageIdx: 0 },
      { name: 'Charcoal Flax', hex: '#3A3A40', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/home-ceramics.jpg'],
    model_3d_type: 'silk',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'terra-kiln-ceramic-diffuser-set',
    name: 'Travertine Studio Fragrance & Ceramic Vessel',
    brandSlug: 'terra-kiln',
    department: 'home-living',
    category: 'Decor',
    price: 2799,
    original_price: 3999,
    rating: 4.7,
    description: 'Paired cedarwood botanical scent oil and hand-finished ceramic holder evoking sunlit architectural ateliers.',
    fabric_care: 'Refillable ceramic vessel & soy botanical blend.',
    sizes: ['Set of 2'],
    colors: [
      { name: 'Sandstone', hex: '#CFC5B4', tone: 'natural', imageIdx: 0 },
      { name: 'Smoked Amber', hex: '#8A5226', tone: 'warm', imageIdx: 1 }
    ],
    images: ['/images/beauty-apothecary.jpg', '/images/home-ceramics.jpg'],
    model_3d_type: 'prism',
    is_trending: 0,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 1
  },

  // EXTRA FLASH DROP & VARIANT PIECES TO ENRICH ALL 38 PAGES (12 more = 54 total or ~48 rich curated items)
  {
    slug: 'kronos-midnight-tailored-trousers',
    name: 'Pleated Obsidian Virgin Wool Trousers',
    brandSlug: 'kronos-atelier',
    department: 'men',
    category: 'Trousers',
    price: 5499,
    original_price: 8999,
    rating: 4.8,
    description: 'Double-pleated tailored wool trousers with side adjusters and crisp full-length drape.',
    fabric_care: '100% Italian Virgin Wool. Dry clean only.',
    sizes: ['30', '32', '34', '36'],
    colors: [
      { name: 'Obsidian', hex: '#15161A', tone: 'natural', imageIdx: 0 },
      { name: 'Charcoal Slate', hex: '#3B3D44', tone: 'cool', imageIdx: 1 }
    ],
    images: ['/images/hero-runway.jpg', '/images/mens-editorial.jpg'],
    model_3d_type: 'prism',
    is_trending: 0,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'aurelia-sculpted-silk-blouse',
    name: 'Draped Champagne Silk Atelier Shirt',
    brandSlug: 'aurelia-soie',
    department: 'women',
    category: 'Shirts',
    price: 6299,
    original_price: 9999,
    rating: 4.8,
    description: 'Relaxed silk satin button-down featuring French seams, elongated cuffs, and hidden placket.',
    fabric_care: '100% Mulberry Silk. Hand wash cold or dry clean.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Champagne', hex: '#D8C3A4', tone: 'natural', imageIdx: 0 },
      { name: 'Warm Gold', hex: '#C8A96A', tone: 'warm', imageIdx: 1 },
      { name: 'Midnight Silk', hex: '#191920', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/hero-runway.jpg', '/images/womens-editorial.jpg'],
    model_3d_type: 'silk',
    is_trending: 1,
    is_new: 0,
    is_flash_sale: 1,
    is_sustainable: 0
  },
  {
    slug: 'aerostride-bronze-edition-high',
    name: 'Apex Bronze-Trim Collector Runner',
    brandSlug: 'aerostride-lab',
    department: 'footwear',
    category: 'Sneakers',
    price: 9499,
    original_price: 14999,
    rating: 4.9,
    description: 'Limited-edition sculpted trainer combining full-grain cream leather and anodized champagne-bronze chassis.',
    fabric_care: 'Italian Calfskin & Sculpted TPU. Wipe with damp cloth.',
    sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10'],
    colors: [
      { name: 'Cream / Bronze', hex: '#DFD8C8', tone: 'natural', imageIdx: 0 },
      { name: 'Obsidian Carbon', hex: '#1A1B20', tone: 'obsidian', imageIdx: 0 },
      { name: 'Warm Sand', hex: '#B99873', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/sneaker-vault.jpg'],
    model_3d_type: 'sneaker',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'maison-noir-bridle-crossbody',
    name: 'Sculpted Brass Lock Mini Crossbody',
    brandSlug: 'maison-noir',
    department: 'accessories',
    category: 'Handbags',
    price: 13999,
    original_price: 19999,
    rating: 4.8,
    description: 'Everyday structured crossbody bag in matte pebbled leather with distinctive faceted brass closure.',
    fabric_care: '100% Pebbled Calfskin. Store upright stuffed with tissue.',
    sizes: ['One Size'],
    colors: [
      { name: 'Noir', hex: '#141418', tone: 'natural', imageIdx: 0 },
      { name: 'Cognac Tan', hex: '#7A4B2C', tone: 'warm', imageIdx: 0 },
      { name: 'Stone Ivory', hex: '#DCD5C8', tone: 'ivory', imageIdx: 0 }
    ],
    images: ['/images/luxe-bag.jpg'],
    model_3d_type: 'tote',
    is_trending: 0,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 0
  },
  {
    slug: 'kaveri-heritage-linen-wrap',
    name: 'Woven Khadi & Gold Zari Shawl',
    brandSlug: 'kaveri-loom',
    department: 'indie',
    category: 'Ethnic',
    price: 4599,
    original_price: 7499,
    rating: 4.9,
    description: 'Generously proportioned artisanal wrap balancing natural khadi texture with luminous gold borders.',
    fabric_care: '80% Khadi Cotton, 20% Silk Zari. Dry clean recommended.',
    sizes: ['Free Size'],
    colors: [
      { name: 'Ivory / Gold', hex: '#EAE1CF', tone: 'natural', imageIdx: 0 },
      { name: 'Terracotta Zari', hex: '#B56B54', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/indie-loom.jpg'],
    model_3d_type: 'silk',
    is_trending: 1,
    is_new: 0,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'optica-solaire-obsidian-square',
    name: 'Architectural Obsidian Polarized Frames',
    brandSlug: 'optica-solaire',
    department: 'accessories',
    category: 'Eyewear',
    price: 6499,
    original_price: 10999,
    rating: 4.7,
    description: 'Bold geometric acetate sunglasses featuring gold core-wire temples and anti-glare mineral lenses.',
    fabric_care: 'Italian Acetate. Clean with supplied optical cloth.',
    sizes: ['53mm'],
    colors: [
      { name: 'Obsidian', hex: '#141418', tone: 'natural', imageIdx: 0 },
      { name: 'Cognac Amber', hex: '#8A542E', tone: 'warm', imageIdx: 0 }
    ],
    images: ['/images/sunglasses-noir.jpg'],
    model_3d_type: 'prism',
    is_trending: 0,
    is_new: 0,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'botanica-amber-discovery-coffret',
    name: 'Atelier Botanical Scent & Serum Duo',
    brandSlug: 'botanica-ritu',
    department: 'beauty',
    category: 'Fragrance',
    price: 6999,
    original_price: 9499,
    rating: 4.9,
    description: 'Gift-ready pairing of our signature Santal Amber Eau de Parfum and Saffron Ceramide Glow Elixir.',
    fabric_care: 'Vegan, paraben-free botanical formulations.',
    sizes: ['Duo Set'],
    colors: [
      { name: 'Amber / Ceramic', hex: '#A9672B', tone: 'natural', imageIdx: 0 },
      { name: 'Noir Reserve', hex: '#262426', tone: 'obsidian', imageIdx: 0 }
    ],
    images: ['/images/beauty-apothecary.jpg'],
    model_3d_type: 'prism',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 1
  },
  {
    slug: 'petit-sol-weekend-capsule-set',
    name: 'Organic Linen & Knit 2-Piece Capsule',
    brandSlug: 'petit-sol',
    department: 'kids',
    category: 'Shirts',
    price: 3699,
    original_price: 5499,
    rating: 4.9,
    description: 'Coordinated sandstone Belgian linen shirt layered over cream organic cotton knit sweater.',
    fabric_care: '100% Organic Flax & Cotton. Machine wash 30°C.',
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-12Y'],
    colors: [
      { name: 'Sandstone / Cream', hex: '#C2A37E', tone: 'natural', imageIdx: 0 },
      { name: 'Sage / Cream', hex: '#6F7D71', tone: 'sage', imageIdx: 0 },
      { name: 'Slate / Ivory', hex: '#434C5C', tone: 'cool', imageIdx: 0 }
    ],
    images: ['/images/kids-studio.jpg'],
    model_3d_type: 'prism',
    is_trending: 1,
    is_new: 1,
    is_flash_sale: 1,
    is_sustainable: 1
  }
];

const COUPONS = [
  {
    code: 'VELOURA20',
    description: '20% off sitewide up to ₹3,000 on orders above ₹2,999',
    discount_type: 'percent',
    discount_value: 20,
    min_order: 2999,
    max_discount: 3000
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
    description: '15% welcome reward up to ₹2,000 on orders above ₹1,999',
    discount_type: 'percent',
    discount_value: 15,
    min_order: 1999,
    max_discount: 2000
  },
  {
    code: 'INDIE10',
    description: '10% artisan craft appreciation off orders above ₹1,499',
    discount_type: 'percent',
    discount_value: 10,
    min_order: 1499,
    max_discount: 1500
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
          slug, name, brand_id, department, category, price, original_price, discount_percent,
          rating, review_count, description, fabric_care, sizes_json, colors_json, images_json,
          model_3d_type, stock, is_trending, is_new, is_flash_sale, is_sustainable
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(slug) DO UPDATE SET
          colors_json = excluded.colors_json,
          images_json = excluded.images_json`,
        [
          p.slug,
          p.name,
          brandId,
          p.department,
          p.category,
          p.price,
          p.original_price,
          discount,
          p.rating,
          3,
          p.description,
          p.fabric_care,
          JSON.stringify(p.sizes),
          JSON.stringify(p.colors),
          JSON.stringify(p.images),
          p.model_3d_type,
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
        `INSERT OR IGNORE INTO coupons (code, description, discount_type, discount_value, min_order, max_discount, is_active)
         VALUES (?, ?, ?, ?, ?, ?, 1)`,
        [c.code, c.description, c.discount_type, c.discount_value, c.min_order, c.max_discount]
      );
    }

    // Seed demo member account
    const existingDemo = queryGet('SELECT id FROM users WHERE email = ?', ['demo@veloura.in']);
    let demoUserId = existingDemo?.id;
    if (!demoUserId) {
      const demoInsert = execute(
        `INSERT INTO users (full_name, email, phone, password_hash, style_preference, loyalty_points, tier)
         VALUES (?, ?, ?, ?, ?, 1450, 'Champagne Gold')`,
        ['Aarav Mehta', 'demo@veloura.in', '+91 98201 44510', hashPassword('Veloura@2026'), 'Architectural Luxury']
      );
      demoUserId = Number(demoInsert.lastInsertRowid);

      execute(
        `INSERT INTO addresses (user_id, label, recipient_name, phone, line1, line2, city, state, pincode, is_default)
         VALUES (?, 'Atelier Loft', 'Aarav Mehta', '+91 98201 44510', '402 Horizon Crest, Pali Hill', 'Bandra West', 'Mumbai', 'Maharashtra', '400050', 1)`,
        [demoUserId]
      );

      // Seed 2 realistic historical orders for tracking & account history
      const firstProd = queryGet('SELECT p.*, b.name AS brand_name FROM products p JOIN brands b ON b.id = p.brand_id WHERE p.slug = ?', [
        'aerostride-vanguard-ivory-bronze-sneaker'
      ]);
      const secondProd = queryGet('SELECT p.*, b.name AS brand_name FROM products p JOIN brands b ON b.id = p.brand_id WHERE p.slug = ?', [
        'kronos-obsidian-double-breasted-blazer'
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

      if (firstProd) {
        const o1 = execute(
          `INSERT INTO orders (
            order_number, user_id, email, shipping_address_json, payment_method,
            subtotal, discount_amount, coupon_code, shipping_fee, tax_amount, total_amount, status
          ) VALUES ('VLR-2026-10482', ?, 'demo@veloura.in', ?, 'UPI', 8999, 500, 'LUXE500', 0, 425, 8924, 'Shipped')`,
          [demoUserId, addrJson]
        );
        execute(
          `INSERT INTO order_items (order_id, product_id, product_name, product_image, brand_name, selected_size, selected_color, unit_price, quantity)
           VALUES (?, ?, ?, ?, ?, 'UK 9', 'Ivory / Bronze', ?, 1)`,
          [Number(o1.lastInsertRowid), firstProd.id, firstProd.name, '/images/sneaker-vault.jpg', firstProd.brand_name, firstProd.price]
        );
      }

      if (secondProd) {
        const o2 = execute(
          `INSERT INTO orders (
            order_number, user_id, email, shipping_address_json, payment_method,
            subtotal, discount_amount, coupon_code, shipping_fee, tax_amount, total_amount, status
          ) VALUES ('VLR-2026-09841', ?, 'demo@veloura.in', ?, 'Credit Card', 11999, 2400, 'VELOURA20', 0, 480, 10079, 'Delivered')`,
          [demoUserId, addrJson]
        );
        execute(
          `INSERT INTO order_items (order_id, product_id, product_name, product_image, brand_name, selected_size, selected_color, unit_price, quantity)
           VALUES (?, ?, ?, ?, ?, '40', 'Obsidian', ?, 1)`,
          [Number(o2.lastInsertRowid), secondProd.id, secondProd.name, '/images/mens-editorial.jpg', secondProd.brand_name, secondProd.price]
        );
      }
    }

    // Ensure sample reviews exist for products
    const reviewCount = queryGet('SELECT COUNT(*) AS cnt FROM reviews')?.cnt || 0;
    if (reviewCount === 0) {
      const sampleAuthors = [
        ['Riya Kapoor', 5, 'Gallery-grade fabric & impeccable drape', 'Surpasses typical online fashion platforms—stitching, packaging, and silhouette fit true to editorial measurements.'],
        ['Vikramaditya Rao', 5, 'Even better in person', 'The finish and weight feel unmistakably luxury. Arrived in 48 hours in a protective garment wrap.'],
        ['Meera Nair', 4, 'Refined minimal aesthetic', 'Gorgeous color depth and breathable feel. Worth every rupee during the atelier drop.']
      ];
      const allProds = PRODUCTS.map((p) => queryGet('SELECT id FROM products WHERE slug = ?', [p.slug])).filter(Boolean);
      for (const prod of allProds) {
        for (const [author, rating, title, comment] of sampleAuthors) {
          execute(
            'INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified_purchase) VALUES (?, ?, ?, ?, ?, ?, 1)',
            [prod.id, demoUserId, author, rating, title, comment]
          );
        }
      }
    }
  });

  console.log('VÉLOURA SQLite database seeded successfully.');
}

// Allow running directly via `node db/seed.js`
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  seedDatabase();
}
