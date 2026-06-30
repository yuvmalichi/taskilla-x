import { useState, useRef, useEffect, useCallback } from "react";
import { X, ChevronDown, Plus, Check, Flag, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { cn, getPriority, tagColor } from "@/utils/taskHelpers";
import { PRIORITIES } from "@/constants/taskConstants";

// ─── Fixed-position dropdown helper ──────────────────────────────────────────
// Calculates position from a trigger element so dropdowns always escape
// overflow:hidden containers and never get clipped.
function useFixedDropdown(triggerRef, dropdownH = 200) {
  const [pos, setPos] = useState(null);

  const calcPos = useCallback(() => {
    if (!triggerRef.current) return;
    if (typeof window === "undefined") return;
    const r = triggerRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const W = 200;
    const MARGIN = 6;
    let left = r.left;
    if (left + W > vw - MARGIN) left = vw - W - MARGIN;
    if (left < MARGIN) left = MARGIN;
    const spaceBelow = vh - r.bottom - MARGIN;
    const top =
      spaceBelow < dropdownH && r.top > dropdownH
        ? r.top - dropdownH - MARGIN
        : r.bottom + MARGIN;
    setPos({ top, left });
  }, [triggerRef, dropdownH]);

  return { pos, calcPos };
}

// ─── InlineText ───────────────────────────────────────────────────────────────
export function InlineText({ value, onSave, placeholder = "—" }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value || "");
  const ref = useRef(null);

  useEffect(() => {
    setVal(value || "");
  }, [value]);
  useEffect(() => {
    if (editing) ref.current?.focus();
  }, [editing]);

  const save = () => {
    const t = val.trim();
    if (t !== (value || "")) onSave(t || null);
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        ref={ref}
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onBlur={save}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Enter") save();
          if (e.key === "Escape") {
            setVal(value || "");
            setEditing(false);
          }
        }}
        className="bg-[#222] border border-blue-500/40 rounded px-2 py-0.5 text-sm text-white outline-none w-full"
      />
    );
  }
  return (
    <span
      onClick={(e) => {
        e.stopPropagation();
        setEditing(true);
      }}
      className="cursor-text rounded px-1 py-0.5 hover:bg-white/5 transition-colors block text-sm font-medium text-gray-200 whitespace-normal break-words leading-snug"
    >
      {value || (
        <span className="text-gray-700 font-normal text-xs italic">
          {placeholder}
        </span>
      )}
    </span>
  );
}

// ─── InlineDate ───────────────────────────────────────────────────────────────
export function InlineDate({ value, onSave }) {
  const [editing, setEditing] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus();
      try {
        ref.current.showPicker?.();
      } catch (_) {}
    }
  }, [editing]);

  const display = value ? format(new Date(value), "MMM d") : null;

  if (editing) {
    return (
      <input
        ref={ref}
        type="date"
        defaultValue={value ? format(new Date(value), "yyyy-MM-dd") : ""}
        onBlur={(e) => {
          onSave(e.target.value || null);
          setEditing(false);
        }}
        onChange={(e) => {
          onSave(e.target.value || null);
          setEditing(false);
        }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[#222] border border-blue-500/40 rounded px-1.5 py-0.5 text-xs text-gray-300 outline-none w-[120px]"
      />
    );
  }
  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        setEditing(true);
      }}
      className="flex items-center gap-1 cursor-pointer hover:bg-white/5 rounded px-1 py-0.5 transition-colors"
    >
      <Clock className="w-3 h-3 text-gray-600 shrink-0" />
      <span
        className={display ? "text-xs text-gray-400" : "text-xs text-gray-600"}
      >
        {display || "Set date"}
      </span>
    </div>
  );
}

