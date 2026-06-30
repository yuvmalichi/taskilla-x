import sql from "@/app/api/utils/sql";

function parseTags(raw) {
  try {
    return JSON.parse(raw || "[]");
  } catch {
    return [];
  }
}

export async function GET() {
  try {
    const tasks = await sql`SELECT * FROM tasks ORDER BY created_at DESC`;
    return Response.json(tasks.map((t) => ({ ...t, tags: parseTags(t.tags) })));
  } catch (error) {
    console.error("Error fetching tasks:", error);
    return Response.json({ error: "Failed to fetch tasks" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      title,
      description,
      deadline,
      priority,
      milestone,
      project,
      parent_id,
      progress,
      status,
      tags,
    } = body;
    const tagsJson = JSON.stringify(Array.isArray(tags) ? tags : []);

    const [newTask] = await sql`
      INSERT INTO tasks (title, description, deadline, priority, milestone, project, parent_id, progress, status, tags)
      VALUES (
        ${title}, ${description || null}, ${deadline || null}, ${priority || "normal"},
        ${milestone || null}, ${project || null}, ${parent_id || null},
        ${progress || 0}, ${status || "todo"}, ${tagsJson}
      ) RETURNING *
    `;
    return Response.json({ ...newTask, tags: parseTags(newTask.tags) });
  } catch (error) {
    console.error("Error creating task:", error);
    return Response.json({ error: "Failed to create task" }, { status: 500 });
  }
}
