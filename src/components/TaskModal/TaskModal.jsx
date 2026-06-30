import { useState, useRef, useEffect, useCallback } from "react";
import { X, ChevronDown, Plus, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { cn, tagColor } from "@/utils/taskHelpers";
import { PRIORITIES } from "@/constants/taskConstants";
import { useOutsideClick } from "@/hooks/useOutsideClick";

export function TaskModal({
  modalTitle,
  initial = {},
  onClose,
  onSave,
  milestones,
  projects,
  createMilestone,
  createProject,
}) {
  const safeTags = Array.isArray(initial.tags) ? initial.tags : [];
  const safeDeadline = initial.deadline
    ? format(new Date(initial.deadline), "yyyy-MM-dd")
    : "";
  const [form, setForm] = useState({
    title: initial.title || "",
    description: initial.description || "",
    priority: initial.priority || "normal",
    deadline: safeDeadline,
    milestone: initial.milestone || "",
    project: initial.project || "",
    tags: safeTags,
  });
  const [newTag, setNewTag] = useState("");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const addTag = () => {
    const t = newTag.trim();
    if (t && !form.tags.includes(t)) {
      set("tags", [...form.tags, t]);
      setNewTag("");
    }
  };
  const handleSave = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave({
      title: form.title.trim(),
      description: form.description || null,
      priority: form.priority,
      deadline: form.deadline || null,
      milestone: form.milestone || null,
      project: form.project || null,
      tags: form.tags,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 16 }}
        className="bg-[#1a1a1a] border border-white/10 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 sticky top-0 bg-[#1a1a1a] z-10">
          <h2 className="text-sm font-semibold text-white">{modalTitle}</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-gray-500 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSave} className="p-6 space-y-4">
          <input
            autoFocus
            type="text"
            placeholder="Task title *"
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            required
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
          />
          <textarea
            placeholder="Description (optional)"
            value={form.description || ""}
            onChange={(e) => set("description", e.target.value)}
            rows={2}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-gray-300 placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500/50 resize-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <FLabel label="Priority">
              <select
                value={form.priority}
                onChange={(e) => set("priority", e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-gray-300 focus:outline-none"
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </FLabel>
            <FLabel label="Deadline">
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => set("deadline", e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-gray-300 focus:outline-none"
              />
            </FLabel>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FLabel label="Milestone">
              <ModalDropdown
                value={form.milestone}
                options={milestones.map((m) => m.name)}
                onChange={(v) => set("milestone", v)}
                onAdd={(v) => {
                  createMilestone(v);
                  set("milestone", v);
                }}
                placeholder="Select milestone…"
              />
            </FLabel>
            <FLabel label="Project">
              <ModalDropdown
                value={form.project}
                options={projects.map((p) => p.name)}
                onChange={(v) => set("project", v)}
                onAdd={(v) => {
                  createProject(v);
                  set("project", v);
                }}
                placeholder="Select project…"
              />
            </FLabel>
          </div>
          <FLabel label="Tags">
            <div className="flex flex-wrap gap-1.5 mb-2">
              {form.tags.map((t) => (
                <span
                  key={t}
                  className={cn(
                    "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border",
                    tagColor(t),
                  )}
                >
                  {t}{" "}
                  <button
                    type="button"
                    onClick={() =>
                      set(
                        "tags",
                        form.tags.filter((x) => x !== t),
                      )
                    }
                    className="opacity-60 hover:opacity-100"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                placeholder="Add tag…"
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-gray-300 placeholder:text-gray-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={addTag}
                className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                Add
              </button>
            </div>
          </FLabel>
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:bg-white/5 border border-white/10 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20 transition-all"
            >
              Save
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

function FLabel({ label, children }) {
  return (
    <div>
      <label className="block text-[9px] font-bold text-gray-600 uppercase tracking-widest mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}

function ModalDropdown({ value, options, onChange, onAdd, placeholder }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const ref = useRef(null);
  useOutsideClick(
    ref,
    useCallback(() => {
      setOpen(false);
      setInput("");
    }, []),
  );
  const filtered = options.filter((o) =>
    o.toLowerCase().includes(input.toLowerCase()),
  );
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-left hover:border-white/20 transition-colors"
      >
        <span className={value ? "text-gray-300" : "text-gray-600"}>
          {value || placeholder}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-gray-600 shrink-0" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute left-0 right-0 top-full mt-1 z-[200] bg-[#242424] border border-white/10 rounded-xl shadow-2xl overflow-hidden"
          >
            <div className="p-2 border-b border-white/5">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Search or create…"
                autoFocus
                className="w-full bg-white/5 rounded-lg px-3 py-1.5 text-xs text-gray-300 placeholder:text-gray-600 focus:outline-none"
              />
            </div>
            <div className="max-h-40 overflow-y-auto">
              {value && (
                <button
                  type="button"
                  onClick={() => {
                    onChange("");
                    setOpen(false);
                    setInput("");
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-gray-500 hover:bg-white/5 flex items-center gap-2 italic"
                >
                  <X className="w-3 h-3" /> Clear
                </button>
              )}
              {filtered.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => {
                    onChange(o);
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
                    type="button"
                    onClick={() => {
                      onAdd(input.trim());
                      onChange(input.trim());
                      setOpen(false);
                      setInput("");
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-blue-400 hover:bg-white/5 flex items-center gap-2"
                  >
                    <Plus className="w-3 h-3" /> Create "{input}"
                  </button>
                )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
