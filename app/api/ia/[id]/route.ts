import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { recursoIASchema } from "@/lib/ia";
import { idValido } from "@/lib/ids";

type Contexto = {
  params: Promise<{ id: string }>;
};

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
      UPDATE recursos_ia
      SET projeto_id = ${d.projeto_id ?? null},
          nome = ${d.nome},
          tipo = ${d.tipo},
          objetivo = ${d.objetivo},
          provedor = ${d.provedor ?? null},
          modelo = ${d.modelo ?? null},
          instrucoes = ${d.instrucoes},
          exemplo = ${d.exemplo ?? null},
          versao = ${d.versao},
          status = ${d.status},
          atualizado_em = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    if (registros.length === 0) {
      return NextResponse.json(
        { error: "Recurso não encontrado" },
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

    console.error("Erro ao atualizar recurso de IA:", error);

    return NextResponse.json(
      { error: "Erro ao atualizar recurso" },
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
      DELETE FROM recursos_ia
      WHERE id = ${id}
      RETURNING id
    `;

    if (registros.length === 0) {
      return NextResponse.json(
        { error: "Recurso não encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      mensagem: "Recurso excluído com sucesso"
    });

  } catch (error) {
    console.error("Erro ao excluir recurso de IA:", error);

    return NextResponse.json(
      { error: "Erro ao excluir recurso" },
      { status: 500 }
    );
  }
}
