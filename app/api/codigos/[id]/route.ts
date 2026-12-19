import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { codigoSchema } from "@/lib/codigos";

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
    const resultado = codigoSchema.safeParse(body);

    if (!resultado.success) {
      return NextResponse.json(
        { error: "Dados inválidos" }, { status: 400 }
      );
    }

    const dados = resultado.data;
    const sql = getDb();

    const registros = await sql`
      UPDATE codigos
      SET titulo = ${dados.titulo},
          descricao = ${dados.descricao ?? null},
          linguagem = ${dados.linguagem},
          categoria = ${dados.categoria},
          codigo = ${dados.codigo},
          explicacao = ${dados.explicacao ?? null},
          exemplo = ${dados.exemplo ?? null},
          atualizado_em = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    if (registros.length === 0) {
      return NextResponse.json(
        { error: "Código não encontrado" }, { status: 404 }
      );
    }

    return NextResponse.json(registros[0]);

  } catch (error) {
    console.error("Erro ao atualizar código:", error);

    return NextResponse.json(
      { error: "Erro ao atualizar código" }, { status: 500 }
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
      DELETE FROM codigos
      WHERE id = ${id}
      RETURNING id
    `;

    if (registros.length === 0) {
      return NextResponse.json(
        { error: "Código não encontrado" }, { status: 404 }
      );
    }

    return NextResponse.json({
      mensagem: "Código excluído com sucesso"
    });

  } catch (error) {
    console.error("Erro ao excluir código:", error);

    return NextResponse.json(
      { error: "Erro ao excluir código" }, { status: 500 }
    );
  }
}
