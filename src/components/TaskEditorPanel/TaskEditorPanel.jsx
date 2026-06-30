import { useState, useRef, useEffect } from "react";
import { CheckCircle2, Circle, Plus, X, Trash2 } from "lucide-react";
import { cn } from "@/utils/taskHelpers";
import {
  InlineDate,
  InlinePriority,
  InlineDropdown,
  InlineTagsSidebar,
} from "@/components/InlineEditors/InlineEditors";
import { StatusSelect } from "@/components/StatusAndTags/StatusAndTags";

/**
 * Shared task editor panel — no section headings, clean layout.
 * Used for:
 *   - list row expanded panel (inline, isNew=false)
 *   - calendar floating editor (fixed position, isNew=false)
 *   - "New Task" dropdown (isNew=true)
 *   - calendar inline creation (isNew=true + defaultValues.deadline)
 */
export function TaskEditorPanel({
  task = null,
  subtasks = [],
  visibleCols = new Set(),
  onSave,
  onClose,
  onDelete,
  onCreate,
  onSubtaskToggle,
  onDeleteSub,
  onUpdate,
  milestones = [],
  projects = [],
  createMilestone,
  createProject,
  isNew = false,
  defaultValues = {},
  allTags = [],
}) {
  const isEdit = !!task && !isNew;

  const [title, setTitle] = useState(task?.title ?? defaultValues.title ?? "");
  const [desc, setDesc] = useState(task?.description ?? "");
  const [priority, setPriority] = useState(
    task?.priority ?? defaultValues.priority ?? "normal",
  );
  const [deadline, setDeadline] = useState(
    task?.deadline ?? defaultValues.deadline ?? null,
  );
  const [milestone, setMilestone] = useState(task?.milestone ?? null);
  const [project, setProject] = useState(task?.project ?? null);
  const [tags, setTags] = useState(
    Array.isArray(task?.tags) ? task.tags : (defaultValues.tags ?? []),
  );
  const [status, setStatus] = useState(task?.status ?? "todo");
  const [progress, setProgress] = useState(task?.progress ?? 0);

  const titleRef = useRef(null);
  useEffect(() => {
    if (isNew) setTimeout(() => titleRef.current?.focus(), 40);
  }, [isNew]);

  const liveUpdate = (updates) => {
    if (isEdit && onUpdate) onUpdate(task.id, updates);
  };

  const handlePriority = (v) => {
    setPriority(v);
    liveUpdate({ priority: v });
  };
  const handleDeadline = (v) => {
    setDeadline(v);
    liveUpdate({ deadline: v });
  };
  const handleMilestone = (v) => {
    setMilestone(v);
    liveUpdate({ milestone: v });
  };
  const handleProject = (v) => {
    setProject(v);
    liveUpdate({ project: v });
  };
  const handleTags = (v) => {
    setTags(v);
    liveUpdate({ tags: v });
  };
  const handleStatus = (v) => {
    setStatus(v);
    liveUpdate({ status: v });
  };
  const handleProgress = (v) => {
    const n = Math.max(0, Math.min(100, parseInt(v) || 0));
    setProgress(n);
    liveUpdate({ progress: n });
  };

  const handleTitleBlur = () => {
    if (isEdit && title.trim() && title.trim() !== task?.title)
      onUpdate(task.id, { title: title.trim() });
  };
  const handleDescBlur = () => {
    if (isEdit && desc !== (task?.description || ""))
      onUpdate(task.id, { description: desc });
  };
  const handleSave = () => {
    if (!title.trim()) return;
    onSave?.({
      title: title.trim(),
      description: desc || null,
      priority,
      deadline,
      milestone,
      project,
      tags,
      status,
      progress,
    });
  };

  const isDone = status === "done" || task?.status === "done";

  return (
    <div
      className="bg-[#1c1c1c] border border-white/10 rounded-xl shadow-2xl overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Title + Description */}
      <div className="px-4 pt-4 pb-3">
        <input
          ref={titleRef}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={handleTitleBlur}
          onKeyDown={(e) => {
            if (e.key === "Enter" && isNew) handleSave();
            if (e.key === "Escape") onClose?.();
          }}
          placeholder="Task title…"
          className="w-full bg-transparent text-[15px] font-semibold text-white placeholder:text-gray-600 focus:outline-none"
        />
        <textarea
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          onBlur={handleDescBlur}
          placeholder="Description…"
          rows={2}
          className="w-full bg-transparent text-sm text-gray-400 placeholder:text-gray-700 focus:outline-none resize-none mt-2"
        />
      </div>

      {/* Subtasks */}
      <div className="px-4 pb-3 border-t border-white/[0.05] pt-3 space-y-1.5">
        {subtasks.map((st) => (
          <div key={st.id} className="flex items-center gap-2 group/st">
            <button onClick={() => onSubtaskToggle?.(st)} className="shrink-0">
              {st.status === "done" ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
              ) : (
                <Circle className="w-3.5 h-3.5 text-gray-700 hover:text-gray-400" />
              )}
            </button>
            <span
              className={cn(
                "text-xs text-gray-400 flex-1",
                st.status === "done" && "line-through opacity-40",
              )}
            >
              {st.title}
            </span>
            <button
              onClick={() => onDeleteSub?.(st.id)}
              className="opacity-0 group-hover/st:opacity-100 text-gray-700 hover:text-red-500 transition-all"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
        <div className="flex items-center gap-2">
          <Plus className="w-3.5 h-3.5 text-gray-700 shrink-0" />
          <input
            type="text"
            placeholder={
              isEdit ? "Add subtask…" : "Subtasks available after saving"
            }
            disabled={!isEdit}
            className="bg-transparent text-xs text-gray-500 placeholder:text-gray-700 focus:outline-none flex-1 disabled:cursor-not-allowed"
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.target.value.trim() && isEdit) {
                onCreate?.({
                  title: e.target.value.trim(),
                  parent_id: task.id,
                  priority,
                });
                e.target.value = "";
              }
            }}
          />
        </div>
      </div>

      {/* Fields — all in one row-based layout, no headings */}
      <div className="border-t border-white/[0.05] px-4 py-3 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <StatusSelect value={status} onSave={handleStatus} />
          <InlinePriority value={priority} onSave={handlePriority} />
          <InlineDate value={deadline} onSave={handleDeadline} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <InlineDropdown
            value={milestone}
            options={milestones.map((m) => m.name)}
            onSave={handleMilestone}
            onAdd={createMilestone}
            placeholder="Milestone"
            icon="🏁"
          />
          <InlineDropdown
            value={project}
            options={projects.map((p) => p.name)}
            onSave={handleProject}
            onAdd={createProject}
            placeholder="Project"
            icon="📁"
          />
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full transition-all",
                isDone ? "bg-green-500" : "bg-blue-500",
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
          <input
            type="number"
            min={0}
            max={100}
            value={progress}
            onChange={(e) => handleProgress(e.target.value)}
            className="w-8 text-[10px] text-gray-500 font-bold bg-transparent text-right outline-none"
          />
          <span className="text-[10px] text-gray-700">%</span>
        </div>
        <InlineTagsSidebar value={tags} onSave={handleTags} allTags={allTags} />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 py-2.5 border-t border-white/[0.05]">
        {isEdit ? (
          <>
            <button
              onClick={() => {
                onDelete?.();
                onClose?.();
              }}
              className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-red-500 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
            <button
              onClick={onClose}
              className="text-xs text-gray-500 hover:text-gray-300 transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5"
            >
              Close
            </button>
          </>
        ) : (
          <>
            <button
              onClick={onClose}
              className="text-xs text-gray-500 hover:text-gray-300 px-3 py-1.5 rounded-lg hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!title.trim()}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-all"
            >
              <Plus className="w-3.5 h-3.5" /> Add Task
            </button>
          </>
        )}
      </div>
    </div>
  );
}
