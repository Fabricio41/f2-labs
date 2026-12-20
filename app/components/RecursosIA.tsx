"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { BrainCircuit, Bot, Copy, Pencil, Trash2 } from "lucide-react";

type Recurso = {
  id: string;
  projeto_id: string | null;
  nome: string;
  tipo: string;
  objetivo: string;
  provedor: string | null;
  modelo: string | null;
  instrucoes: string;
  exemplo: string | null;
  versao: string | null;
  status: string;
};

type Projeto = {
  id: string;
  nome: string;
};

export default function RecursosIA() {
  const [recursos, setRecursos] = useState<Recurso[]>([]);
  const [projetos, setProjetos] = useState<Projeto[]>([]);
  const [editando, setEditando] = useState<Recurso | null>(null);
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState("todos");
  const [erro, setErro] = useState("");
  const [copiado, setCopiado] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/ia", { cache: "no-store" }),
      fetch("/api/projetos", { cache: "no-store" })
    ])
      .then(async ([rIA, rProjetos]) => {
        if (!rIA.ok || !rProjetos.ok) {
          throw new Error("Erro ao carregar dados");
        }

        const [lista, projetos] = await Promise.all([
          rIA.json(),
          rProjetos.json()
        ]);

        setRecursos(lista);
        setProjetos(projetos);
      })
      .catch(() => setErro("Erro ao consultar recursos de IA"))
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
        editando ? `/api/ia/${editando.id}` : "/api/ia",
        {
          method: editando ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dados)
        }
      );

      const resultado = await resposta.json();

      if (!resposta.ok) throw new Error(resultado.error);

      if (editando) {
        setRecursos(anteriores =>
          anteriores.map(item =>
            item.id === editando.id ? resultado : item
          )
        );

        setEditando(null);
      } else {
        setRecursos(anteriores => [resultado, ...anteriores]);
        formulario.reset();
      }

    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao salvar");
    } finally {
      setOcupado(false);
    }
  }

  async function excluir(id: string) {
    if (!window.confirm("Deseja excluir este recurso?")) return;

    setOcupado(true);
    setErro("");

    try {
      const resposta = await fetch(`/api/ia/${id}`, {
        method: "DELETE"
      });

      if (!resposta.ok) throw new Error("Erro ao excluir");

      setRecursos(anteriores =>
        anteriores.filter(item => item.id !== id)
      );

      if (editando?.id === id) setEditando(null);

    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao excluir");
    } finally {
      setOcupado(false);
    }
  }

  async function copiar(item: Recurso) {
    try {
      await navigator.clipboard.writeText(item.instrucoes);
      setCopiado(item.id);
    } catch {
      setErro("Não foi possível copiar as instruções");
    }
  }

  function iniciarEdicao(item: Recurso) {
    setEditando(item);
    setErro("");

    document.getElementById("form-ia")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  const filtrados = recursos.filter(item =>
    (filtro === "todos" || item.tipo === filtro) &&
    `${item.nome} ${item.objetivo} ${item.provedor ?? ""} ${item.modelo ?? ""}`
      .toLowerCase()
      .includes(busca.toLowerCase().trim())
  );

  const campo =
    "mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white";

  return (
    <div className="space-y-6">

      {erro && (
        <p role="alert" className="rounded-lg bg-red-950 p-4 text-red-300">
          {erro}
        </p>
      )}

      <form
        id="form-ia"
        key={editando?.id ?? "novo"}
        onSubmit={salvar}
        className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6"
      >
        <h2 className="flex items-center gap-3 text-xl font-bold">
          <BrainCircuit className="text-cyan-400" />
          {editando ? "Editar recurso de IA" : "Novo recurso de IA"}
        </h2>

        <label className="block">
          Nome
          <input name="nome" required maxLength={150}
            defaultValue={editando?.nome ?? ""} className={campo} />
        </label>

        <div className="grid gap-4 md:grid-cols-2">

          <label>
            Tipo
            <select name="tipo"
              defaultValue={editando?.tipo ?? "prompt"}
              className={campo}>
              <option value="prompt">Prompt</option>
              <option value="agente">Agente de IA</option>
            </select>
          </label>

          <label>
            Projeto
            <select name="projeto_id"
              defaultValue={editando?.projeto_id ?? ""}
              className={campo}>
              <option value="">Sem vínculo</option>
              {projetos.map(p => (
                <option key={p.id} value={p.id}>{p.nome}</option>
              ))}
            </select>
          </label>

          <label>
            Provedor de IA
            <input name="provedor" maxLength={50}
              placeholder="OpenAI, Gemini, Anthropic..."
              defaultValue={editando?.provedor ?? ""}
              className={campo} />
          </label>

          <label>
            Modelo
            <input name="modelo" maxLength={100}
              defaultValue={editando?.modelo ?? ""}
              className={campo} />
          </label>

          <label>
            Versão
            <input name="versao" required maxLength={30}
              defaultValue={editando?.versao ?? "1.0"}
              className={campo} />
          </label>

          <label>
            Status
            <select name="status"
              defaultValue={editando?.status ?? "rascunho"}
              className={campo}>
              <option value="rascunho">Rascunho</option>
              <option value="testado">Testado</option>
              <option value="arquivado">Arquivado</option>
            </select>
          </label>

        </div>

        <label className="block">
          Objetivo
          <textarea name="objetivo" required maxLength={10000}
            defaultValue={editando?.objetivo ?? ""}
            className={campo} />
        </label>

        <label className="block">
          Instruções do prompt ou agente
          <textarea name="instrucoes" required rows={10}
            maxLength={50000}
            defaultValue={editando?.instrucoes ?? ""}
            className={campo} />
        </label>

        <label className="block">
          Exemplo de utilização
          <textarea name="exemplo" maxLength={20000}
            defaultValue={editando?.exemplo ?? ""}
            className={campo} />
        </label>

        <div className="flex flex-wrap gap-3">
          <button disabled={ocupado || carregando}
            className="rounded-lg bg-cyan-400 px-6 py-3 font-bold text-slate-950 disabled:opacity-50">
            {ocupado ? "Aguarde..." :
              editando ? "Salvar alterações" : "Cadastrar recurso"}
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

      <div className="grid gap-3 md:grid-cols-2">

        <input
          aria-label="Pesquisar recursos de IA"
          value={busca}
          onChange={e => setBusca(e.target.value)}
          placeholder="Pesquisar prompts e agentes..."
          className={campo}
        />

        <select
          aria-label="Filtrar tipo de recurso"
          value={filtro}
          onChange={e => setFiltro(e.target.value)}
          className={campo}
        >
          <option value="todos">Todos</option>
          <option value="prompt">Prompts</option>
          <option value="agente">Agentes de IA</option>
        </select>

      </div>

      <h2 className="text-xl font-bold">
        Recursos encontrados ({filtrados.length})
      </h2>

      {carregando && <p>Carregando recursos...</p>}

      {!carregando && filtrados.length === 0 && (
        <p className="text-slate-400">Nenhum recurso encontrado.</p>
      )}

      {filtrados.map(item => (
        <article key={item.id}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">

          <div className="flex flex-wrap justify-between gap-3">

            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold">
                <Bot className="text-cyan-400" />
                {item.nome}
              </h3>

              <p className="text-sm text-cyan-400">
                {item.tipo} • v{item.versao} • {item.status}
              </p>

              <p className="text-sm text-slate-400">
                {[item.provedor, item.modelo].filter(Boolean).join(" • ")}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <button onClick={() => copiar(item)}
                className="flex items-center gap-2 text-cyan-400">
                <Copy size={18} />
                {copiado === item.id ? "Copiado!" : "Copiar"}
              </button>

              <button disabled={ocupado}
                aria-label={`Editar ${item.nome}`}
                onClick={() => iniciarEdicao(item)}>
                <Pencil size={20} className="text-cyan-400" />
              </button>

              <button disabled={ocupado}
                aria-label={`Excluir ${item.nome}`}
                onClick={() => excluir(item.id)}>
                <Trash2 size={20} className="text-red-400" />
              </button>
            </div>
          </div>

          <p className="text-slate-400">{item.objetivo}</p>

          <div className="whitespace-pre-wrap break-words rounded-xl bg-slate-950 p-4 text-sm">
            {item.instrucoes}
          </div>

          {item.exemplo && (
            <div>
              <h4 className="font-semibold">Exemplo de utilização</h4>
              <p className="whitespace-pre-wrap text-slate-400">
                {item.exemplo}
              </p>
            </div>
          )}

        </article>
      ))}

    </div>
  );
}
