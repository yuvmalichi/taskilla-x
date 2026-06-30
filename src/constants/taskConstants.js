export const PRIORITIES = [
  {
    value: "urgent",
    label: "Urgent",
    color: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/20",
  },
  {
    value: "high",
    label: "High",
    color: "text-orange-400",
    bg: "bg-orange-500/10",
    border: "border-orange-500/20",
  },
  {
    value: "normal",
    label: "Normal",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
  },
  {
    value: "low",
    label: "Low",
    color: "text-gray-400",
    bg: "bg-gray-500/10",
    border: "border-gray-500/20",
  },
];

export const STATUSES = [
  {
    value: "todo",
    label: "To Do",
    color: "text-gray-400",
    bg: "bg-gray-500/10",
    border: "border-gray-500/20",
  },
  {
    value: "in_progress",
    label: "In Progress",
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
    border: "border-yellow-500/20",
  },
  {
    value: "done",
    label: "Done",
    color: "text-green-400",
    bg: "bg-green-500/10",
    border: "border-green-500/20",
  },
];

export const TAG_PALETTE = [
  "bg-purple-500/20 text-purple-300 border-purple-500/30",
  "bg-pink-500/20 text-pink-300 border-pink-500/30",
  "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
  "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  "bg-amber-500/20 text-amber-300 border-amber-500/30",
  "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
];

export const GROUP_BY_OPTIONS = [
  { value: "priority", label: "Priority" },
  { value: "status", label: "Status" },
  { value: "milestone", label: "Milestone" },
  { value: "project", label: "Project" },
  { value: "tags", label: "Tags" },
];

export const ALL_COL_DEFS = [
  { key: "progress", label: "Progress", width: "100px" },
  { key: "deadline", label: "Deadline", width: "115px" },
  { key: "priority", label: "Priority", width: "90px" },
  { key: "milestone", label: "Milestone", width: "130px" },
  { key: "project", label: "Project", width: "120px" },
  { key: "tags", label: "Tags", width: "145px" },
];

export const TODAY = new Date(2026, 4, 23);
