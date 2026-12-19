import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const sql = getDb();

    const projetos = await sql`
      SELECT *
      FROM projetos
      ORDER BY criado_em DESC
    `;

    return NextResponse.json(projetos);

  } catch (error) {
    console.error("Erro ao buscar projetos:", error);

    return NextResponse.json(
      { error: "Erro ao buscar projetos" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const dados = await request.json().catch(() => null);

    if (!dados || typeof dados.nome !== "string" ||
        !dados.nome.trim() || dados.nome.trim().length > 150) {
      return NextResponse.json(
        { error: "Informe um nome válido de até 150 caracteres" },
        { status: 400 }
      );
    }

    const status = dados.status ?? "planejamento";

    const statusPermitidos = [
      "planejamento",
      "desenvolvimento",
      "teste",
      "concluido"
    ];

    if (!statusPermitidos.includes(status)) {
      return NextResponse.json(
        { error: "Status inválido" },
        { status: 400 }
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
      INSERT INTO projetos (
        nome, descricao, tecnologias, repositorio, status
      )
      VALUES (
        ${dados.nome.trim()},
        ${dados.descricao ?? null},
        ${dados.tecnologias ?? null},
        ${dados.repositorio ?? null},
        ${status}
      )
      RETURNING *
    `;

    return NextResponse.json(projeto[0], { status: 201 });

  } catch (error) {
    console.error("Erro ao cadastrar projeto:", error);

    return NextResponse.json(
      { error: "Erro ao cadastrar projeto" },
      { status: 500 }
    );
  }
}
