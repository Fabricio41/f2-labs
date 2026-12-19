"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Bug, Pencil, Trash2 } from "lucide-react";

type Registro = {
  id: string;
  projeto_id: string | null;
  titulo: string;
  descricao: string;
  hipoteses: string | null;
  causa_confirmada: string | null;
  solucao: string | null;
  justificativa: string | null;
  validacao: string | null;
  prevencao: string | null;
  status: string;
};

type Projeto = {
  id: string;
  nome: string;
};

const campos = [
  { nome: "descricao", titulo: "Descrição do erro" },
  { nome: "hipoteses", titulo: "Hipóteses investigadas" },
  { nome: "causa_confirmada", titulo: "Causa confirmada" },
  { nome: "solucao", titulo: "Solução aplicada" },
  { nome: "justificativa", titulo: "Justificativa técnica" },
  { nome: "validacao", titulo: "Testes e validação" },
  { nome: "prevencao", titulo: "Prevenção de regressões" }
] as const;

const statusLabels: Record<string, string> = {
  aberto: "Aberto",
  investigando: "Investigando",
  resolvido: "Resolvido"
};

export default function Bugs() {
  const [bugs, setBugs] = useState<Registro[]>([]);
  const [projetos, setProjetos] = useState<Projeto[]>([]);
  const [editando, setEditando] = useState<Registro | null>(null);
  const [filtro, setFiltro] = useState("todos");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/bugs", { cache: "no-store" }),
      fetch("/api/projetos", { cache: "no-store" })
    ])
      .then(async ([rBugs, rProjetos]) => {
        if (!rBugs.ok || !rProjetos.ok) {
          throw new Error("Erro ao carregar dados");
        }

        const [dadosBugs, dadosProjetos] = await Promise.all([
          rBugs.json(),
          rProjetos.json()
        ]);

        setBugs(dadosBugs);
        setProjetos(dadosProjetos);
      })
      .catch(() => setErro("Erro ao carregar dados"))
      .finally(() => setCarregando(false));
  }, []);

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const formulario = evento.currentTarget;
    const form = new FormData(formulario);

    const dados = {
      ...Object.fromEntries(form),
      projeto_id: form.get("projeto_id") || null
    };

    setOcupado(true);
    setErro("");

    try {
      const resposta = await fetch(
        editando ? `/api/bugs/${editando.id}` : "/api/bugs",
        {
          method: editando ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dados)
        }
      );

      const resultado = await resposta.json();

      if (!resposta.ok) {
        const detalhes = resultado.detalhes?.map(
          (d: { path: string[]; message: string }) =>
            `${d.path.join(".")}: ${d.message}`
        ).join("\n");

        throw new Error(detalhes || resultado.error);
      }

      if (editando) {
        setBugs(anteriores =>
          anteriores.map(bug =>
            bug.id === editando.id ? resultado : bug
          )
        );

        setEditando(null);
      } else {
        setBugs(anteriores => [resultado, ...anteriores]);
        formulario.reset();
      }

    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao salvar");
    } finally {
      setOcupado(false);
    }
  }

  async function excluir(id: string) {
    if (!window.confirm("Deseja excluir este registro?")) return;

    setOcupado(true);
    setErro("");

    try {
      const resposta = await fetch(`/api/bugs/${id}`, {
        method: "DELETE"
      });

      if (!resposta.ok) throw new Error("Erro ao excluir");

      setBugs(anteriores =>
        anteriores.filter(bug => bug.id !== id)
      );

      if (editando?.id === id) setEditando(null);

    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao excluir");
    } finally {
      setOcupado(false);
    }
  }

  function iniciarEdicao(bug: Registro) {
    setEditando(bug);
    setErro("");

    document.getElementById("form-bug")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  const filtrados = bugs.filter(bug =>
    filtro === "todos" || bug.status === filtro
  );

  const campo =
    "mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white";

  return (
    <div className="space-y-6">

      {erro && (
        <p role="alert" className="whitespace-pre-line rounded-lg bg-red-950 p-4 text-red-300">
          {erro}
        </p>
      )}

      <form
        id="form-bug"
        key={editando?.id ?? "novo"}
        onSubmit={salvar}
        className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6"
      >
        <h2 className="flex items-center gap-3 text-xl font-bold">
          <Bug className="text-cyan-400" />
          {editando ? "Editar bug" : "Registrar bug"}
        </h2>

        <label className="block">
          Título
          <input name="titulo" required maxLength={150}
            defaultValue={editando?.titulo ?? ""}
            className={campo} />
        </label>

        <div className="grid gap-4 md:grid-cols-2">

          <label>
            Projeto relacionado
            <select name="projeto_id"
              defaultValue={editando?.projeto_id ?? ""}
              className={campo}>
              <option value="">Sem projeto vinculado</option>
              {projetos.map(projeto => (
                <option key={projeto.id} value={projeto.id}>
                  {projeto.nome}
                </option>
              ))}
            </select>
          </label>

          <label>
            Status
            <select name="status"
              defaultValue={editando?.status ?? "aberto"}
              className={campo}>
              <option value="aberto">Aberto</option>
              <option value="investigando">Investigando</option>
              <option value="resolvido">Resolvido</option>
            </select>
          </label>

        </div>

        <div className="grid gap-4 md:grid-cols-2">

          {campos.map(item => (
            <label key={item.nome}>
              {item.titulo}
              <textarea
                name={item.nome}
                required={item.nome === "descricao"}
                maxLength={10000}
                rows={3}
                defaultValue={editando?.[item.nome] ?? ""}
                className={campo}
              />
            </label>
          ))}

        </div>

        <div className="flex flex-wrap gap-3">
          <button disabled={ocupado || carregando}
            className="rounded-lg bg-cyan-400 px-6 py-3 font-bold text-slate-950 disabled:opacity-50">
            {ocupado ? "Aguarde..." :
              editando ? "Salvar alterações" : "Registrar bug"}
          </button>

          {editando && (
            <button type="button" disabled={ocupado}
              onClick={() => setEditando(null)}
              className="rounded-lg bg-slate-700 px-6 py-3">
              Cancelar
            </button>
          )}
        </div>

      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">
          Bugs registrados ({filtrados.length})
        </h2>

        <select
          aria-label="Filtrar por status"
          value={filtro}
          onChange={e => setFiltro(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-900 p-3"
        >
          <option value="todos">Todos</option>
          <option value="aberto">Abertos</option>
          <option value="investigando">Investigando</option>
          <option value="resolvido">Resolvidos</option>
        </select>
      </div>

      {carregando && <p>Carregando registros...</p>}

      {!carregando && filtrados.length === 0 && (
        <p className="text-slate-400">Nenhum bug encontrado.</p>
      )}

      {filtrados.map(bug => (
        <article
          key={bug.id}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6"
        >
          <div className="flex flex-wrap justify-between gap-4">

            <div>
              <h3 className="text-lg font-bold">{bug.titulo}</h3>

              <p className="text-sm text-slate-400">
                Projeto: {projetos.find(p => p.id === bug.projeto_id)?.nome
                  ?? "Sem vínculo"}
              </p>

              <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs ${
                bug.status === "resolvido"
                  ? "bg-green-950 text-green-400"
                  : bug.status === "investigando"
                    ? "bg-yellow-950 text-yellow-400"
                    : "bg-red-950 text-red-400"
              }`}>
                {statusLabels[bug.status] ?? bug.status}
              </span>
            </div>

            <div className="flex items-start gap-4">
              <button disabled={ocupado}
                onClick={() => iniciarEdicao(bug)}
                aria-label={`Editar ${bug.titulo}`}>
                <Pencil className="text-cyan-400" size={20} />
              </button>

              <button disabled={ocupado}
                onClick={() => excluir(bug.id)}
                aria-label={`Excluir ${bug.titulo}`}>
                <Trash2 className="text-red-400" size={20} />
              </button>
            </div>

          </div>

          <details className="rounded-lg border border-slate-800 p-4">
            <summary className="cursor-pointer font-semibold text-cyan-400">
              Ver diagnóstico e solução
            </summary>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {campos.map(item => (
                <div key={item.nome}>
                  <h4 className="font-semibold">{item.titulo}</h4>
                  <p className="whitespace-pre-wrap text-sm text-slate-400">
                    {bug[item.nome] || "Não informado"}
                  </p>
                </div>
              ))}
            </div>
          </details>

        </article>
      ))}
    </div>
  );
}
