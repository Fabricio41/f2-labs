import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const sql = getDb();

    const [contagens, recentes] = await Promise.all([
      sql`
        SELECT
          (SELECT COUNT(*) FROM projetos) AS projetos,
          (SELECT COUNT(*) FROM codigos) AS codigos
      `,
      sql`
        SELECT id, nome, status
        FROM projetos
        ORDER BY criado_em DESC, id DESC
        LIMIT 5
      `
    ]);

    return NextResponse.json({
      projetos: Number(contagens[0].projetos),
      codigos: Number(contagens[0].codigos),
      recentes
    });

  } catch (error) {
    console.error("Erro no dashboard:", error);

    return NextResponse.json(
      { error: "Erro ao consultar indicadores" },
      { status: 500 }
    );
  }
}
