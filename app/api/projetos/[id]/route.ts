import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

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

    const dados = await request.json().catch(() => null);

    if (!dados || typeof dados.nome !== "string" ||
        !dados.nome.trim() || dados.nome.trim().length > 150) {
      return NextResponse.json(
        { error: "Nome inválido" }, { status: 400 }
      );
    }

    const statusPermitidos = [
      "planejamento",
      "desenvolvimento",
      "teste",
      "concluido"
    ];

    if (!statusPermitidos.includes(dados.status)) {
      return NextResponse.json(
        { error: "Status inválido" }, { status: 400 }
      );
    }

    for (const campo of ["descricao", "tecnologias", "repositorio"]) {
      if (dados[campo] != null && typeof dados[campo] !== "string") {
        return NextResponse.json(
          { error: `Campo inválido: ${campo}` },
          { status: 400 }
        );
      }
    }

    const sql = getDb();

    const projeto = await sql`
      UPDATE projetos
      SET nome = ${dados.nome.trim()},
          descricao = ${dados.descricao ?? null},
          tecnologias = ${dados.tecnologias ?? null},
          repositorio = ${dados.repositorio ?? null},
          status = ${dados.status}
      WHERE id = ${id}
      RETURNING *
    `;

    if (projeto.length === 0) {
      return NextResponse.json(
        { error: "Projeto não encontrado" }, { status: 404 }
      );
    }

    return NextResponse.json(projeto[0]);

  } catch (error) {
    console.error("Erro ao atualizar projeto:", error);

    return NextResponse.json(
      { error: "Erro ao atualizar projeto" }, { status: 500 }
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

    const projeto = await sql`
      DELETE FROM projetos
      WHERE id = ${id}
      RETURNING id
    `;

    if (projeto.length === 0) {
      return NextResponse.json(
        { error: "Projeto não encontrado" }, { status: 404 }
      );
    }

    return NextResponse.json({
      mensagem: "Projeto excluído com sucesso"
    });

  } catch (error) {
    console.error("Erro ao excluir projeto:", error);

    return NextResponse.json(
      { error: "Erro ao excluir projeto" }, { status: 500 }
    );
  }
}
