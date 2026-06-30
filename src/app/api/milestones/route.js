import sql from "@/app/api/utils/sql";

export async function GET() {
  try {
    const rows = await sql`SELECT * FROM milestones ORDER BY name ASC`;
    return Response.json(rows);
  } catch (error) {
    console.error("Error fetching milestones:", error);
    return Response.json(
      { error: "Failed to fetch milestones" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const { name } = await request.json();
    if (!name?.trim())
      return Response.json({ error: "Name required" }, { status: 400 });
    const [row] = await sql`
      INSERT INTO milestones (name) VALUES (${name.trim()})
      ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
      RETURNING *
    `;
    return Response.json(row);
  } catch (error) {
    console.error("Error creating milestone:", error);
    return Response.json(
      { error: "Failed to create milestone" },
      { status: 500 },
    );
  }
}
