import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn, getStatus } from "@/utils/taskHelpers";
import { STATUSES } from "@/constants/taskConstants";

export function StatusSelect({ value, onSave }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const ref = useRef(null);
  const s = getStatus(value);

  const handleOpen = (e) => {
    e.stopPropagation();
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const W = 144;
    let left = r.left;
    if (left + W > vw - 6) left = vw - W - 6;
    const spaceBelow = vh - r.bottom - 6;
    const top = spaceBelow < 120 ? r.top - 128 : r.bottom + 4;
    setPos({ top, left, width: W });
    setOpen((v) => !v);
  };

  useEffect(() => {
    if (!open) return;
    const h = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        onClick={handleOpen}
        className={cn(
          "flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-semibold border transition-colors",
          s.color,
          s.bg,
          s.border,
        )}
      >
        {s.label} <ChevronDown className="w-3 h-3" />
      </button>
      <AnimatePresence>
        {open && pos && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed",
              top: pos.top,
              left: pos.left,
              width: pos.width,
              zIndex: 9999,
            }}
            className="bg-[#1e1e1e] border border-white/10 rounded-xl shadow-2xl overflow-hidden"
          >
            {STATUSES.map((st) => (
              <button
                key={st.value}
                onClick={(e) => {
                  e.stopPropagation();
                  onSave(st.value);
                  setOpen(false);
                }}
                className={cn(
                  "w-full flex items-center justify-between px-3 py-2 text-xs hover:bg-white/5",
                  st.color,
                  value === st.value && "bg-white/5",
                )}
              >
                {st.label} {value === st.value && <Check className="w-3 h-3" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
