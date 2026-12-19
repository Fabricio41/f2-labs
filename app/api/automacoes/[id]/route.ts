import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { automacaoSchema } from "@/lib/automacoes";

type Contexto = {
  params: Promise<{ id: string }>;
};

function idValido(id: string) {
  return /^[1-9]\d{0,18}$/.test(id) &&
    BigInt(id) <= BigInt("9223372036854775807");
}

export async function PUT(
  request: Request,
  { params }: Contexto
) {
  try {
    const { id } = await params;

    if (!idValido(id)) {
      return NextResponse.json(
        { error: "ID inválido" }, { status: 400 }
      );
    }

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
      UPDATE automacoes
      SET projeto_id = ${d.projeto_id ?? null},
          nome = ${d.nome},
          descricao = ${d.descricao ?? null},
          plataforma = ${d.plataforma},
          versao = ${d.versao},
          fluxo_json = ${fluxo}::jsonb,
          instrucoes = ${d.instrucoes ?? null},
          status = ${d.status},
          atualizado_em = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    if (registros.length === 0) {
      return NextResponse.json(
        { error: "Automação não encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json(registros[0]);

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

    console.error("Erro ao atualizar automação:", error);

    return NextResponse.json(
      { error: "Erro ao atualizar automação" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: Contexto
) {
  try {
    const { id } = await params;

    if (!idValido(id)) {
      return NextResponse.json(
        { error: "ID inválido" }, { status: 400 }
      );
    }

    const sql = getDb();

    const registros = await sql`
      DELETE FROM automacoes
      WHERE id = ${id}
      RETURNING id
    `;

    if (registros.length === 0) {
      return NextResponse.json(
        { error: "Automação não encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      mensagem: "Automação excluída com sucesso"
    });

  } catch (error) {
    console.error("Erro ao excluir automação:", error);

    return NextResponse.json(
      { error: "Erro ao excluir automação" },
      { status: 500 }
    );
  }
}
