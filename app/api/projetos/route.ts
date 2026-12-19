import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const sql = getDb();

    const projetos = await sql`
      SELECT *
      FROM projetos
      ORDER BY criado_em DESC
    `;

    return NextResponse.json(projetos);

  } catch (error) {
    console.error("Erro ao buscar projetos:", error);

    return NextResponse.json(
      { error: "Erro ao buscar projetos" },
      { status: 500 }
    );
  }
}
