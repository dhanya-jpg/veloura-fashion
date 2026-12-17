import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Sparkles, Leaf } from 'lucide-react';
import { apiFetch } from '../utils/api.js';
import { ProductCard } from '../components/product/ProductCard.jsx';

export function BrandDetailPage() {
  const { slug } = useParams();
  const [brand, setBrand] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch(`/api/brands/${slug}`)
      .then((d) => {
        setBrand(d.brand);
        setProducts(d.products || []);
      })
      .catch(() => setBrand(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-24 text-center text-sm opacity-60">Loading house flagship...</div>;
  }

  if (!brand) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="editorial-title text-4xl font-semibold">Design House Not Found</h1>
        <Link to="/brands" className="inline-block px-6 py-3 rounded-xl bg-[#0D0D10] text-white text-xs font-bold uppercase tracking-widest">
          Back to Brands Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-16">
      <section className="relative bg-[#0D0D10] text-white overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <img src={brand.hero_image} alt={brand.name} className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D10] via-[#0D0D10]/85 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-5">
          <Link to="/brands" className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-white/70 hover:text-[#C8A96A]">
            <ArrowLeft className="w-4 h-4" /> All Design Houses
          </Link>
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full bg-white/10 text-xs inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C8A96A]" /> {brand.origin}
            </span>
            {brand.is_luxe && (
              <span className="px-3 py-1 rounded-full bg-[#C8A96A]/20 text-[#C8A96A] text-xs font-semibold inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Luxe Atelier
              </span>
            )}
            {brand.is_sustainable && (
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold inline-flex items-center gap-1">
                <Leaf className="w-3.5 h-3.5" /> Sustainable Certified
              </span>
            )}
          </div>
          <h1 className="editorial-title text-5xl sm:text-6xl font-semibold">{brand.name}</h1>
          <p className="text-lg text-[#C8A96A] font-medium">{brand.tagline}</p>
          <p className="text-sm text-white/80 max-w-2xl leading-relaxed">{brand.description}</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="editorial-title text-3xl font-semibold">House Archive ({products.length})</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
