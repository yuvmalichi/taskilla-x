import { useMemo } from "react";
import { buildGroups } from "@/utils/groupBuilder";
import { TaskGroup } from "./TaskGroup";

export function ListView({
  tasks,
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
}) {
  const groups = useMemo(() => buildGroups(tasks, groupBy), [tasks, groupBy]);
  const allTags = useMemo(
    () =>
      [
        ...new Set(
          allTasks.flatMap((t) => (Array.isArray(t.tags) ? t.tags : [])),
        ),
      ].sort(),
    [allTasks],
  );

  return (
    <div className="space-y-6">
      {groups.map((g) => (
        <TaskGroup
          key={g.key}
          group={g}
          allTasks={allTasks}
          groupBy={groupBy}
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
    </div>
  );
}