// ─── InlinePriority ───────────────────────────────────────────────────────────
export function InlinePriority({ value, onSave }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const { pos, calcPos } = useFixedDropdown(triggerRef, 160);
  const p = getPriority(value);

  useEffect(() => {
    if (!open) return;
    const h = (e) => {
      if (!triggerRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  return (
    <div className="relative inline-block" ref={triggerRef}>
      <div
        onClick={(e) => {
          e.stopPropagation();
          calcPos();
          setOpen((v) => !v);
        }}
        className={cn(
          "flex items-center gap-1.5 cursor-pointer hover:bg-white/5 rounded-lg px-2 py-1 transition-colors border border-white/[0.07] text-xs",
          p.color,
        )}
      >
        <Flag className="w-3 h-3 shrink-0" />
        <span className="font-semibold capitalize">{value || "Priority"}</span>
        <ChevronDown className="w-2.5 h-2.5 opacity-50" />
      </div>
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
              width: 128,
              zIndex: 9999,
            }}
            className="bg-[#1e1e1e] border border-white/10 rounded-xl shadow-2xl overflow-hidden"
          >
            {PRIORITIES.map((pr) => (
              <button
                key={pr.value}
                onClick={(e) => {
                  e.stopPropagation();
                  onSave(pr.value);
                  setOpen(false);
                }}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-white/5",
                  pr.color,
                  value === pr.value && "bg-white/5",
                )}
              >
                <Flag className="w-3 h-3" /> {pr.label}
                {value === pr.value && <Check className="w-3 h-3 ml-auto" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── InlineDropdown ───────────────────────────────────────────────────────────
export function InlineDropdown({
  value,
  options,
  onSave,
  onAdd,
  placeholder = "Select…",
  icon,
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const triggerRef = useRef(null);
  const { pos, calcPos } = useFixedDropdown(triggerRef, 220);

  useEffect(() => {
    if (!open) return;
    const h = (e) => {
      if (!triggerRef.current?.contains(e.target)) {
        setOpen(false);
        setInput("");
      }
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  const filtered = options.filter((o) =>
    o.toLowerCase().includes(input.toLowerCase()),
  );

  return (
    <div className="relative inline-block" ref={triggerRef}>
      <div
        onClick={(e) => {
          e.stopPropagation();
          calcPos();
          setOpen((v) => !v);
          setInput("");
        }}
        className="cursor-pointer hover:bg-white/5 rounded-lg px-2 py-1 transition-colors text-xs font-medium text-gray-400 flex items-center gap-1.5 border border-white/[0.07]"
      >
        {icon && <span className="text-[10px] leading-none">{icon}</span>}
        <span className="truncate max-w-[100px]">
          {value || <span className="text-gray-600">{placeholder}</span>}
        </span>
        <ChevronDown className="w-2.5 h-2.5 text-gray-600 shrink-0" />
      </div>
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
              width: 192,
              zIndex: 9999,
            }}
            className="bg-[#242424] border border-white/10 rounded-xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-2 border-b border-white/5">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Search or create…"
                autoFocus
                className="w-full bg-white/5 rounded-lg px-2 py-1.5 text-xs text-gray-300 placeholder:text-gray-600 focus:outline-none"
              />
            </div>
            <div className="max-h-40 overflow-y-auto">
              {value && (
                <button
                  onClick={() => {
                    onSave(null);
                    setOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-gray-500 hover:bg-white/5 flex items-center gap-2 italic"
                >
                  <X className="w-2.5 h-2.5" /> Clear
                </button>
              )}
              {filtered.map((o) => (
                <button
                  key={o}
                  onClick={() => {
                    onSave(o);
                    setOpen(false);
                    setInput("");
                  }}
                  className={cn(
                    "w-full text-left px-3 py-2 text-xs hover:bg-white/5 flex items-center justify-between",
                    o === value ? "text-blue-400" : "text-gray-300",
                  )}
                >
                  {o} {o === value && <Check className="w-3 h-3" />}
                </button>
              ))}
              {input.trim() &&
                !options
                  .map((o) => o.toLowerCase())
                  .includes(input.trim().toLowerCase()) && (
                  <button
                    onClick={() => {
                      const v = input.trim();
                      onAdd?.(v);
                      onSave(v);
                      setOpen(false);
                      setInput("");
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-blue-400 hover:bg-white/5 flex items-center gap-2"
                  >
                    <Plus className="w-3 h-3" /> Create "{input}"
                  </button>
                )}
              {filtered.length === 0 && !input.trim() && (
                <div className="px-3 py-3 text-xs text-gray-600 text-center">
                  No options yet
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── InlineTags (compact chip display for table cells) ────────────────────────
export function InlineTags({ value = [], onSave, allTags = [] }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const triggerRef = useRef(null);
  const { pos, calcPos } = useFixedDropdown(triggerRef, 220);
  const tags = Array.isArray(value) ? value : [];

  useEffect(() => {
    if (!open) return;
    const h = (e) => {
      if (!triggerRef.current?.contains(e.target)) {
        setOpen(false);
        setInput("");
      }
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  const addTag = (t) => {
    const v = t.trim();
    if (v && !tags.includes(v)) {
      onSave([...tags, v]);
      setInput("");
    }
  };

  const suggestions = allTags.filter(
    (t) =>
      !tags.includes(t) &&
      (input === "" || t.toLowerCase().includes(input.toLowerCase())),
  );

  return (
    <div className="relative inline-block" ref={triggerRef}>
      <div
        onClick={(e) => {
          e.stopPropagation();
          calcPos();
          setOpen((v) => !v);
          setInput("");
        }}
        className="cursor-pointer flex flex-wrap gap-1 rounded px-1 py-0.5 hover:bg-white/5 transition-colors min-h-[22px] items-center"
      >
        {tags.length === 0 && <span className="text-gray-700 text-xs">—</span>}
        {tags.slice(0, 2).map((t) => (
          <span
            key={t}
            className={cn(
              "px-1.5 py-0.5 rounded-full text-[9px] font-bold border",
              tagColor(t),
            )}
          >
            {t}
          </span>
        ))}
        {tags.length > 2 && (
          <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold border bg-white/5 border-white/10 text-gray-500">
            +{tags.length - 2}
          </span>
        )}
      </div>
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
              width: 208,
              zIndex: 9999,
            }}
            className="bg-[#242424] border border-white/10 rounded-xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1 p-2 border-b border-white/5">
                {tags.map((t) => (
                  <span
                    key={t}
                    className={cn(
                      "inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold border",
                      tagColor(t),
                    )}
                  >
                    {t}{" "}
                    <button onClick={() => onSave(tags.filter((x) => x !== t))}>
                      <X className="w-2 h-2" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="p-2 border-b border-white/5">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter" && input.trim()) addTag(input);
                  if (e.key === "Escape") setOpen(false);
                }}
                placeholder="Search or create tag…"
                className="w-full bg-white/5 rounded-lg px-2 py-1.5 text-xs text-gray-300 placeholder:text-gray-600 focus:outline-none"
              />
            </div>
            <div className="max-h-32 overflow-y-auto">
              {suggestions.map((t) => (
                <button
                  key={t}
                  onClick={() => addTag(t)}
                  className={cn(
                    "w-full text-left flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-white/5",
                    tagColor(t),
                  )}
                >
                  <span
                    className={cn(
                      "w-2 h-2 rounded-full shrink-0",
                      tagColor(t).split(" ")[0],
                    )}
                  />
                  {t}
                </button>
              ))}
              {input.trim() &&
                !tags.includes(input.trim()) &&
                !allTags.includes(input.trim()) && (
                  <button
                    onClick={() => addTag(input)}
                    className="w-full text-left px-3 py-1.5 text-xs text-blue-400 hover:bg-white/5 flex items-center gap-2"
                  >
                    <Plus className="w-3 h-3" /> Create "{input}"
                  </button>
                )}
              {suggestions.length === 0 && !input.trim() && (
                <div className="px-3 py-3 text-xs text-gray-600 text-center">
                  Type to create a tag
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── InlineTagsSidebar (full tag editor in expanded row sidebar) ──────────────
export function InlineTagsSidebar({ value = [], onSave, allTags = [] }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const triggerRef = useRef(null);
  const { pos, calcPos } = useFixedDropdown(triggerRef, 220);
  const tags = Array.isArray(value) ? value : [];

  useEffect(() => {
    if (!open) return;
    const h = (e) => {
      if (!triggerRef.current?.contains(e.target)) {
        setOpen(false);
        setInput("");
      }
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  const addTag = (t) => {
    const v = t.trim();
    if (v && !tags.includes(v)) {
      onSave([...tags, v]);
      setInput("");
    }
  };

  const suggestions = allTags.filter(
    (t) =>
      !tags.includes(t) &&
      (input === "" || t.toLowerCase().includes(input.toLowerCase())),
  );

  return (
    <div ref={triggerRef}>
      <div
        onClick={(e) => {
          e.stopPropagation();
          calcPos();
          setOpen((v) => !v);
          setInput("");
        }}
        className="cursor-pointer flex flex-wrap gap-1 rounded-lg p-1.5 hover:bg-white/5 transition-colors border border-white/[0.07] min-h-[28px] items-center"
      >
        {tags.length === 0 && (
          <span className="text-[10px] text-gray-600">Add tags…</span>
        )}
        {tags.map((t) => (
          <span
            key={t}
            className={cn(
              "inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold border",
              tagColor(t),
            )}
          >
            {t}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSave(tags.filter((x) => x !== t));
              }}
              className="opacity-70 hover:opacity-100"
            >
              <X className="w-2 h-2" />
            </button>
          </span>
        ))}
        <Plus className="w-3 h-3 text-gray-700 ml-auto" />
      </div>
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
              width: 208,
              zIndex: 9999,
            }}
            className="bg-[#242424] border border-white/10 rounded-xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-2 border-b border-white/5">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter" && input.trim()) addTag(input);
                  if (e.key === "Escape") setOpen(false);
                }}
                placeholder="Search or create tag…"
                className="w-full bg-white/5 rounded-lg px-2 py-1.5 text-xs text-gray-300 placeholder:text-gray-600 focus:outline-none"
              />
            </div>
            <div className="max-h-40 overflow-y-auto">
              {/* Unselected suggestions */}
              {suggestions.map((t) => (
                <button
                  key={t}
                  onClick={() => addTag(t)}
                  className="w-full text-left flex items-center gap-2 px-3 py-1.5 text-xs text-gray-300 hover:bg-white/5"
                >
                  <span
                    className={cn(
                      "w-2 h-2 rounded-full shrink-0",
                      tagColor(t).split(" ")[0],
                    )}
                  />
                  <span
                    className={tagColor(t)
                      .split(" ")
                      .find((c) => c.startsWith("text-"))}
                  >
                    {t}
                  </span>
                </button>
              ))}
              {/* Selected tags — click to remove */}
              {tags
                .filter(
                  (t) =>
                    input === "" ||
                    t.toLowerCase().includes(input.toLowerCase()),
                )
                .map((t) => (
                  <button
                    key={"sel-" + t}
                    onClick={() => onSave(tags.filter((x) => x !== t))}
                    className="w-full text-left flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-white/5"
                  >
                    <span
                      className={cn(
                        "w-2 h-2 rounded-full shrink-0",
                        tagColor(t).split(" ")[0],
                      )}
                    />
                    <span
                      className={tagColor(t)
                        .split(" ")
                        .find((c) => c.startsWith("text-"))}
                    >
                      {t}
                    </span>
                    <Check className="w-3 h-3 ml-auto text-blue-400" />
                  </button>
                ))}
              {input.trim() &&
                !tags.includes(input.trim()) &&
                !allTags
                  .map((t) => t.toLowerCase())
                  .includes(input.trim().toLowerCase()) && (
                  <button
                    onClick={() => addTag(input)}
                    className="w-full text-left px-3 py-1.5 text-xs text-blue-400 hover:bg-white/5 flex items-center gap-2"
                  >
                    <Plus className="w-3 h-3" /> Create "{input}"
                  </button>
                )}
              {suggestions.length === 0 &&
                tags.length === 0 &&
                !input.trim() && (
                  <div className="px-3 py-3 text-xs text-gray-600 text-center">
                    Type to create a tag
                  </div>
                )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
