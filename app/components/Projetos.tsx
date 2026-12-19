"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { FolderCode, Plus, Pencil, Trash2 } from "lucide-react";

type Projeto = {
  id: string;
  nome: string;
  descricao: string | null;
  tecnologias: string | null;
  repositorio: string | null;
  status: string;
};

export default function Projetos() {
  const [projetos, setProjetos] = useState<Projeto[]>([]);
  const [editando, setEditando] = useState<Projeto | null>(null);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    fetch("/api/projetos", { cache: "no-store" })
      .then(async resposta => {
        if (!resposta.ok) throw new Error();
        return resposta.json();
      })
      .then(setProjetos)
      .catch(() => setErro("Erro ao carregar projetos"))
      .finally(() => setCarregando(false));
  }, []);

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const formulario = evento.currentTarget;
    const dados = Object.fromEntries(new FormData(formulario));

    setOcupado(true);
    setErro("");

    try {
      const url = editando
        ? `/api/projetos/${editando.id}`
        : "/api/projetos";

      const resposta = await fetch(url, {
        method: editando ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados),
      });

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(resultado.error);
      }

      if (editando) {
        setProjetos(anteriores =>
          anteriores.map(projeto =>
            projeto.id === editando.id ? resultado : projeto
          )
        );
        setEditando(null);
      } else {
        setProjetos(anteriores => [resultado, ...anteriores]);
        formulario.reset();
      }

    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao salvar");
    } finally {
      setOcupado(false);
    }
  }

  async function excluir(id: string) {
    if (!window.confirm("Deseja excluir este projeto?")) return;

    setOcupado(true);
    setErro("");

    try {
      const resposta = await fetch(`/api/projetos/${id}`, {
        method: "DELETE",
      });

      if (!resposta.ok) {
        throw new Error("Erro ao excluir projeto");
      }

      setProjetos(anteriores =>
        anteriores.filter(projeto => projeto.id !== id)
      );

      if (editando?.id === id) setEditando(null);

    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha na exclusão");
    } finally {
      setOcupado(false);
    }
  }

  function iniciarEdicao(projeto: Projeto) {
    setEditando(projeto);
    setErro("");
    document.getElementById("form-projeto")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  const campo =
    "w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white";

  return (
    <div className="space-y-6">

      {erro && (
        <p role="alert" className="rounded-lg bg-red-950 p-4 text-red-300">
          {erro}
        </p>
      )}

      <form
        id="form-projeto"
        key={editando?.id ?? "novo"}
        onSubmit={salvar}
        className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6"
      >
        <h2 className="flex items-center gap-2 text-xl font-bold">
          {editando ? <Pencil /> : <Plus />}
          {editando ? "Editar projeto" : "Novo projeto"}
        </h2>

        <label className="block">
          Nome do projeto
          <input name="nome" required maxLength={150}
            defaultValue={editando?.nome ?? ""} className={campo} />
        </label>

        <label className="block">
          Descrição
          <textarea name="descricao"
            defaultValue={editando?.descricao ?? ""} className={campo} />
        </label>

        <label className="block">
          Tecnologias
          <input name="tecnologias"
            defaultValue={editando?.tecnologias ?? ""} className={campo} />
        </label>

        <label className="block">
          Repositório GitHub
          <input name="repositorio"
            defaultValue={editando?.repositorio ?? ""} className={campo} />
        </label>

        <label className="block">
          Status
          <select name="status"
            defaultValue={editando?.status ?? "planejamento"}
            className={campo}>
            <option value="planejamento">Planejamento</option>
            <option value="desenvolvimento">Desenvolvimento</option>
            <option value="teste">Em teste</option>
            <option value="concluido">Concluído</option>
          </select>
        </label>

        <div className="flex flex-wrap gap-3">
          <button
            disabled={ocupado || carregando}
            className="rounded-lg bg-cyan-400 px-6 py-3 font-bold text-slate-950 disabled:opacity-50"
          >
            {ocupado ? "Aguarde..." :
              editando ? "Salvar alterações" : "Cadastrar projeto"}
          </button>

          {editando && (
            <button
              type="button"
              disabled={ocupado}
              onClick={() => setEditando(null)}
              className="rounded-lg bg-slate-700 px-6 py-3">
              Cancelar
            </button>
          )}
        </div>
      </form>

      <h2 className="text-xl font-bold">
        Projetos cadastrados ({projetos.length})
      </h2>

      {carregando && <p>Carregando projetos...</p>}

      {!carregando && projetos.length === 0 && (
        <p>Nenhum projeto cadastrado.</p>
      )}

      {projetos.map(projeto => (
        <article
          key={projeto.id}
          className="flex items-start gap-4 rounded-xl border border-slate-800 bg-slate-900 p-5"
        >
          <FolderCode className="shrink-0 text-cyan-400" />

          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold">{projeto.nome}</h3>
            <p className="text-slate-400">{projeto.descricao}</p>
            <p className="text-sm text-cyan-400">{projeto.tecnologias}</p>
            <p className="mt-2 text-sm">{projeto.status}</p>
          </div>

          <button
            disabled={ocupado}
            onClick={() => iniciarEdicao(projeto)}
            aria-label={`Editar ${projeto.nome}`}
            className="p-2 text-cyan-400 disabled:opacity-50"
          >
            <Pencil size={20} />
          </button>

          <button
            disabled={ocupado}
            onClick={() => excluir(projeto.id)}
            aria-label={`Excluir ${projeto.nome}`}
            className="p-2 text-red-400 disabled:opacity-50"
          >
            <Trash2 size={20} />
          </button>
        </article>
      ))}
    </div>
  );
}
