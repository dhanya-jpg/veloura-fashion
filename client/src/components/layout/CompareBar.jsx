import { Scale, X, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext.jsx';

export function CompareBar() {
  const { compareItems, toggleCompare, setCompareItems } = useStore();
  if (compareItems.length === 0) return null;

  return (
    <div className="fixed bottom-16 md:bottom-5 left-1/2 -translate-x-1/2 z-[65] w-[92vw] max-w-2xl">
      <div className="glass-panel rounded-2xl p-3 shadow-2xl border border-[#C8A96A]/40 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C8A96A] shrink-0 pl-1">
            <Scale className="w-4 h-4" /> Compare ({compareItems.length}/4)
          </span>
          {compareItems.map((item) => (
            <div key={item.id} className="flex items-center gap-1.5 px-2 py-1 rounded-xl surface-muted shrink-0">
              <img src={item.images?.[0]} alt={item.name} className="w-6 h-7 rounded object-cover" />
              <span className="text-[11px] font-medium max-w-[80px] truncate">{item.name}</span>
              <button
                type="button"
                onClick={() => toggleCompare(item)}
                className="opacity-60 hover:text-[#E24E3B]"
                aria-label={`Remove ${item.name} from comparison`}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCompareItems([])}
            className="text-[11px] font-medium opacity-70 hover:opacity-100 px-2"
          >
            Clear
          </button>
          <Link
            to="/compare"
            className="px-3.5 py-2 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1"
          >
            Compare <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
