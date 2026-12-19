import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { codigoSchema } from "@/lib/codigos";

export async function GET() {
  try {
    const sql = getDb();

    const codigos = await sql`
      SELECT * FROM codigos
      ORDER BY criado_em DESC
    `;

    return NextResponse.json(codigos);

  } catch (error) {
    console.error("Erro ao consultar códigos:", error);

    return NextResponse.json(
      { error: "Erro ao consultar códigos" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const resultado = codigoSchema.safeParse(body);

    if (!resultado.success) {
      return NextResponse.json(
        {
          error: "Dados inválidos",
          detalhes: resultado.error.issues
        },
        { status: 400 }
      );
    }

    const dados = resultado.data;
    const sql = getDb();

    const registros = await sql`
      INSERT INTO codigos (
        titulo, descricao, linguagem, categoria,
        codigo, explicacao, exemplo
      )
      VALUES (
        ${dados.titulo},
        ${dados.descricao ?? null},
        ${dados.linguagem},
        ${dados.categoria},
        ${dados.codigo},
        ${dados.explicacao ?? null},
        ${dados.exemplo ?? null}
      )
      RETURNING *
    `;

    return NextResponse.json(registros[0], { status: 201 });

  } catch (error) {
    console.error("Erro ao cadastrar código:", error);

    return NextResponse.json(
      { error: "Erro ao cadastrar código" },
      { status: 500 }
    );
  }
}
