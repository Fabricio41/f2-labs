"use client";

import { useEffect, useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import {
  Workflow, Copy, Download, Upload, Pencil, Trash2
} from "lucide-react";

type Automacao = {
  id: string;
  projeto_id: string | null;
  nome: string;
  descricao: string | null;
  plataforma: string;
  versao: string | null;
  fluxo_json: Record<string, unknown> | unknown[] | null;
  instrucoes: string | null;
  status: string;
};

type Projeto = {
  id: string;
  nome: string;
};

function interpretarJSON(texto: string) {
  if (!texto.trim()) return null;

  const dados = JSON.parse(texto);

  if (typeof dados !== "object" || dados === null) {
    throw new Error("O JSON deve ser um objeto ou array");
  }

  return dados;
}

export default function Automacoes() {
  const [automacoes, setAutomacoes] = useState<Automacao[]>([]);
  const [projetos, setProjetos] = useState<Projeto[]>([]);
  const [editando, setEditando] = useState<Automacao | null>(null);
  const [fluxo, setFluxo] = useState("");
  const [busca, setBusca] = useState("");
  const [erro, setErro] = useState("");
  const [copiado, setCopiado] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/automacoes", { cache: "no-store" }),
      fetch("/api/projetos", { cache: "no-store" })
    ])
      .then(async ([rAutomacoes, rProjetos]) => {
        if (!rAutomacoes.ok || !rProjetos.ok) {
          throw new Error("Erro ao carregar dados");
        }

        const [lista, projetos] = await Promise.all([
          rAutomacoes.json(),
          rProjetos.json()
        ]);

        setAutomacoes(lista);
        setProjetos(projetos);
      })
      .catch(() => setErro("Erro ao consultar automações"))
      .finally(() => setCarregando(false));
  }, []);

  async function importar(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0];

    evento.target.value = "";

    if (!arquivo) return;

    setErro("");

    try {
      if (arquivo.size > 1000000) {
        throw new Error("O arquivo deve ter até 1 MB");
      }

      const dados = interpretarJSON(await arquivo.text());

      if (dados === null) {
        throw new Error("Arquivo JSON vazio");
      }

      setFluxo(JSON.stringify(dados, null, 2));

    } catch (error) {
      setErro(error instanceof Error ? error.message : "Arquivo inválido");
    }
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const formulario = evento.currentTarget;
    const form = new FormData(formulario);

    setOcupado(true);
    setErro("");

    try {
      const dados = {
        ...Object.fromEntries(form),
        projeto_id: form.get("projeto_id") || null,
        fluxo_json: interpretarJSON(fluxo)
      };

      const resposta = await fetch(
        editando ? `/api/automacoes/${editando.id}` : "/api/automacoes",
        {
          method: editando ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dados)
        }
      );

      const resultado = await resposta.json();

      if (!resposta.ok) throw new Error(resultado.error);

      if (editando) {
        setAutomacoes(anteriores =>
          anteriores.map(item =>
            item.id === editando.id ? resultado : item
          )
        );

        setEditando(null);
      } else {
        setAutomacoes(anteriores => [resultado, ...anteriores]);
        formulario.reset();
      }

      setFluxo("");

    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao salvar");
    } finally {
      setOcupado(false);
    }
  }

  async function excluir(id: string) {
    if (!window.confirm("Deseja excluir esta automação?")) return;

    setOcupado(true);
    setErro("");

    try {
      const resposta = await fetch(`/api/automacoes/${id}`, {
        method: "DELETE"
      });

      if (!resposta.ok) throw new Error("Erro ao excluir");

      setAutomacoes(anteriores =>
        anteriores.filter(item => item.id !== id)
      );

      if (editando?.id === id) {
        setEditando(null);
        setFluxo("");
      }

    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao excluir");
    } finally {
      setOcupado(false);
    }
  }

  async function copiar(item: Automacao) {
    try {
      await navigator.clipboard.writeText(
        JSON.stringify(item.fluxo_json, null, 2)
      );

      setCopiado(item.id);
    } catch {
      setErro("Não foi possível copiar o JSON");
    }
  }

  function baixar(item: Automacao) {
    const arquivo = new Blob(
      [JSON.stringify(item.fluxo_json, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(arquivo);
    const link = document.createElement("a");

    const nome = item.nome.replace(/[^a-zA-Z0-9_-]/g, "_");

    link.href = url;
    link.download = `${nome.slice(0, 80)}.json`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function iniciarEdicao(item: Automacao) {
    setEditando(item);

    setFluxo(item.fluxo_json
      ? JSON.stringify(item.fluxo_json, null, 2)
      : "");

    setErro("");

    document.getElementById("form-automacao")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  const filtradas = automacoes.filter(item =>
    `${item.nome} ${item.plataforma} ${item.descricao ?? ""}`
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
        id="form-automacao"
        key={editando?.id ?? "novo"}
        onSubmit={salvar}
        className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6"
      >
        <h2 className="flex items-center gap-3 text-xl font-bold">
          <Workflow className="text-cyan-400" />
          {editando ? "Editar automação" : "Nova automação"}
        </h2>

        <label className="block">
          Nome da automação
          <input name="nome" required maxLength={150}
            defaultValue={editando?.nome ?? ""} className={campo} />
        </label>

        <div className="grid gap-4 md:grid-cols-2">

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
            Plataforma
            <input name="plataforma" required maxLength={50}
              placeholder="n8n, API REST, Make..."
              defaultValue={editando?.plataforma ?? ""}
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
            <select name="status" className={campo}
              defaultValue={editando?.status ?? "rascunho"}>
              <option value="rascunho">Rascunho</option>
              <option value="validado">Validado</option>
              <option value="arquivado">Arquivado</option>
            </select>
          </label>

        </div>

        <label className="block">
          Descrição
          <textarea name="descricao" maxLength={10000}
            defaultValue={editando?.descricao ?? ""} className={campo} />
        </label>

        <label className="block rounded-xl border border-dashed border-slate-700 p-4">
          <span className="mb-3 flex items-center gap-2 text-cyan-400">
            <Upload size={20} />
            Importar arquivo JSON
          </span>
          <input type="file" accept=".json,application/json"
            disabled={ocupado} onChange={importar} />
        </label>

        <label className="block">
          Fluxo JSON
          <textarea
            rows={12}
            value={fluxo}
            onChange={e => setFluxo(e.target.value)}
            className={`${campo} font-mono text-sm`}
            spellCheck={false}
            placeholder="Cole ou importe seu JSON aqui..."
          />
        </label>

        <p className="text-sm text-amber-400">
          Remova senhas, tokens e chaves de API antes de salvar.
        </p>

        <label className="block">
          Instruções de configuração
          <textarea name="instrucoes" maxLength={20000}
            defaultValue={editando?.instrucoes ?? ""} className={campo} />
        </label>

        <div className="flex gap-3">
          <button disabled={ocupado || carregando}
            className="rounded-lg bg-cyan-400 px-6 py-3 font-bold text-slate-950 disabled:opacity-50">
            {ocupado ? "Aguarde..." :
              editando ? "Salvar alterações" : "Cadastrar automação"}
          </button>

          {editando && (
            <button type="button" disabled={ocupado}
              onClick={() => {
                setEditando(null);
                setFluxo("");
              }}
              className="rounded-lg bg-slate-700 px-5 py-3">
              Cancelar
            </button>
          )}
        </div>

      </form>

      <input
        aria-label="Pesquisar automações"
        value={busca}
        onChange={e => setBusca(e.target.value)}
        placeholder="Pesquisar automações..."
        className={campo}
      />

      <h2 className="text-xl font-bold">
        Automações ({filtradas.length})
      </h2>

      {carregando && <p>Carregando automações...</p>}

      {!carregando && filtradas.length === 0 && (
        <p className="text-slate-400">Nenhuma automação encontrada.</p>
      )}

      {filtradas.map(item => (
        <article
          key={item.id}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5"
        >
          <div className="flex flex-wrap justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold">{item.nome}</h3>
              <p className="text-sm text-cyan-400">
                {item.plataforma} • v{item.versao} • {item.status}
              </p>
              <p className="text-sm text-slate-400">
                {projetos.find(p => p.id === item.projeto_id)?.nome
                  ?? "Sem projeto vinculado"}
              </p>
            </div>

            <div className="flex items-center gap-4">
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

          <p className="text-slate-400">{item.descricao}</p>

          {item.fluxo_json !== null && (
            <>
              <pre className="max-h-96 overflow-auto rounded-lg bg-slate-950 p-4 text-sm text-cyan-300">
                {JSON.stringify(item.fluxo_json, null, 2)}
              </pre>

              <div className="flex flex-wrap gap-5">
                <button onClick={() => copiar(item)}
                  className="flex items-center gap-2 text-cyan-400">
                  <Copy size={18} />
                  {copiado === item.id ? "Copiado!" : "Copiar JSON"}
                </button>

                <button onClick={() => baixar(item)}
                  className="flex items-center gap-2 text-cyan-400">
                  <Download size={18} />
                  Baixar JSON
                </button>
              </div>
            </>
          )}

          {item.instrucoes && (
            <div>
              <h4 className="font-semibold">Instruções</h4>
              <p className="whitespace-pre-wrap text-slate-400">
                {item.instrucoes}
              </p>
            </div>
          )}

        </article>
      ))}

    </div>
  );
}
