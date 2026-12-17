import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Sparkles, Flame, ShieldCheck, Compass, Layers } from 'lucide-react';
import { motion } from 'framer-motion';
import { apiFetch } from '../utils/api.js';
import { Tilt3DCard } from '../components/3d/Tilt3DCard.jsx';
import { ParallaxBand, ScrollReveal } from '../components/motion/SmoothScrollProvider.jsx';
import { ProductCard } from '../components/product/ProductCard.jsx';

const EDITORIAL_DEPARTMENTS = [
  { name: 'Men’s Atelier', to: '/men', image: '/images/mens-editorial.jpg', tag: 'Tailoring & Raw Denim' },
  { name: 'Women’s Couture', to: '/women', image: '/images/womens-editorial.jpg', tag: 'Liquid Silk & Trenches' },
  { name: 'VÉLOURA LUXE', to: '/luxe', image: '/images/luxe-bag.jpg', tag: 'Obsidian & Gold Archive' },
  { name: 'INDIE Handloom', to: '/indie', image: '/images/indie-loom.jpg', tag: 'Varanasi & Khadi Craft' },
  { name: 'Footwear Vault', to: '/footwear', image: '/images/sneaker-vault.jpg', tag: 'Sculpted Calfskin Runners' },
  { name: 'Watches & Eyewear', to: '/accessories', image: '/images/watch-luxe.jpg', tag: 'Titanium Horology' },
  { name: 'Beauty Apothecary', to: '/beauty', image: '/images/beauty-apothecary.jpg', tag: 'Saffron & Oud Elixirs' },
  { name: 'Home & Living', to: '/home-living', image: '/images/home-ceramics.jpg', tag: 'Stoneware & Belgian Flax' }
];

function useFlashCountdown() {
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 42 * 60 + 19);
  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 5 * 3600));
    }, 1000);
    return () => clearInterval(id);
  }, []);
  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  return `${hrs}H : ${mins}M : ${secs}S`;
}

