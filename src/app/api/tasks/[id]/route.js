import sql from "@/app/api/utils/sql";

function parseTags(raw) {
  try {
    return JSON.parse(raw || "[]");
  } catch {
    return [];
  }
}

export async function PATCH(request, { params }) {
  const { id } = params;
  try {
    const body = await request.json();

    const ALLOWED = [
      "title",
      "description",
      "status",
      "progress",
      "deadline",
      "priority",
      "milestone",
      "project",
      "parent_id",
      "tags",
    ];
    const fields = Object.keys(body).filter((k) => ALLOWED.includes(k));

    if (fields.length === 0) {
      return Response.json(
        { error: "No valid fields to update" },
        { status: 400 },
      );
    }

    // Serialize tags as JSON string
    const processedBody = { ...body };
    if (fields.includes("tags")) {
      processedBody.tags = JSON.stringify(
        Array.isArray(body.tags) ? body.tags : [],
      );
    }

    const setClause = fields.map((f, i) => `${f} = $${i + 1}`).join(", ");
    const values = fields.map((f) => processedBody[f]);
    values.push(id);

    const [updatedTask] = await sql(
      `UPDATE tasks SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = $${values.length} RETURNING *`,
      values,
    );

    if (!updatedTask)
      return Response.json({ error: "Task not found" }, { status: 404 });
    return Response.json({ ...updatedTask, tags: parseTags(updatedTask.tags) });
  } catch (error) {
    console.error("Error updating task:", error);
    return Response.json({ error: "Failed to update task" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { id } = params;
  try {
    const [deletedTask] =
      await sql`DELETE FROM tasks WHERE id = ${id} RETURNING *`;
    if (!deletedTask)
      return Response.json({ error: "Task not found" }, { status: 404 });
    return Response.json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error("Error deleting task:", error);
    return Response.json({ error: "Failed to delete task" }, { status: 500 });
  }
}
