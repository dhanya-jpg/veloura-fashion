import { useEffect, useState } from 'react';
import { Flame, Sparkles, Leaf, Ruler } from 'lucide-react';
import { CatalogExperience } from '../components/product/CatalogExperience.jsx';

export function ShopAllPage() {
  return (
    <CatalogExperience
      title="The Complete VÉLOURA Archive"
      subtitle="Explore every couture coat, Japanese selvedge denim piece, sculpted sneaker, handloom drape, and luxury object across all 12 design houses."
      badge="FULL CATALOG"
      heroImage="/images/hero-runway.jpg"
      highlights={['12 Curated Houses', 'Express 48h Dispatch', 'Live Colorway Switcher']}
    />
  );
}

export function MenPage() {
  return (
    <CatalogExperience
      title="Men’s Tailoring & Street Archive"
      subtitle="Double-breasted Italian virgin wool blazers, 14oz Okayama raw selvedge denim, and precision merino layering engineered for sharp silhouettes."
      badge="MEN’S ATELIER"
      heroImage="/images/mens-editorial.jpg"
      presetFilters={{ department: 'men' }}
      highlights={['Virgin Merino', 'Selvedge Denim', 'Technical Shells']}
    />
  );
}

export function WomenPage() {
  return (
    <CatalogExperience
      title="Women’s Couture & Fluid Silk"
      subtitle="Bias-cut 22-momme mulberry silk gowns, belted runway trenches, handspun khadi tailoring, and sculpted studio sets."
      badge="WOMEN’S COUTURE"
      heroImage="/images/womens-editorial.jpg"
      presetFilters={{ department: 'women' }}
      highlights={['Mulberry Silk', 'Bias-Cut Silhouettes', 'Modern Ethnic Fusion']}
    />
  );
}

export function KidsPage() {
  return (
    <CatalogExperience
      title="Kids & Junior Organic Studio"
      subtitle="Breathable Belgian flax linen overshirts, zero-itch combed cotton cable knits, and flexible cloud-step playground footwear."
      badge="PETIT SOL JUNIOR"
      heroImage="/images/kids-studio.jpg"
      presetFilters={{ department: 'kids' }}
      highlights={['GOTS Organic Cotton', 'Adjustable Waistbands', 'Ages 4–12Y']}
    />
  );
}

export function LuxePage() {
  return (
    <CatalogExperience
      title="VÉLOURA LUXE Sanctuary"
      subtitle="Limited-release collector handbags, Grade-5 titanium skeleton watches, hand-beveled acetate eyewear, and pure cashmere outerwear."
      badge="COLLECTOR COUTURE"
      heroImage="/images/luxe-bag.jpg"
      darkHero
      presetFilters={{ department: 'luxe' }}
      highlights={['Numbered Pieces', 'Certified Authenticity', 'Concierge Packaging']}
    />
  );
}

export function IndiePage() {
  return (
    <CatalogExperience
      title="INDIE & Artisan Handloom"
      subtitle="Celebrating master weavers across Varanasi, Jaipur, and Assam—hand-spun khadi, tissue zari sarees, and cruelty-free Eri peace silk."
      badge="ARTISAN HERITAGE"
      heroImage="/images/indie-loom.jpg"
      presetFilters={{ department: 'indie', sustainable: true }}
      highlights={['140+ Hours Loomed', 'Natural Botanical Dyes', 'Direct Artisan Support']}
    />
  );
}

export function HomeLivingPage() {
  return (
    <CatalogExperience
      title="Home, Stoneware & Living"
      subtitle="Hand-thrown raw ceramic amphoras, 420gsm stonewashed Belgian linen throws, and cedarwood studio vessel diffusers."
      badge="ARCHITECTURAL LIVING"
      heroImage="/images/home-ceramics.jpg"
      presetFilters={{ department: 'home-living' }}
      highlights={['High-Fired Stoneware', 'Belgian Flax Linen', 'Small-Batch Ceramic']}
    />
  );
}

