import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!/^[1-9]\d*$/.test(id) ||
        BigInt(id) > BigInt("9223372036854775807")) {
      return NextResponse.json(
        { error: "ID inválido" },
        { status: 400 }
      );
    }

    const sql = getDb();

    const projeto = await sql`
      DELETE FROM projetos
      WHERE id = ${id}
      RETURNING id
    `;

    if (projeto.length === 0) {
      return NextResponse.json(
        { error: "Projeto não encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      mensagem: "Projeto excluído com sucesso"
    });

  } catch (error) {
    console.error("Erro ao excluir projeto:", error);

    return NextResponse.json(
      { error: "Erro ao excluir projeto" },
      { status: 500 }
    );
  }
}
