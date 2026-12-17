import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, Sparkles } from 'lucide-react';
import { apiFetch } from '../utils/api.js';
import { ParallaxBand, ScrollReveal } from '../components/motion/SmoothScrollProvider.jsx';
import { ProductCard } from '../components/product/ProductCard.jsx';

const JOURNAL_ESSAYS = [
  {
    issue: 'Issue 01 • Textile Architecture',
    title: 'Inside Varanasi Looms: 140 Hours Behind Every Tissue Zari Drape',
    excerpt:
      'Discover how master weavers pair unbleached tussar silk with real antique silver-gold zari threads to engineer featherweight couture that moves like liquid light.',
    image: '/images/indie-loom.jpg',
    linkTo: '/indie',
    linkLabel: 'Explore INDIE Handloom'
  },
  {
    issue: 'Issue 02 • Silhouette Geometry',
    title: 'The Return of Structured Double-Breasted Merino Tailoring',
    excerpt:
      'Full canvas construction, breathable Cupro Bemberg linings, and razor-sharp shoulder framing elevate everyday outerwear from Milan to Mumbai.',
    image: '/images/mens-editorial.jpg',
    linkTo: '/men',
    linkLabel: 'Shop Men’s Tailoring'
  },
  {
    issue: 'Issue 03 • Footwear Engineering',
    title: 'Calfskin Meets Bio-EVA: Sculpting the Modern Architectural Trainer',
    excerpt:
      'How dual-density kinetic plates and vegetable-tanned Italian hides eliminate break-in stiffness without sacrificing sleek minimalist form.',
    image: '/images/sneaker-vault.jpg',
    linkTo: '/footwear',
    linkLabel: 'Visit Footwear Vault'
  }
];

export function AtelierJournalPage() {
  const [curated, setCurated] = useState([]);

  useEffect(() => {
    apiFetch('/api/products?trending=1&limit=4').then((d) => setCurated(d.products || []));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-20">
      <div className="max-w-3xl space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">
          <BookOpen className="w-4 h-4" /> VÉLOURA Editorial Dossier
        </span>
        <h1 className="editorial-title text-4xl sm:text-6xl font-semibold leading-[1.03]">
          The Atelier Journal &amp; Material Craft
        </h1>
        <p className="text-sm opacity-75 leading-relaxed">
          Long-form craft dossiers exploring textile provenance, bias-cut silk engineering, and contemporary Indian handloom movements.
        </p>
      </div>

      <div className="space-y-16">
        {JOURNAL_ESSAYS.map((essay, idx) => (
          <ScrollReveal key={essay.issue}>
            <article className="surface-card rounded-[2rem] overflow-hidden grid lg:grid-cols-12 items-center shadow-atelier">
              <div className={`lg:col-span-6 aspect-[16/11] lg:aspect-[5/4] overflow-hidden ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                <ParallaxBand className="w-full h-full" offset={20}>
                  <img src={essay.image} alt={essay.title} className="w-full h-[112%] object-cover -mt-3" />
                </ParallaxBand>
              </div>
              <div className={`lg:col-span-6 p-7 sm:p-12 space-y-4 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#C8A96A]">
                  <Sparkles className="w-3.5 h-3.5" /> {essay.issue}
                </span>
                <h2 className="editorial-title text-3xl sm:text-4xl font-semibold leading-tight">{essay.title}</h2>
                <p className="text-sm opacity-75 leading-relaxed">{essay.excerpt}</p>
                <div className="pt-2">
                  <Link
                    to={essay.linkTo}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-widest hover:bg-[#C8A96A] hover:text-[#0D0D10] transition-colors"
                  >
                    {essay.linkLabel} <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </article>
          </ScrollReveal>
        ))}
      </div>

      <section className="space-y-6">
        <h2 className="editorial-title text-3xl font-semibold">Featured Silhouettes From This Issue</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {curated.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
