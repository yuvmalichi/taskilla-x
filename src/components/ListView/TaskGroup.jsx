import { useState, useRef, useEffect } from "react";
import { ChevronDown, ChevronRight, Plus, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn, tagColor } from "@/utils/taskHelpers";
import { ALL_COL_DEFS } from "@/constants/taskConstants";
import { TaskRow } from "./TaskRow";

export function TaskGroup({
  group,
  allTasks,
  groupBy,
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
  const [expanded, setExpanded] = useState(true);
  const [addingTask, setAddingTask] = useState(false);
  const addRef = useRef(null);
  useEffect(() => {
    if (addingTask) addRef.current?.focus();
  }, [addingTask]);

  const done = group.tasks.filter((t) => t.status === "done").length;
  const pct =
    group.tasks.length > 0 ? Math.round((done / group.tasks.length) * 100) : 0;

  const colWidths = ALL_COL_DEFS.filter((c) => visibleCols.has(c.key))
    .map((c) => c.width)
    .join(" ");
  const gridTemplate = `36px 1fr ${colWidths} 32px`;

  const bc = group.badge;
  const badgeClass = bc
    ? cn(
        "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border",
        bc.color,
        bc.bg,
        bc.border,
      )
    : group.isTag
      ? cn(
          "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border",
          tagColor(group.key),
        )
      : "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border text-gray-400 bg-white/5 border-white/10";

  const handleAddKey = (e) => {
    if (e.key === "Enter" && e.target.value.trim()) {
      const payload = { title: e.target.value.trim() };
      if (groupBy === "priority") payload.priority = group.key;
      if (groupBy === "status")
        payload.status = group.key === "__none__" ? undefined : group.key;
      if (groupBy === "milestone")
        payload.milestone = group.key === "__none__" ? null : group.key;
      if (groupBy === "project")
        payload.project = group.key === "__none__" ? null : group.key;
      if (groupBy === "tags" && group.key !== "__untagged__")
        payload.tags = [group.key];
      onCreate(payload);
      e.target.value = "";
      setAddingTask(false);
    }
    if (e.key === "Escape") setAddingTask(false);
  };

  return (
    <div>
      <div
        className="flex items-center gap-3 px-2 py-2 cursor-pointer hover:bg-white/[0.02] rounded-lg mb-1.5 select-none"
        onClick={() => setExpanded(!expanded)}
      >
        <button className="text-gray-600">
          {expanded ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>
        <span className={badgeClass}>{group.label}</span>
        <span className="text-[11px] text-gray-600">
          {group.tasks.length} tasks · {done} done
        </span>
        <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-700"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="text-[10px] text-gray-700 font-bold">{pct}%</span>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-xl border border-white/[0.07] overflow-visible bg-[#161616]">
              {/* Header row */}
              <div
                className="grid items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-white/[0.025] text-[9px] font-bold text-gray-600 uppercase tracking-widest"
                style={{ gridTemplateColumns: gridTemplate }}
              >
                <div />
                <div>Task</div>
                {ALL_COL_DEFS.filter((c) => visibleCols.has(c.key)).map((c) => (
                  <div key={c.key}>{c.label}</div>
                ))}
                <div />
              </div>

              {group.tasks.length === 0 && !addingTask && (
                <div className="py-6 text-center text-xs text-gray-700">
                  No tasks — add one below
                </div>
              )}
              {group.tasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  subtasks={allTasks.filter((t) => t.parent_id === task.id)}
                  gridTemplate={gridTemplate}
                  visibleCols={visibleCols}
                  onUpdate={onUpdate}
                  onDelete={onDelete}
                  onCreate={onCreate}
                  onSubtaskToggle={onSubtaskToggle}
                  milestones={milestones}
                  projects={projects}
                  createMilestone={createMilestone}
                  createProject={createProject}
                  allTags={allTags}
                />
              ))}

              {addingTask && (
                <div
                  className="grid items-center gap-2 px-4 py-3 border-t border-white/5"
                  style={{ gridTemplateColumns: gridTemplate }}
                >
                  <div />
                  <input
                    ref={addRef}
                    type="text"
                    placeholder="Task name… Enter to save · Esc to cancel"
                    onKeyDown={handleAddKey}
                    onBlur={() => setAddingTask(false)}
                    className="bg-transparent border-b border-blue-500/40 text-sm text-white placeholder:text-gray-600 outline-none py-0.5"
                  />
                  {ALL_COL_DEFS.filter((c) => visibleCols.has(c.key)).map(
                    (c) => (
                      <div key={c.key} />
                    ),
                  )}
                  <button
                    onClick={() => setAddingTask(false)}
                    className="text-gray-700 hover:text-gray-400"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="px-4 py-2 border-t border-white/[0.04]">
                <button
                  onClick={() => setAddingTask(true)}
                  className="flex items-center gap-2 text-xs text-gray-600 hover:text-gray-300 transition-colors py-1 group"
                >
                  <Plus className="w-3.5 h-3.5 group-hover:text-blue-400 transition-colors" />{" "}
                  Add task
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