export function HomePage() {
  const [trending, setTrending] = useState([]);
  const [flashDeals, setFlashDeals] = useState([]);
  const [brands, setBrands] = useState([]);
  const countdown = useFlashCountdown();

  useEffect(() => {
    apiFetch('/api/products?trending=1&limit=8').then((d) => setTrending(d.products || []));
    apiFetch('/api/products?flash=1&limit=4').then((d) => setFlashDeals(d.products || []));
    apiFetch('/api/brands').then((d) => setBrands((d.brands || []).slice(0, 6)));
  }, []);

  return (
    <div className="overflow-hidden">
      {/* 1. Refined Editorial Runway Hero */}
      <section className="relative min-h-[82vh] lg:min-h-[88vh] flex items-center bg-[#0D0D10] text-[#FAF9F6] overflow-hidden">
        <div className="absolute inset-0 opacity-35">
          <img src="/images/hero-runway.jpg" alt="Runway campaign" className="w-full h-full object-cover object-center" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D10] via-[#0D0D10]/85 to-[#0D0D10]/45" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0D0D10] to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid lg:grid-cols-12 gap-10 items-center w-full">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#C8A96A]/45 bg-[#C8A96A]/10 text-[#C8A96A] text-[11px] font-semibold tracking-[0.22em] uppercase">
              <Sparkles className="w-3.5 h-3.5" /> Autumn / Winter Runway 2026
            </div>

            <h1 className="editorial-title text-5xl sm:text-6xl xl:text-7xl font-semibold leading-[0.98] tracking-tight">
              Tailored Couture. <br />
              <span className="italic text-[#C8A96A]">Unrivaled Craft.</span>
            </h1>

            <p className="text-sm sm:text-base text-white/75 max-w-xl leading-relaxed">
              Step beyond crowded fashion marketplaces. Explore Milanese outerwear, Varanasi tissue handlooms, and calfskin trainers curated inside a serene, editorial gallery with real-time colorway previews.
            </p>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to="/shop"
                className="px-7 py-4 rounded-2xl bg-[#FAF9F6] text-[#0D0D10] text-xs font-bold uppercase tracking-[0.18em] inline-flex items-center gap-2 hover:bg-[#C8A96A] transition-colors shadow-gold"
              >
                Explore Full Archive <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/lookbook"
                className="px-7 py-4 rounded-2xl border border-white/25 text-white text-xs font-bold uppercase tracking-[0.18em] inline-flex items-center gap-2 hover:border-[#C8A96A] hover:text-[#C8A96A] transition-colors"
              >
                <BookOpen className="w-4 h-4 text-[#C8A96A]" /> Runway Lookbook
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 max-w-md">
              <div>
                <p className="text-2xl font-bold text-[#C8A96A]">12+</p>
                <p className="text-[11px] uppercase tracking-wider text-white/60">Design Houses</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#C8A96A]">48</p>
                <p className="text-[11px] uppercase tracking-wider text-white/60">Curated Pieces</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#C8A96A]">48h</p>
                <p className="text-[11px] uppercase tracking-wider text-white/60">Express Dispatch</p>
              </div>
            </div>
          </motion.div>

          {/* Right: Elevated Dual Editorial Campaign Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.1 }}
            className="lg:col-span-6 grid grid-cols-2 gap-4 sm:gap-6 items-center"
          >
            <Tilt3DCard maxTilt={6} className="rounded-3xl overflow-hidden shadow-2xl border border-white/15">
              <Link
                to="/product/aurelia-champagne-asymmetric-silk-gown"
                data-cursor-label="SHOP"
                className="block relative aspect-[3/4] group"
              >
                <img
                  src="/images/womens-editorial.jpg"
                  alt="Champagne Silk Couture Gown"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute inset-x-4 bottom-4 text-white">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C8A96A]">Look 01 • Couture</span>
                  <p className="editorial-title text-lg sm:text-xl font-semibold leading-tight mt-0.5">
                    Solstice Silk Gown
                  </p>
                  <p className="text-xs text-white/80 tabular-nums mt-0.5">₹15,999</p>
                </div>
              </Link>
            </Tilt3DCard>

            <Tilt3DCard maxTilt={6} className="rounded-3xl overflow-hidden shadow-2xl border border-white/15 translate-y-4 sm:translate-y-8">
              <Link
                to="/product/kronos-obsidian-double-breasted-blazer"
                data-cursor-label="SHOP"
                className="block relative aspect-[3/4] group"
              >
                <img
                  src="/images/mens-editorial.jpg"
                  alt="Obsidian Double-Breasted Merino Blazer"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute inset-x-4 bottom-4 text-white">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C8A96A]">Look 02 • Tailoring</span>
                  <p className="editorial-title text-lg sm:text-xl font-semibold leading-tight mt-0.5">
                    Obsidian Merino Blazer
                  </p>
                  <p className="text-xs text-white/80 tabular-nums mt-0.5">₹11,999</p>
                </div>
              </Link>
            </Tilt3DCard>
          </motion.div>
        </div>
      </section>

      {/* 2. Kinetic Marquee Strip */}
      <div className="bg-[#C8A96A] text-[#0D0D10] py-3 overflow-hidden border-y border-black/15">
        <div className="animate-marquee gap-10 text-xs font-bold uppercase tracking-[0.24em]">
          {Array.from({ length: 4 }).map((_, i) => (
            <span key={i} className="inline-flex items-center gap-10 pr-10">
              <span>VÉLOURA ATELIER 2026</span>
              <span>•</span>
              <span>CODE VELOURA20 FOR 20% OFF</span>
              <span>•</span>
              <span>ARTISAN HANDLOOM &amp; LUXURY COUTURE</span>
              <span>•</span>
              <span>FREE EXPRESS SHIPPING ABOVE ₹2,499</span>
              <span>•</span>
            </span>
          ))}
        </div>
      </div>

      {/* 3. Department Editorial Bento Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 space-y-10">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">Curated Worlds</p>
              <h2 className="editorial-title text-4xl sm:text-5xl font-semibold mt-1">Shop by Department</h2>
            </div>
            <Link to="/shop" className="text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center gap-1.5 hover:text-[#C8A96A]">
              View All Categories <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {EDITORIAL_DEPARTMENTS.map((dept, i) => (
            <ScrollReveal key={dept.to} delay={i * 0.04}>
              <Tilt3DCard className="rounded-3xl overflow-hidden shadow-atelier group">
                <Link to={dept.to} data-cursor-label="EXPLORE" className="block relative aspect-[3/4]">
                  <img
                    src={dept.image}
                    alt={dept.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <div className="absolute inset-x-4 sm:inset-x-5 bottom-4 sm:bottom-5 text-white">
                    <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.2em] text-[#C8A96A]">{dept.tag}</p>
                    <h3 className="editorial-title text-xl sm:text-2xl font-semibold mt-0.5 flex items-center justify-between gap-1">
                      <span>{dept.name}</span>
                      <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
                    </h3>
                  </div>
                </Link>
              </Tilt3DCard>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 4. Scroll-Linked Parallax Lookbook Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="relative rounded-[2rem] overflow-hidden min-h-[420px] grid md:grid-cols-2 bg-[#141419] text-white shadow-2xl">
          <ParallaxBand className="min-h-[280px] md:min-h-[420px]" offset={30}>
            <img src="/images/indie-loom.jpg" alt="Seasonal Lookbook" className="w-full h-[120%] object-cover -mt-8" />
          </ParallaxBand>
          <div className="p-8 sm:p-12 flex flex-col justify-center space-y-5">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">Editorial Lookbook</span>
            <h2 className="editorial-title text-4xl sm:text-5xl font-semibold leading-tight">
              Heritage Khadi Meets Architectural Silk
            </h2>
            <p className="text-sm text-white/75 leading-relaxed">
              Explore our interactive runway spread with clickable &ldquo;Shop the Look&rdquo; hotspots, fabric provenance stories, and instant fit pairing.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/lookbook"
                className="px-6 py-3.5 rounded-xl bg-[#C8A96A] text-[#0D0D10] text-xs font-bold uppercase tracking-widest inline-flex items-center gap-2 hover:bg-white transition-colors"
              >
                Open Lookbook <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/style-finder"
                className="px-6 py-3.5 rounded-xl border border-white/25 text-xs font-bold uppercase tracking-widest inline-flex items-center gap-2 hover:border-[#C8A96A]"
              >
                <Compass className="w-4 h-4 text-[#C8A96A]" /> Take Style Quiz
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Live Flash Drops Arena */}
      <section className="surface-muted py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <ScrollReveal>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#E24E3B]">
                  <Flame className="w-4 h-4 fill-current" /> Limited Flash Drop
                </span>
                <h2 className="editorial-title text-4xl font-semibold mt-1">Vault Markdowns Up to 40% Off</h2>
              </div>

              <div className="flex items-center gap-4">
                <div className="px-4 py-2.5 rounded-2xl bg-[#0D0D10] text-[#FAF9F6] font-mono text-sm font-bold tracking-wider">
                  ENDS IN {countdown}
                </div>
                <Link to="/flash-sale" className="text-xs font-bold uppercase tracking-widest text-[#E24E3B] hover:underline">
                  All Flash Deals →
                </Link>
              </div>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {flashDeals.map((p, idx) => (
              <ScrollReveal key={p.id} delay={idx * 0.05}>
                <ProductCard product={p} />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Trending Now Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <ScrollReveal>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">Most Coveted</p>
              <h2 className="editorial-title text-4xl font-semibold mt-1">Trending Across VÉLOURA</h2>
            </div>
            <Link to="/trending" className="text-xs font-bold uppercase tracking-widest hover:text-[#C8A96A]">
              Explore Trending →
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trending.map((p, idx) => (
            <ScrollReveal key={p.id} delay={Math.min(idx * 0.04, 0.25)}>
              <ProductCard product={p} />
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 7. Featured Design Houses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-8">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">Design Houses</p>
            <h2 className="editorial-title text-4xl font-semibold mt-1">Curated Brand Flagships</h2>
          </div>
          <Link to="/brands" className="text-xs font-bold uppercase tracking-widest hover:text-[#C8A96A]">
            Directory A–Z →
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {brands.map((b) => (
            <Link
              key={b.slug}
              to={`/brands/${b.slug}`}
              className="surface-card rounded-2xl p-4 text-center hover:border-[#C8A96A] hover:-translate-y-1 transition-all"
            >
              <img src={b.hero_image} alt={b.name} className="w-16 h-16 rounded-full object-cover mx-auto mb-3 border border-[#C8A96A]/40" />
              <p className="text-xs font-bold tracking-wider truncate">{b.name}</p>
              <p className="text-[10px] opacity-60 mt-0.5 truncate">{b.origin}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. Elevated Atelier Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: BookOpen,
              title: 'Atelier Editorial Journal',
              desc: 'Read deep-dive stories on Varanasi tissue zari, Italian merino construction, and seasonal craft.',
              to: '/editorial'
            },
            {
              icon: Layers,
              title: 'Zero-Clutter Editorial UX',
              desc: 'Clean typography, live colorway switching, smart filters, and instant silhouette comparison.',
              to: '/compare'
            },
            {
              icon: ShieldCheck,
              title: 'Conscious & Verified Craft',
              desc: 'Certified handloom provenance, transparent fabric specs, and Insider rewards on every order.',
              to: '/sustainability'
            }
          ].map((f) => (
            <Link key={f.title} to={f.to} className="surface-card rounded-3xl p-7 hover:border-[#C8A96A] transition group">
              <f.icon className="w-7 h-7 text-[#C8A96A] mb-4" />
              <h3 className="editorial-title text-2xl font-semibold group-hover:text-[#C8A96A] transition-colors">{f.title}</h3>
              <p className="text-xs opacity-75 leading-relaxed mt-2">{f.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
