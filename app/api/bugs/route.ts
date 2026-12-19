import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { bugSchema } from "@/lib/bugs";

export async function GET() {
  try {
    const sql = getDb();

    const bugs = await sql`
      SELECT b.*, p.nome AS projeto_nome
      FROM bugs b
      LEFT JOIN projetos p ON p.id = b.projeto_id
      ORDER BY b.criado_em DESC
    `;

    return NextResponse.json(bugs);

  } catch (error) {
    console.error("Erro ao consultar bugs:", error);

    return NextResponse.json(
      { error: "Erro ao consultar bugs" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const resultado = bugSchema.safeParse(body);

    if (!resultado.success) {
      return NextResponse.json(
        {
          error: "Dados inválidos",
          detalhes: resultado.error.issues
        },
        { status: 400 }
      );
    }

    const d = resultado.data;
    const sql = getDb();

    const registros = await sql`
      INSERT INTO bugs (
        projeto_id, titulo, descricao, hipoteses,
        causa_confirmada, solucao, justificativa,
        validacao, prevencao, status
      )
      VALUES (
        ${d.projeto_id ?? null},
        ${d.titulo},
        ${d.descricao},
        ${d.hipoteses ?? null},
        ${d.causa_confirmada ?? null},
        ${d.solucao ?? null},
        ${d.justificativa ?? null},
        ${d.validacao ?? null},
        ${d.prevencao ?? null},
        ${d.status}
      )
      RETURNING *
    `;

    return NextResponse.json(registros[0], { status: 201 });

  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23503"
    ) {
      return NextResponse.json(
        { error: "Projeto não encontrado" },
        { status: 400 }
      );
    }

    console.error("Erro ao cadastrar bug:", error);

    return NextResponse.json(
      { error: "Erro ao cadastrar bug" },
      { status: 500 }
    );
  }
}
