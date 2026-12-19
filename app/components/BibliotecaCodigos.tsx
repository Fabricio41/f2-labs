"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { CodeXml, Copy, Pencil, Trash2, Search } from "lucide-react";

type Codigo = {
  id: string;
  titulo: string;
  descricao: string | null;
  linguagem: string;
  categoria: string;
  codigo: string;
  explicacao: string | null;
  exemplo: string | null;
};

export default function BibliotecaCodigos() {
  const [codigos, setCodigos] = useState<Codigo[]>([]);
  const [editando, setEditando] = useState<Codigo | null>(null);
  const [busca, setBusca] = useState("");
  const [erro, setErro] = useState("");
  const [copiado, setCopiado] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    fetch("/api/codigos", { cache: "no-store" })
      .then(async resposta => {
        if (!resposta.ok) throw new Error();
        return resposta.json();
      })
      .then(setCodigos)
      .catch(() => setErro("Erro ao carregar códigos"))
      .finally(() => setCarregando(false));
  }, []);

  const filtrados = codigos.filter(item =>
    `${item.titulo} ${item.linguagem} ${item.categoria} ${item.descricao ?? ""}`
      .toLowerCase()
      .includes(busca.toLowerCase().trim())
  );

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const formulario = evento.currentTarget;
    const dados = Object.fromEntries(new FormData(formulario));

    setOcupado(true);
    setErro("");

    try {
      const resposta = await fetch(
        editando ? `/api/codigos/${editando.id}` : "/api/codigos",
        {
          method: editando ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dados)
        }
      );

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(resultado.error || "Erro ao salvar");
      }

      if (editando) {
        setCodigos(anteriores =>
          anteriores.map(item =>
            item.id === editando.id ? resultado : item
          )
        );

        setEditando(null);
      } else {
        setCodigos(anteriores => [resultado, ...anteriores]);
        formulario.reset();
      }

    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao salvar");
    } finally {
      setOcupado(false);
    }
  }

  async function excluir(id: string) {
    if (!window.confirm("Deseja excluir este código?")) return;

    setOcupado(true);
    setErro("");

    try {
      const resposta = await fetch(`/api/codigos/${id}`, {
        method: "DELETE"
      });

      if (!resposta.ok) throw new Error("Erro ao excluir código");

      setCodigos(anteriores =>
        anteriores.filter(item => item.id !== id)
      );

      if (editando?.id === id) setEditando(null);

    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha na exclusão");
    } finally {
      setOcupado(false);
    }
  }

  async function copiar(item: Codigo) {
    try {
      await navigator.clipboard.writeText(item.codigo);
      setCopiado(item.id);
    } catch {
      setErro("Não foi possível copiar o código");
    }
  }

  function iniciarEdicao(item: Codigo) {
    setEditando(item);
    setErro("");

    document.getElementById("form-codigo")
      ?.scrollIntoView({ behavior: "smooth" });
  }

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
        id="form-codigo"
        key={editando?.id ?? "novo"}
        onSubmit={salvar}
        className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6"
      >
        <h2 className="flex items-center gap-3 text-xl font-bold">
          <CodeXml className="text-cyan-400" />
          {editando ? "Editar código" : "Novo código"}
        </h2>

        <label className="block">
          Título
          <input name="titulo" required maxLength={150}
            defaultValue={editando?.titulo ?? ""} className={campo} />
        </label>

        <div className="grid gap-4 md:grid-cols-2">

          <label>
            Linguagem
            <input name="linguagem" required maxLength={50}
              placeholder="TypeScript, Python, SQL..."
              defaultValue={editando?.linguagem ?? ""}
              className={campo} />
          </label>

          <label>
            Categoria
            <input name="categoria" required maxLength={80}
              placeholder="Backend, Frontend, Automação..."
              defaultValue={editando?.categoria ?? ""}
              className={campo} />
          </label>

        </div>

        <label className="block">
          Descrição
          <textarea name="descricao" maxLength={5000}
            defaultValue={editando?.descricao ?? ""} className={campo} />
        </label>

        <label className="block">
          Código-fonte
          <textarea name="codigo" required rows={10}
            maxLength={100000} spellCheck={false}
            defaultValue={editando?.codigo ?? ""}
            className={`${campo} font-mono text-sm`}
            placeholder="Cole seu código aqui..." />
        </label>

        <label className="block">
          Explicação
          <textarea name="explicacao" maxLength={10000}
            defaultValue={editando?.explicacao ?? ""} className={campo}
            placeholder="O que o código faz e por que utilizamos esse método?" />
        </label>

        <label className="block">
          Exemplo de utilização
          <textarea name="exemplo" maxLength={10000}
            defaultValue={editando?.exemplo ?? ""}
            className={`${campo} font-mono`} />
        </label>

        <div className="flex flex-wrap gap-3">
          <button disabled={ocupado || carregando}
            className="rounded-lg bg-cyan-400 px-6 py-3 font-bold text-slate-950 disabled:opacity-50">
            {ocupado ? "Aguarde..." :
              editando ? "Salvar alterações" : "Cadastrar código"}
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

      <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 p-3">
        <Search className="text-cyan-400" />
        <input
          aria-label="Pesquisar códigos"
          value={busca}
          onChange={e => setBusca(e.target.value)}
          placeholder="Pesquisar códigos, linguagens ou categorias..."
          className="w-full bg-transparent outline-none"
        />
      </div>

      <h2 className="text-xl font-bold">
        Códigos encontrados ({filtrados.length})
      </h2>

      {carregando && <p>Carregando códigos...</p>}

      {!carregando && filtrados.length === 0 && (
        <p className="text-slate-400">Nenhum código encontrado.</p>
      )}

      {filtrados.map(item => (
        <article
          key={item.id}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">

            <div>
              <h3 className="text-lg font-bold">{item.titulo}</h3>

              <p className="text-sm text-cyan-400">
                {item.linguagem} • {item.categoria}
              </p>
            </div>

            <div className="flex items-center gap-3">

              <button onClick={() => copiar(item)}
                className="flex items-center gap-2 text-cyan-400">
                <Copy size={18} />
                {copiado === item.id ? "Copiado!" : "Copiar"}
              </button>

              <button disabled={ocupado}
                aria-label={`Editar ${item.titulo}`}
                onClick={() => iniciarEdicao(item)}>
                <Pencil size={20} className="text-cyan-400" />
              </button>

              <button disabled={ocupado}
                aria-label={`Excluir ${item.titulo}`}
                onClick={() => excluir(item.id)}>
                <Trash2 size={20} className="text-red-400" />
              </button>

            </div>
          </div>

          <p className="text-slate-400">{item.descricao}</p>

          <pre className="max-h-96 overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm text-cyan-300">
            <code>{item.codigo}</code>
          </pre>

          {item.explicacao && (
            <div>
              <h4 className="font-semibold">Explicação</h4>
              <p className="whitespace-pre-wrap text-slate-400">{item.explicacao}</p>
            </div>
          )}

          {item.exemplo && (
            <div>
              <h4 className="font-semibold">Exemplo de utilização</h4>
              <pre className="overflow-auto rounded-lg bg-slate-950 p-3 text-sm">
                {item.exemplo}
              </pre>
            </div>
          )}
        </article>
      ))}

    </div>
  );
}
