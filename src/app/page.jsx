"use client";
import React, {
  useState,
  useMemo,
  useRef,
  useCallback,
  useEffect,
} from "react";
import {
  Search,
  ChevronDown,
  LayoutList,
  Plus,
  EyeOff,
  Loader2,
  Columns,
  Check,
  Calendar as CalendarIcon,
  X,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/utils/taskHelpers";
import { ALL_COL_DEFS, GROUP_BY_OPTIONS } from "@/constants/taskConstants";
import { useOutsideClick } from "@/hooks/useOutsideClick";
import { TaskEditorPanel } from "@/components/TaskEditorPanel/TaskEditorPanel";
import { ListView } from "@/components/ListView/ListView";
import { CalendarView } from "@/components/CalendarView/CalendarView";

export default function TaskManager() {
  const [view, setView] = useState("list");
  const [hideDone, setHideDone] = useState(false);
  const [search, setSearch] = useState("");
  const [showNewPanel, setShowNewPanel] = useState(false);
  const [groupBy, setGroupBy] = useState("priority");
  const [visibleCols, setVisibleCols] = useState(
    new Set(ALL_COL_DEFS.map((c) => c.key)),
  );
  const [showGroupMenu, setShowGroupMenu] = useState(false);
  const [showColMenu, setShowColMenu] = useState(false);

  const groupRef = useRef(null);
  const colRef = useRef(null);
  const newPanelRef = useRef(null);
  const qc = useQueryClient();

  useOutsideClick(
    groupRef,
    useCallback(() => setShowGroupMenu(false), []),
  );
  useOutsideClick(
    colRef,
    useCallback(() => setShowColMenu(false), []),
  );
  useOutsideClick(
    newPanelRef,
    useCallback(() => setShowNewPanel(false), []),
  );

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: () => fetch("/api/tasks").then((r) => r.json()),
  });
  const { data: milestones = [] } = useQuery({
    queryKey: ["milestones"],
    queryFn: () => fetch("/api/milestones").then((r) => r.json()),
  });
  const { data: projects = [] } = useQuery({
    queryKey: ["projects"],
    queryFn: () => fetch("/api/projects").then((r) => r.json()),
  });

  const post = (url, body) =>
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then((r) => r.json());

  const createMilestone = useMutation({
    mutationFn: (name) => post("/api/milestones", { name }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["milestones"] }),
  });
  const createProject = useMutation({
    mutationFn: (name) => post("/api/projects", { name }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["projects"] }),
  });

  const createMut = useMutation({
    mutationFn: (body) => post("/api/tasks", body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["milestones"] });
      qc.invalidateQueries({ queryKey: ["projects"] });
    },
  });
  const updateMut = useMutation({
    mutationFn: ({ id, ...u }) =>
      fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(u),
      }).then((r) => r.json()),
    onMutate: async ({ id, ...u }) => {
      await qc.cancelQueries({ queryKey: ["tasks"] });
      const prev = qc.getQueryData(["tasks"]);
      qc.setQueryData(["tasks"], (old) =>
        old.map((t) => (t.id === id ? { ...t, ...u } : t)),
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => qc.setQueryData(["tasks"], ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });
  const deleteMut = useMutation({
    mutationFn: (id) => fetch(`/api/tasks/${id}`, { method: "DELETE" }),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["tasks"] });
      const prev = qc.getQueryData(["tasks"]);
      qc.setQueryData(["tasks"], (old) =>
        old.filter((t) => t.id !== id && t.parent_id !== id),
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => qc.setQueryData(["tasks"], ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });

  const handleUpdate = useCallback(
    (id, u) => updateMut.mutate({ id, ...u }),
    [updateMut],
  );
  const handleDelete = useCallback((id) => deleteMut.mutate(id), [deleteMut]);
  const handleCreate = useCallback(
    (body) => createMut.mutate(body),
    [createMut],
  );
  const handleSubtaskToggle = useCallback(
    (subtask) => {
      const newStatus = subtask.status === "done" ? "todo" : "done";
      updateMut.mutate({ id: subtask.id, status: newStatus });
      if (subtask.parent_id) {
        const siblings = tasks.filter((t) => t.parent_id === subtask.parent_id);
        const doneCount = siblings.filter((t) =>
          t.id === subtask.id ? newStatus === "done" : t.status === "done",
        ).length;
        updateMut.mutate({
          id: subtask.parent_id,
          progress:
            siblings.length > 0
              ? Math.round((doneCount / siblings.length) * 100)
              : 0,
        });
      }
    },
    [tasks, updateMut],
  );

  const filtered = useMemo(
    () =>
      tasks.filter((t) => {
        if (hideDone && t.status === "done") return false;
        if (search && !t.title.toLowerCase().includes(search.toLowerCase()))
          return false;
        return true;
      }),
    [tasks, hideDone, search],
  );

  const toggleCol = (key) =>
    setVisibleCols((prev) => {
      const s = new Set(prev);
      s.has(key) ? s.delete(key) : s.add(key);
      return s;
    });

  const shared = {
    onUpdate: handleUpdate,
    onDelete: handleDelete,
    onCreate: handleCreate,
    onSubtaskToggle: handleSubtaskToggle,
    milestones,
    projects,
    createMilestone: createMilestone.mutate,
    createProject: createProject.mutate,
  };

  return (
    <div className="min-h-screen bg-[#111111] text-gray-200 font-sans">
      <header className="border-b border-white/5 px-3 sm:px-6 py-3 flex items-center gap-2 sticky top-0 bg-[#111111]/95 backdrop-blur-md z-50">
        <div className="relative flex-1 min-w-0 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600" />
          <input
            type="text"
            placeholder="Search tasks…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/40 placeholder:text-gray-700"
          />
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {/* View toggle */}
          <div className="flex items-center bg-white/5 rounded-lg p-0.5 border border-white/10">
            <button
              onClick={() => setView("list")}
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all",
                view === "list"
                  ? "bg-white/10 text-white"
                  : "text-gray-500 hover:text-white",
              )}
            >
              <LayoutList className="w-3.5 h-3.5" />
              <span className="hidden sm:inline ml-1">List</span>
            </button>
            <button
              onClick={() => setView("calendar")}
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all",
                view === "calendar"
                  ? "bg-white/10 text-white"
                  : "text-gray-500 hover:text-white",
              )}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline ml-1">Calendar</span>
            </button>
          </div>

          <div className="h-5 w-px bg-white/10 hidden sm:block" />

          <button
            onClick={() => setHideDone(!hideDone)}
            className={cn(
              "hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium hover:bg-white/5 transition-all",
              hideDone ? "text-blue-400" : "text-gray-500",
            )}
          >
            <EyeOff className="w-3.5 h-3.5" />
            <span className="hidden lg:inline ml-1">Hide done</span>
          </button>

          {/* Group by */}
          {view === "list" && (
            <div className="relative hidden sm:block" ref={groupRef}>
              <button
                onClick={() => {
                  setShowGroupMenu(!showGroupMenu);
                  setShowColMenu(false);
                  setShowNewPanel(false);
                }}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium hover:bg-white/5 border transition-all",
                  showGroupMenu
                    ? "bg-white/10 text-white border-white/10"
                    : "text-gray-500 border-transparent",
                )}
              >
                <ChevronDown className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Group:</span>
                <span className="text-gray-200">
                  {GROUP_BY_OPTIONS.find((o) => o.value === groupBy)?.label}
                </span>
              </button>
              <AnimatePresence>
                {showGroupMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className="absolute right-0 top-full mt-1 z-50 bg-[#1e1e1e] border border-white/10 rounded-xl shadow-2xl w-40 overflow-hidden"
                  >
                    {GROUP_BY_OPTIONS.map((o) => (
                      <button
                        key={o.value}
                        onClick={() => {
                          setGroupBy(o.value);
                          setShowGroupMenu(false);
                        }}
                        className={cn(
                          "w-full flex items-center justify-between px-4 py-2.5 text-xs hover:bg-white/5",
                          groupBy === o.value
                            ? "text-blue-400"
                            : "text-gray-400",
                        )}
                      >
                        {o.label}{" "}
                        {groupBy === o.value && <Check className="w-3 h-3" />}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Fields */}
          {view === "list" && (
            <div className="relative hidden sm:block" ref={colRef}>
              <button
                onClick={() => {
                  setShowColMenu(!showColMenu);
                  setShowGroupMenu(false);
                  setShowNewPanel(false);
                }}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium hover:bg-white/5 border transition-all",
                  showColMenu
                    ? "bg-white/10 text-white border-white/10"
                    : "text-gray-500 border-transparent",
                )}
              >
                <Columns className="w-3.5 h-3.5" />
                <span className="hidden lg:inline ml-1">Fields</span>
              </button>
              <AnimatePresence>
                {showColMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className="absolute right-0 top-full mt-1 z-50 bg-[#1e1e1e] border border-white/10 rounded-xl shadow-2xl w-44 p-1.5"
                  >
                    {ALL_COL_DEFS.map((col) => (
                      <button
                        key={col.key}
                        onClick={() => toggleCol(col.key)}
                        className="w-full flex items-center gap-3 px-3 py-2 text-xs rounded-lg hover:bg-white/5 transition-colors"
                      >
                        <div
                          className={cn(
                            "w-4 h-4 rounded border flex items-center justify-center shrink-0",
                            visibleCols.has(col.key)
                              ? "bg-blue-600 border-blue-500"
                              : "border-white/20",
                          )}
                        >
                          {visibleCols.has(col.key) && (
                            <Check className="w-2.5 h-2.5 text-white" />
                          )}
                        </div>
                        <span
                          className={
                            visibleCols.has(col.key)
                              ? "text-gray-300"
                              : "text-gray-600"
                          }
                        >
                          {col.label}
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* New Task — inline dropdown panel */}
          <div className="relative" ref={newPanelRef}>
            <button
              onClick={() => {
                setShowNewPanel(!showNewPanel);
                setShowGroupMenu(false);
                setShowColMenu(false);
              }}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3 py-2 rounded-lg text-sm font-semibold shadow-lg shadow-blue-600/20 active:scale-95 transition-all"
            >
              {showNewPanel ? (
                <X className="w-4 h-4" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">New Task</span>
            </button>
            <AnimatePresence>
              {showNewPanel && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  className="absolute right-0 top-full mt-2 z-[100] w-[360px] max-w-[calc(100vw-1.5rem)]"
                >
                  <TaskEditorPanel
                    isNew
                    milestones={milestones}
                    projects={projects}
                    createMilestone={createMilestone.mutate}
                    createProject={createProject.mutate}
                    onSave={(data) => {
                      handleCreate(data);
                      setShowNewPanel(false);
                    }}
                    onClose={() => setShowNewPanel(false)}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <main className="p-3 sm:p-6">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2
              className="w-8 h-8 text-gray-600"
              style={{ animation: "spin 1s linear infinite" }}
            />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {view === "list" ? (
              <motion.div
                key="list"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                <ListView
                  tasks={filtered}
                  allTasks={tasks}
                  groupBy={groupBy}
                  visibleCols={visibleCols}
                  {...shared}
                />
              </motion.div>
            ) : (
              <motion.div
                key="cal"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                <CalendarView tasks={filtered} {...shared} />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>

      <style jsx global>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: #3a3a3a; }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(0.4); cursor: pointer; }
        select option { background: #1e1e1e; color: #ccc; }
      `}</style>
    </div>
  );
}
