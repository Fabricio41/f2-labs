"use client";

import { useEffect, useState } from "react";
import { FolderCode, CodeXml, Workflow, Bug } from "lucide-react";

type Resumo = {
  projetos: number;
  codigos: number;
  bugs_resolvidos: number;
  automacoes: number;
  recentes: {
    id: string;
    nome: string;
    status: string;
  }[];
};

export default function Dashboard({
  onOpenProjects,
}: {
  onOpenProjects: () => void;
}) {
  const [resumo, setResumo] = useState<Resumo | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    fetch("/api/dashboard", { cache: "no-store" })
      .then(async resposta => {
        if (!resposta.ok) throw new Error();
        return resposta.json();
      })
      .then(setResumo)
      .catch(() => setErro(true))
      .finally(() => setCarregando(false));
  }, []);

  const indicadores = [
    { titulo: "Projetos", valor: resumo?.projetos ?? "—", icon: FolderCode },
    { titulo: "Códigos reutilizáveis", valor: resumo?.codigos ?? "—", icon: CodeXml },
    { titulo: "Automações", valor: resumo?.automacoes ?? "—", icon: Workflow },
    { titulo: "Bugs resolvidos", valor: resumo?.bugs_resolvidos ?? "—", icon: Bug },
  ];

  return (
    <div className="space-y-8">

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {indicadores.map(({ titulo, valor, icon: Icon }) => (
          <article
            key={titulo}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
          >
            <Icon size={25} className="mb-4 text-cyan-400" />
            <p className="text-sm text-slate-400">{titulo}</p>
            <strong className="mt-2 block text-3xl">{valor}</strong>
          </article>
        ))}

      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <h3 className="text-xl font-semibold">Projetos recentes</h3>

          <button
            onClick={onOpenProjects}
            className="rounded-lg bg-cyan-400 px-4 py-2 font-medium text-slate-950"
          >
            Acessar projetos
          </button>

        </div>

        {carregando && <p>Carregando indicadores...</p>}

        {erro && (
          <p className="text-red-400">
            Erro ao carregar dashboard.
          </p>
        )}

        {resumo?.recentes.length === 0 && (
          <p>Nenhum projeto cadastrado.</p>
        )}

        <div className="space-y-3">

          {resumo?.recentes.map(projeto => (
            <div
              key={projeto.id}
              className="flex items-center gap-4 rounded-xl border border-slate-800 p-4"
            >
              <FolderCode className="text-cyan-400" />

              <div>
                <p className="font-semibold">{projeto.nome}</p>
                <p className="text-sm text-slate-400">{projeto.status}</p>
              </div>
            </div>
          ))}

        </div>
      </section>
    </div>
  );
}
