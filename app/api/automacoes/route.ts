import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { automacaoSchema } from "@/lib/automacoes";

export async function GET() {
  try {
    const sql = getDb();

    const automacoes = await sql`
      SELECT a.*, p.nome AS projeto_nome
      FROM automacoes a
      LEFT JOIN projetos p ON p.id = a.projeto_id
      ORDER BY a.criado_em DESC
    `;

    return NextResponse.json(automacoes);

  } catch (error) {
    console.error("Erro ao consultar automações:", error);

    return NextResponse.json(
      { error: "Erro ao consultar automações" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const resultado = automacaoSchema.safeParse(body);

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

    const fluxo = d.fluxo_json == null
      ? null
      : JSON.stringify(d.fluxo_json);

    const registros = await sql`
      INSERT INTO automacoes (
        projeto_id, nome, descricao, plataforma,
        versao, fluxo_json, instrucoes, status
      )
      VALUES (
        ${d.projeto_id ?? null},
        ${d.nome},
        ${d.descricao ?? null},
        ${d.plataforma},
        ${d.versao},
        ${fluxo}::jsonb,
        ${d.instrucoes ?? null},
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

    console.error("Erro ao cadastrar automação:", error);

    return NextResponse.json(
      { error: "Erro ao cadastrar automação" },
      { status: 500 }
    );
  }
}
