import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info } from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';

export function ToastContainer() {
  const { toasts } = useStore();

  return (
    <div className="fixed top-20 right-4 z-[99] flex flex-col gap-2 pointer-events-none max-w-sm">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 30, scale: 0.95 }}
            className="pointer-events-auto glass-panel rounded-2xl px-4 py-3 shadow-2xl border border-[#C8A96A]/40 flex items-center gap-2.5 text-xs font-semibold"
          >
            {t.type === 'info' ? (
              <Info className="w-4 h-4 text-[#C8A96A] shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            )}
            <span>{t.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
