import { PRIORITIES, STATUSES } from "@/constants/taskConstants";

export function buildGroups(tasks, groupBy) {
  const parentTasks = tasks.filter((t) => !t.parent_id);

  if (groupBy === "priority") {
    return PRIORITIES.map((p) => ({
      key: p.value,
      label: p.label,
      badge: p,
      tasks: parentTasks.filter((t) => t.priority === p.value),
    }));
  }

  if (groupBy === "status") {
    return STATUSES.map((s) => ({
      key: s.value,
      label: s.label,
      badge: s,
      tasks: parentTasks.filter((t) => t.status === s.value),
    }));
  }

  if (groupBy === "milestone") {
    const vals = [...new Set(parentTasks.map((t) => t.milestone || ""))].sort();
    return vals.map((v) => ({
      key: v || "__none__",
      label: v || "No Milestone",
      badge: null,
      tasks: parentTasks.filter((t) => (t.milestone || "") === v),
    }));
  }

  if (groupBy === "project") {
    const vals = [...new Set(parentTasks.map((t) => t.project || ""))].sort();
    return vals.map((v) => ({
      key: v || "__none__",
      label: v || "No Project",
      badge: null,
      tasks: parentTasks.filter((t) => (t.project || "") === v),
    }));
  }

  if (groupBy === "tags") {
    const allTags = [
      ...new Set(
        parentTasks.flatMap((t) => (Array.isArray(t.tags) ? t.tags : [])),
      ),
    ].sort();
    const groups = allTags.map((tag) => ({
      key: tag,
      label: tag,
      badge: null,
      isTag: true,
      tasks: parentTasks.filter(
        (t) => Array.isArray(t.tags) && t.tags.includes(tag),
      ),
    }));
    const untagged = parentTasks.filter(
      (t) => !Array.isArray(t.tags) || t.tags.length === 0,
    );
    if (untagged.length > 0 || groups.length === 0)
      groups.push({
        key: "__untagged__",
        label: "Untagged",
        badge: null,
        tasks: untagged,
      });
    return groups;
  }

  return [];
}
