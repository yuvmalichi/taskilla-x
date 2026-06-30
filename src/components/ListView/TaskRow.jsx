import { useState, useRef, useCallback } from "react";
import {
  CheckCircle2,
  Circle,
  LayoutList,
  Trash2,
  Plus,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/utils/taskHelpers";
import {
  InlineText,
  InlineDate,
  InlinePriority,
  InlineDropdown,
  InlineTags,
  InlineTagsSidebar,
} from "@/components/InlineEditors/InlineEditors";
import { StatusSelect } from "@/components/StatusAndTags/StatusAndTags";

const LONG_PRESS_MS = 600;
const SIDEBAR_FIELDS = [
  "status",
  "priority",
  "deadline",
  "progress",
  "milestone",
  "project",
  "tags",
];

export function TaskRow({
  task,
  subtasks,
  gridTemplate,
  visibleCols,
  onUpdate,
  onDelete,
  onCreate,
  onSubtaskToggle,
  milestones,
  projects,
  createMilestone,
  createProject,
  allTags = [],
}) {
  const [expanded, setExpanded] = useState(false);
  const isDone = task.status === "done";
  const doneSubs = subtasks.filter((s) => s.status === "done").length;
  const tags = Array.isArray(task.tags) ? task.tags : [];

  const longPressTimer = useRef(null);
  const [pressing, setPressing] = useState(false);

  const startPress = useCallback(() => {
    setPressing(true);
    longPressTimer.current = setTimeout(() => {
      setPressing(false);
      onUpdate(task.id, {
        status: isDone ? "todo" : "done",
        progress: isDone ? task.progress : 100,
      });
    }, LONG_PRESS_MS);
  }, [isDone, onUpdate, task.id, task.progress]);

  const cancelPress = useCallback(() => {
    clearTimeout(longPressTimer.current);
    setPressing(false);
  }, []);

  // Status is always in the sidebar; other fields only if their column is hidden
  const sidebarFields = SIDEBAR_FIELDS.filter((f) =>
    f === "status" ? true : !visibleCols.has(f),
  );

  return (
    <>
      {/* Row */}
      <div
        className={cn(
          "group/row grid items-start gap-2 px-4 py-2.5 hover:bg-white/[0.025] transition-all border-b border-white/[0.04] last:border-0 cursor-pointer select-none",
          isDone && "opacity-50",
          pressing && "bg-white/[0.04]",
        )}
        style={{ gridTemplateColumns: gridTemplate }}
        onClick={() => setExpanded(!expanded)}
        onMouseDown={startPress}
        onMouseUp={cancelPress}
        onMouseLeave={cancelPress}
        onTouchStart={startPress}
        onTouchEnd={cancelPress}
      >
        {/* Status circle */}
        <div className="flex items-center justify-center pt-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onUpdate(task.id, {
                status: isDone ? "todo" : "done",
                progress: isDone ? task.progress : 100,
              });
            }}
            className="hover:scale-110 transition-transform"
          >
            {isDone ? (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            ) : (
              <Circle className="w-4 h-4 text-gray-700 hover:text-gray-400" />
            )}
          </button>
        </div>

        {/* Title */}
        <div className="flex items-start gap-2 min-w-0 pt-0.5">
          {subtasks.length > 0 && (
            <span className="shrink-0 flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/5 text-[9px] font-bold text-gray-600 mt-0.5">
              <LayoutList className="w-2.5 h-2.5" />
              {doneSubs}/{subtasks.length}
            </span>
          )}
          <div
            className={cn(
              "flex-1 min-w-0",
              isDone && "line-through text-gray-500",
            )}
          >
            <InlineText
              value={task.title}
              onSave={(v) => v && onUpdate(task.id, { title: v })}
            />
          </div>
        </div>

        {/* Visible column cells */}
        {visibleCols.has("progress") && (
          <div
            className="flex items-center gap-1 pt-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden min-w-[32px]">
              <div
                className={cn(
                  "h-full transition-all",
                  isDone ? "bg-green-500" : "bg-blue-500",
                )}
                style={{ width: `${task.progress}%` }}
              />
            </div>
            <input
              type="number"
              min={0}
              max={100}
              value={task.progress}
              onChange={(e) =>
                onUpdate(task.id, {
                  progress: Math.max(
                    0,
                    Math.min(100, parseInt(e.target.value) || 0),
                  ),
                })
              }
              onClick={(e) => e.stopPropagation()}
              className="w-7 text-[10px] text-gray-600 font-bold bg-transparent text-right outline-none"
            />
            <span className="text-[10px] text-gray-700">%</span>
          </div>
        )}
        {visibleCols.has("deadline") && (
          <div onClick={(e) => e.stopPropagation()} className="pt-1">
            <InlineDate
              value={task.deadline}
              onSave={(v) => onUpdate(task.id, { deadline: v })}
            />
          </div>
        )}
        {visibleCols.has("priority") && (
          <div onClick={(e) => e.stopPropagation()} className="pt-1">
            <InlinePriority
              value={task.priority}
              onSave={(v) => onUpdate(task.id, { priority: v })}
            />
          </div>
        )}
        {visibleCols.has("milestone") && (
          <div onClick={(e) => e.stopPropagation()} className="pt-1">
            <InlineDropdown
              value={task.milestone}
              options={milestones.map((m) => m.name)}
              onSave={(v) => onUpdate(task.id, { milestone: v })}
              onAdd={createMilestone}
              placeholder="—"
            />
          </div>
        )}
        {visibleCols.has("project") && (
          <div onClick={(e) => e.stopPropagation()} className="pt-1">
            <InlineDropdown
              value={task.project}
              options={projects.map((p) => p.name)}
              onSave={(v) => onUpdate(task.id, { project: v })}
              onAdd={createProject}
              placeholder="—"
            />
          </div>
        )}
        {visibleCols.has("tags") && (
          <div onClick={(e) => e.stopPropagation()} className="pt-0.5">
            <InlineTags
              value={tags}
              onSave={(v) => onUpdate(task.id, { tags: v })}
              allTags={allTags}
            />
          </div>
        )}

        {/* Delete */}
        <div className="flex items-center justify-center pt-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
            }}
            className="opacity-0 group-hover/row:opacity-100 text-gray-600 hover:text-red-500 transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Expanded panel */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="border-b border-white/[0.05] bg-[#141414]"
          >
            <div className="flex min-h-0">
              {/* Left: description + subtasks */}
              <div className="flex-1 min-w-0 px-10 py-4 space-y-3">
                <input
                  defaultValue={task.title}
                  onBlur={(e) => {
                    if (
                      e.target.value.trim() &&
                      e.target.value.trim() !== task.title
                    )
                      onUpdate(task.id, { title: e.target.value.trim() });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.target.blur();
                  }}
                  className="w-full bg-transparent text-sm font-semibold text-white focus:outline-none border-b border-transparent focus:border-white/10 pb-0.5 transition-colors"
                />
                <textarea
                  defaultValue={task.description || ""}
                  rows={2}
                  onBlur={(e) => {
                    if (e.target.value !== (task.description || ""))
                      onUpdate(task.id, { description: e.target.value });
                  }}
                  placeholder="Add a description…"
                  className="w-full bg-transparent text-xs text-gray-400 placeholder:text-gray-700 focus:outline-none resize-none"
                />
                <div className="space-y-1">
                  {subtasks.map((st) => (
                    <div
                      key={st.id}
                      className="flex items-center gap-2 group/sub"
                    >
                      <button
                        onClick={() => onSubtaskToggle(st)}
                        className="shrink-0"
                      >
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
                        onClick={() => onDelete(st.id)}
                        className="opacity-0 group-hover/sub:opacity-100 text-gray-700 hover:text-red-500 transition-all"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <div className="flex items-center gap-2">
                    <Plus className="w-3.5 h-3.5 text-gray-700 shrink-0" />
                    <input
                      type="text"
                      placeholder="Add subtask…"
                      className="bg-transparent text-xs text-gray-500 placeholder:text-gray-700 focus:outline-none flex-1 border-b border-transparent focus:border-white/10 pb-0.5"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && e.target.value.trim()) {
                          onCreate({
                            title: e.target.value.trim(),
                            parent_id: task.id,
                            priority: task.priority,
                          });
                          e.target.value = "";
                        }
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Right sidebar: only hidden-column fields */}
              {sidebarFields.length > 0 && (
                <div className="w-44 shrink-0 border-l border-white/[0.06] px-4 py-4 space-y-3">
                  {sidebarFields.map((f) => (
                    <SidebarField
                      key={f}
                      field={f}
                      task={task}
                      tags={tags}
                      allTags={allTags}
                      onUpdate={onUpdate}
                      milestones={milestones}
                      projects={projects}
                      createMilestone={createMilestone}
                      createProject={createProject}
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function SidebarField({
  field,
  task,
  tags,
  allTags,
  onUpdate,
  milestones,
  projects,
  createMilestone,
  createProject,
}) {
  const labels = {
    status: "Status",
    priority: "Priority",
    deadline: "Due date",
    progress: "Progress",
    milestone: "Milestone",
    project: "Project",
    tags: "Tags",
  };
  return (
    <div className="space-y-1">
      <span className="text-[9px] font-bold text-gray-600 uppercase tracking-widest block">
        {labels[field]}
      </span>
      {field === "status" && (
        <StatusSelect
          value={task.status}
          onSave={(v) => onUpdate(task.id, { status: v })}
        />
      )}
      {field === "priority" && (
        <InlinePriority
          value={task.priority}
          onSave={(v) => onUpdate(task.id, { priority: v })}
        />
      )}
      {field === "deadline" && (
        <InlineDate
          value={task.deadline}
          onSave={(v) => onUpdate(task.id, { deadline: v })}
        />
      )}
      {field === "progress" && (
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all"
              style={{ width: `${task.progress}%` }}
            />
          </div>
          <input
            type="number"
            min={0}
            max={100}
            value={task.progress}
            onChange={(e) =>
              onUpdate(task.id, {
                progress: Math.max(
                  0,
                  Math.min(100, parseInt(e.target.value) || 0),
                ),
              })
            }
            className="w-8 text-[10px] text-gray-500 bg-transparent text-right outline-none font-bold"
          />
          <span className="text-[10px] text-gray-700">%</span>
        </div>
      )}
      {field === "milestone" && (
        <InlineDropdown
          value={task.milestone}
          options={milestones.map((m) => m.name)}
          onSave={(v) => onUpdate(task.id, { milestone: v })}
          onAdd={createMilestone}
          placeholder="None"
        />
      )}
      {field === "project" && (
        <InlineDropdown
          value={task.project}
          options={projects.map((p) => p.name)}
          onSave={(v) => onUpdate(task.id, { project: v })}
          onAdd={createProject}
          placeholder="None"
        />
      )}
      {field === "tags" && (
        <InlineTagsSidebar
          value={tags}
          onSave={(v) => onUpdate(task.id, { tags: v })}
          allTags={allTags}
        />
      )}
    </div>
  );
}
