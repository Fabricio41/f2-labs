import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { bugSchema } from "@/lib/bugs";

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
        { error: "ID inválido" },
        { status: 400 }
      );
    }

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
      UPDATE bugs
      SET projeto_id = ${d.projeto_id ?? null},
          titulo = ${d.titulo},
          descricao = ${d.descricao},
          hipoteses = ${d.hipoteses ?? null},
          causa_confirmada = ${d.causa_confirmada ?? null},
          solucao = ${d.solucao ?? null},
          justificativa = ${d.justificativa ?? null},
          validacao = ${d.validacao ?? null},
          prevencao = ${d.prevencao ?? null},
          status = ${d.status},
          atualizado_em = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    if (registros.length === 0) {
      return NextResponse.json(
        { error: "Bug não encontrado" },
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

    console.error("Erro ao atualizar bug:", error);

    return NextResponse.json(
      { error: "Erro ao atualizar bug" },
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
        { error: "ID inválido" },
        { status: 400 }
      );
    }

    const sql = getDb();

    const registros = await sql`
      DELETE FROM bugs
      WHERE id = ${id}
      RETURNING id
    `;

    if (registros.length === 0) {
      return NextResponse.json(
        { error: "Bug não encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      mensagem: "Bug excluído com sucesso"
    });

  } catch (error) {
    console.error("Erro ao excluir bug:", error);

    return NextResponse.json(
      { error: "Erro ao excluir bug" },
      { status: 500 }
    );
  }
}