export function FootwearPage() {
  const [selectedUk, setSelectedUk] = useState('all');
  return (
    <CatalogExperience
      title="Footwear & Sneaker Vault"
      subtitle="Sculpted Italian calfskin runners, carbon-plate trainers, and organic junior court sneakers built on dual-density kinetic soles."
      badge="FOOTWEAR VAULT"
      heroImage="/images/sneaker-vault.jpg"
      presetFilters={{ department: 'footwear', size: selectedUk }}
      highlights={['Italian Calfskin', 'Bio-EVA Cushion', 'Live Colorway Previews']}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="surface-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
            <Ruler className="w-4 h-4 text-[#C8A96A]" /> Quick UK Size Filter:
          </div>
          <div className="flex flex-wrap gap-2">
            {['all', 'UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'].map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setSelectedUk(sz)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                  selectedUk === sz
                    ? 'bg-[#0D0D10] text-white dark:bg-[#FAF9F6] dark:text-[#0D0D10] border-transparent'
                    : 'border-black/15 dark:border-white/15'
                }`}
              >
                {sz === 'all' ? 'All Sizes' : sz}
              </button>
            ))}
          </div>
        </div>
      </div>
    </CatalogExperience>
  );
}

export function BeautyPage() {
  return (
    <CatalogExperience
      title="Beauty, Fragrance & Apothecary"
      subtitle="Cold-pressed Himalayan botanical elixirs, Kashmiri saffron barrier serums, and smoked sandalwood Eau de Parfum crafted in small batches."
      badge="CLEAN APOTHECARY"
      heroImage="/images/beauty-apothecary.jpg"
      presetFilters={{ department: 'beauty' }}
      highlights={['Vegan Formulas', 'Dermatologically Tested', '22% Parfum Oils']}
    />
  );
}

export function AccessoriesPage() {
  return (
    <CatalogExperience
      title="Watches, Leather Bags & Eyewear"
      subtitle="Mechanical titanium chronographs, full-grain structured handbags, and polarized Mazzucchelli acetate sunglasses."
      badge="FINE OBJECTS"
      heroImage="/images/watch-luxe.jpg"
      presetFilters={{ department: 'accessories' }}
      highlights={['Sapphire Crystal', 'Full-Grain Calfskin', 'UV400 Polarized']}
    />
  );
}

export function ActivewearPage() {
  return (
    <CatalogExperience
      title="Performance & Kinetic Athleisure"
      subtitle="Seamless recycled-nylon compression co-ords and perforated stretch wind shells designed for studio training and urban transit."
      badge="KINETIC FORM"
      heroImage="/images/activewear-tech.jpg"
      presetFilters={{ department: 'activewear' }}
      highlights={['4-Way Stretch', 'Zero-Seam Compression', 'Recycled Polyamide']}
    />
  );
}

export function NewArrivalsPage() {
  return (
    <CatalogExperience
      title="Just Dropped — Season 2026"
      subtitle="Fresh off the Milan and Jaipur studio floors. Be first to claim newly landed outerwear, watches, and limited sneakers."
      badge="NEW ARRIVALS"
      heroImage="/images/denim-jacket.jpg"
      presetFilters={{ isNew: true, sort: 'newest' }}
      highlights={['Fresh Runway Drops', 'Limited Quantities', 'Early Insider Access']}
    />
  );
}

export function TrendingPage() {
  return (
    <CatalogExperience
      title="Trending & Most Coveted"
      subtitle="The top-rated, most wishlisted silhouettes dominating VÉLOURA right now."
      badge="TRENDING EDIT"
      heroImage="/images/sunglasses-noir.jpg"
      presetFilters={{ trending: true, sort: 'rating' }}
      highlights={['4.8★+ Community Favorite', 'Editor Picks', 'Fast Moving Stock']}
    />
  );
}

export function FlashSalePage() {
  const [secs, setSecs] = useState(14400);
  useEffect(() => {
    const t = setInterval(() => setSecs((v) => (v > 0 ? v - 1 : 14400)), 1000);
    return () => clearInterval(t);
  }, []);
  const hh = String(Math.floor(secs / 3600)).padStart(2, '0');
  const mm = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');

  return (
    <CatalogExperience
      title="Flash Drop Arena — Up to 40% Off"
      subtitle="Time-boxed markdowns on curated archive pieces. Pair with code VELOURA20 or LUXE500 at checkout for stacked savings."
      badge="LIVE FLASH SALE"
      heroImage="/images/sneaker-vault.jpg"
      darkHero
      presetFilters={{ flash: true, sort: 'discount' }}
      highlights={['Extra 20% Off w/ VELOURA20', 'Limited Vault Stock', 'Instant Bag Savings']}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="rounded-2xl bg-gradient-to-r from-[#E24E3B] to-[#C8A96A] text-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-sm font-bold uppercase tracking-wider">
            <Flame className="w-5 h-5 fill-current" /> Flash Drop Window Active
          </div>
          <div className="font-mono text-lg font-bold tracking-widest">
            {hh} : {mm} : {ss}
          </div>
        </div>
      </div>
    </CatalogExperience>
  );
}

export function SustainabilityPage() {
  return (
    <CatalogExperience
      title="Conscious Craft & Sustainability"
      subtitle="Every piece below meets strict material provenance standards: handspun khadi, ZQ merino, Belgian flax, or GRS-certified recycled technical knits."
      badge="ETHICAL ARCHIVE"
      heroImage="/images/indie-loom.jpg"
      presetFilters={{ sustainable: true }}
      highlights={['100% Traceable Mills', 'Waterless Dye Processes', 'Zero Virgin Plastic Packaging']}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { metric: '68%', label: 'Lower Carbon Footprint via Regional Looms' },
            { metric: '14,200L', label: 'Water Saved Per Artisan Denim Batch' },
            { metric: '100%', label: 'Plastic-Free FSC Recycled Garment Boxes' }
          ].map((stat) => (
            <div key={stat.label} className="surface-card rounded-2xl p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Leaf className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.metric}</p>
                <p className="text-xs opacity-70">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </CatalogExperience>
  );
}
