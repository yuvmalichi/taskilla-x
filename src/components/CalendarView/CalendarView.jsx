import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
} from "date-fns";
import { cn, getPriority } from "@/utils/taskHelpers";
import { TODAY } from "@/constants/taskConstants";
import { TaskEditorPanel } from "@/components/TaskEditorPanel/TaskEditorPanel";

const LONG_PRESS_MS = 600;

export function CalendarView({
  tasks,
  onUpdate,
  onDelete,
  onCreate,
  onSubtaskToggle,
  milestones,
  projects,
  createMilestone,
  createProject,
}) {
  const [currentMonth, setCurrentMonth] = useState(TODAY);
  const [addingDate, setAddingDate] = useState(null);
  const [editPanel, setEditPanel] = useState(null); // { task, rect }
  const draggingId = useRef(null);
  const containerRef = useRef(null);
  const longPressTimer = useRef(null);

  const days = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfWeek(startOfMonth(currentMonth)),
        end: endOfWeek(endOfMonth(currentMonth)),
      }),
    [currentMonth],
  );

  const tasksByDay = useMemo(() => {
    const map = {};
    tasks.forEach((t) => {
      if (t.deadline) {
        const key = format(new Date(t.deadline), "yyyy-MM-dd");
        if (!map[key]) map[key] = [];
        map[key].push(t);
      }
    });
    return map;
  }, [tasks]);

  const unscheduled = tasks.filter((t) => !t.deadline && !t.parent_id).length;

  useEffect(() => {
    if (!editPanel) return;
    const h = (e) => {
      if (!containerRef.current?.contains(e.target)) setEditPanel(null);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [editPanel]);

  const startLongPress = useCallback(
    (task, e) => {
      e.stopPropagation();
      longPressTimer.current = setTimeout(() => {
        onUpdate(task.id, {
          status: task.status === "done" ? "todo" : "done",
          progress: task.status !== "done" ? 100 : task.progress,
        });
      }, LONG_PRESS_MS);
    },
    [onUpdate],
  );
  const cancelLongPress = () => clearTimeout(longPressTimer.current);

  const handleTaskClick = useCallback((e, task) => {
    e.stopPropagation();
    cancelLongPress();
    const rect = e.currentTarget.getBoundingClientRect();
    setAddingDate(null);
    setEditPanel({ task, rect });
  }, []);

  const handleTaskDblClick = useCallback(
    (e, task) => {
      e.stopPropagation();
      cancelLongPress();
      onUpdate(task.id, {
        status: task.status === "done" ? "todo" : "done",
        progress: task.status !== "done" ? 100 : task.progress,
      });
    },
    [onUpdate],
  );

  const handleDragStart = (e, task) => {
    draggingId.current = task.id;
    e.dataTransfer.effectAllowed = "move";
  };
  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };
  const handleDrop = (e, dateStr) => {
    e.preventDefault();
    if (draggingId.current != null) {
      onUpdate(draggingId.current, { deadline: dateStr });
      draggingId.current = null;
    }
  };

  function getPanelStyle(rect) {
    if (!rect || typeof window === "undefined") return {};
    const W = 340,
      H = 420,
      M = 8;
    const vw = window.innerWidth,
      vh = window.innerHeight;
    let left = rect.left,
      top = rect.bottom + M;
    if (left + W > vw - M) left = vw - W - M;
    if (left < M) left = M;
    if (top + H > vh - M) top = rect.top - H - M;
    if (top < M) top = M;
    return {
      position: "fixed",
      top,
      left,
      width: Math.min(W, vw - 2 * M),
      zIndex: 9999,
    };
  }

  const editTaskData = editPanel?.task;
  const editSubtasks = editTaskData
    ? tasks.filter((t) => t.parent_id === editTaskData.id)
    : [];

  return (
    <div className="space-y-4" ref={containerRef}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3">
          <h2 className="text-base sm:text-xl font-bold text-white">
            {format(currentMonth, "MMM yyyy")}
          </h2>
          <div className="flex items-center bg-white/5 border border-white/10 rounded-lg p-0.5">
            <button
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="p-1.5 hover:bg-white/10 rounded-md transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setCurrentMonth(TODAY)}
              className="px-2.5 py-1 text-xs font-semibold hover:bg-white/10 rounded-md transition-colors"
            >
              Today
            </button>
            <button
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="p-1.5 hover:bg-white/10 rounded-md transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden lg:inline text-[10px] text-gray-600">
            Click date to add · Click task to edit · Double-click/hold to
            complete · Drag to move
          </span>
          <div className="text-xs text-gray-600 bg-white/5 px-2.5 py-1.5 rounded-lg border border-white/10">
            {unscheduled} unscheduled
          </div>
        </div>
      </div>

      <div className="bg-[#161616] rounded-2xl border border-white/[0.07] overflow-hidden">
        <div className="grid grid-cols-7 border-b border-white/5">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d, i) => (
            <div
              key={i}
              className="py-2 text-center text-[9px] sm:text-[10px] font-bold text-gray-600 uppercase tracking-wider border-r border-white/[0.04] last:border-0"
            >
              <span className="sm:hidden">{d}</span>
              <span className="hidden sm:inline">
                {"Sun Mon Tue Wed Thu Fri Sat".split(" ")[i]}
              </span>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7" style={{ minHeight: 460 }}>
          {days.map((day, i) => {
            const key = format(day, "yyyy-MM-dd");
            const dayTasks = tasksByDay[key] || [];
            const inMonth = isSameMonth(day, currentMonth);
            const isToday = isSameDay(day, TODAY);
            const isAdding = addingDate === key;

            return (
              <div
                key={i}
                className={cn(
                  "p-1 sm:p-2 border-r border-b border-white/[0.04] group/cell cursor-pointer",
                  !inMonth && "opacity-25",
                  (i + 1) % 7 === 0 && "border-r-0",
                )}
                style={{ minHeight: 80 }}
                onClick={() => {
                  setEditPanel(null);
                  if (!isAdding) setAddingDate(key);
                }}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, key)}
              >
                <div className="mb-1">
                  <span
                    className={cn(
                      "w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center rounded-full text-[10px] sm:text-[11px] font-bold",
                      isToday
                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                        : "text-gray-600",
                    )}
                  >
                    {format(day, "d")}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {dayTasks.slice(0, 3).map((t) => {
                    const pr = getPriority(t.priority);
                    return (
                      <div
                        key={t.id}
                        draggable
                        onDragStart={(e) => {
                          e.stopPropagation();
                          handleDragStart(e, t);
                        }}
                        onMouseDown={(e) => startLongPress(t, e)}
                        onMouseUp={cancelLongPress}
                        onMouseLeave={cancelLongPress}
                        onTouchStart={(e) => startLongPress(t, e)}
                        onTouchEnd={cancelLongPress}
                        onClick={(e) => handleTaskClick(e, t)}
                        onDoubleClick={(e) => handleTaskDblClick(e, t)}
                        className={cn(
                          "px-1 sm:px-1.5 py-0.5 sm:py-1 rounded text-[8px] sm:text-[9px] font-semibold border cursor-grab active:cursor-grabbing hover:brightness-125 select-none transition-all",
                          pr.color,
                          pr.bg,
                          pr.border,
                          t.status === "done" && "opacity-40 line-through",
                        )}
                      >
                        <span className="block truncate">{t.title}</span>
                      </div>
                    );
                  })}
                  {dayTasks.length > 3 && (
                    <div className="text-[8px] text-gray-700 px-1">
                      +{dayTasks.length - 3}
                    </div>
                  )}
                  {isAdding && (
                    <div onClick={(e) => e.stopPropagation()}>
                      <input
                        autoFocus
                        type="text"
                        placeholder="Task name…"
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && e.target.value.trim()) {
                            onCreate({
                              title: e.target.value.trim(),
                              deadline: key,
                            });
                            e.target.value = "";
                            setAddingDate(null);
                          }
                          if (e.key === "Escape") setAddingDate(null);
                        }}
                        onBlur={() => setAddingDate(null)}
                        className="w-full bg-white/10 border border-blue-500/40 rounded text-[10px] text-white placeholder:text-gray-500 px-1.5 py-1 outline-none mt-0.5"
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {editPanel && (
          <motion.div
            key="ep"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.12 }}
            style={getPanelStyle(editPanel.rect)}
            onClick={(e) => e.stopPropagation()}
          >
            <TaskEditorPanel
              task={editTaskData}
              subtasks={editSubtasks}
              visibleCols={new Set()}
              isNew={false}
              onUpdate={(id, u) => {
                onUpdate(id, u);
                setEditPanel((p) =>
                  p ? { ...p, task: { ...p.task, ...u } } : null,
                );
              }}
              onDelete={() => {
                onDelete(editTaskData.id);
                setEditPanel(null);
              }}
              onClose={() => setEditPanel(null)}
              onCreate={onCreate}
              onSubtaskToggle={onSubtaskToggle}
              onDeleteSub={(id) => onDelete(id)}
              milestones={milestones}
              projects={projects}
              createMilestone={createMilestone}
              createProject={createProject}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
