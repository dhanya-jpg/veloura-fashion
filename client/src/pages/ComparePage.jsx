import { Link } from 'react-router-dom';
import { Scale, ShoppingBag, Trash2, Star, ArrowUpRight } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { formatINR } from '../utils/api.js';

export function ComparePage() {
  const { compareItems, toggleCompare, addToBag } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">
            <Scale className="w-4 h-4" /> Spec Matrix
          </span>
          <h1 className="editorial-title text-4xl sm:text-5xl font-semibold mt-1">Compare Silhouettes</h1>
        </div>
        <Link to="/shop" className="text-xs font-bold uppercase tracking-widest hover:text-[#C8A96A]">
          + Add More Pieces
        </Link>
      </div>

      {compareItems.length === 0 ? (
        <div className="surface-card rounded-3xl p-12 text-center space-y-4">
          <Scale className="w-10 h-10 mx-auto opacity-30" />
          <h2 className="editorial-title text-3xl font-semibold">Comparison Tray is Empty</h2>
          <p className="text-xs opacity-70 max-w-md mx-auto">
            Tap the scale icon on any product card across the catalog to compare fabric composition, pricing, ratings, and available sizing side by side.
          </p>
          <Link
            to="/shop"
            className="inline-block px-6 py-3 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-widest"
          >
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="surface-card rounded-3xl overflow-x-auto">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="border-b border-black/10 dark:border-white/10">
                <th className="p-5 w-44 text-xs uppercase tracking-widest opacity-60">Attribute</th>
                {compareItems.map((p) => (
                  <th key={p.id} className="p-5 align-top">
                    <div className="space-y-3">
                      <div className="relative aspect-[3/4] w-36 rounded-2xl overflow-hidden">
                        <img src={p.images?.[0]} alt={p.name} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => toggleCompare(p)}
                          className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white hover:bg-[#E24E3B]"
                          aria-label="Remove"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#C8A96A]">{p.brand_name}</p>
                        <Link to={`/product/${p.slug}`} className="text-sm font-bold hover:text-[#C8A96A]">
                          {p.name}
                        </Link>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-xs divide-y divide-black/10 dark:divide-white/10">
              <tr>
                <td className="p-4 font-bold opacity-65">Price</td>
                {compareItems.map((p) => (
                  <td key={p.id} className="p-4 font-bold text-sm tabular-nums">
                    {formatINR(p.price)}{' '}
                    {p.original_price > p.price && (
                      <span className="line-through opacity-45 text-xs font-normal ml-1">{formatINR(p.original_price)}</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold opacity-65">Discount</td>
                {compareItems.map((p) => (
                  <td key={p.id} className="p-4 text-[#E24E3B] font-bold">
                    {p.discount_percent ? `${p.discount_percent}% OFF` : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold opacity-65">Client Rating</td>
                {compareItems.map((p) => (
                  <td key={p.id} className="p-4">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Star className="w-3.5 h-3.5 fill-[#C8A96A] text-[#C8A96A]" /> {Number(p.rating).toFixed(1)}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold opacity-65">Department</td>
                {compareItems.map((p) => (
                  <td key={p.id} className="p-4 capitalize">{p.department} • {p.category}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold opacity-65">Sizes Available</td>
                {compareItems.map((p) => (
                  <td key={p.id} className="p-4">{p.sizes?.join(', ')}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold opacity-65">Fabric &amp; Care</td>
                {compareItems.map((p) => (
                  <td key={p.id} className="p-4 opacity-80 leading-relaxed">{p.fabric_care}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold opacity-65">Actions</td>
                {compareItems.map((p) => (
                  <td key={p.id} className="p-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => addToBag(p)}
                        className="px-3.5 py-2 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] font-bold inline-flex items-center gap-1.5"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" /> Add
                      </button>
                      <Link
                        to={`/product/${p.slug}`}
                        className="px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 inline-flex items-center gap-1 hover:border-[#C8A96A]"
                      >
                        View <ArrowUpRight className="w-3.5 h-3.5 text-[#C8A96A]" />
                      </Link>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
