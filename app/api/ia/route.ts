import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { recursoIASchema } from "@/lib/ia";

export async function GET() {
  try {
    const sql = getDb();

    const recursos = await sql`
      SELECT r.*, p.nome AS projeto_nome
      FROM recursos_ia r
      LEFT JOIN projetos p ON p.id = r.projeto_id
      ORDER BY r.criado_em DESC
    `;

    return NextResponse.json(recursos);

  } catch (error) {
    console.error("Erro ao consultar recursos de IA:", error);

    return NextResponse.json(
      { error: "Erro ao consultar recursos de IA" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const resultado = recursoIASchema.safeParse(body);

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
      INSERT INTO recursos_ia (
        projeto_id, nome, tipo, objetivo,
        provedor, modelo, instrucoes,
        exemplo, versao, status
      )
      VALUES (
        ${d.projeto_id ?? null},
        ${d.nome},
        ${d.tipo},
        ${d.objetivo},
        ${d.provedor ?? null},
        ${d.modelo ?? null},
        ${d.instrucoes},
        ${d.exemplo ?? null},
        ${d.versao},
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

    console.error("Erro ao cadastrar recurso de IA:", error);

    return NextResponse.json(
      { error: "Erro ao cadastrar recurso de IA" },
      { status: 500 }
    );
  }
}
