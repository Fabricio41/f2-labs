"use client";

import { useState } from "react";
import {
  FlaskConical,
  LayoutDashboard,
  FolderCode,
  CodeXml,
  Workflow,
  BrainCircuit,
  Bug,
  BookOpen,
  Database,
  Server,
  Settings,
  ChevronRight,
} from "lucide-react";

const modules = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Projetos", icon: FolderCode },
  { name: "Biblioteca de códigos", icon: CodeXml },
  { name: "Automações", icon: Workflow },
  { name: "Inteligência artificial", icon: BrainCircuit },
  { name: "Banco de dados", icon: Database },
  { name: "Infraestrutura", icon: Server },
  { name: "Bugs e soluções", icon: Bug },
  { name: "Documentação", icon: BookOpen },
  { name: "Configurações", icon: Settings },
];

const metrics = [
  { title: "Projetos", value: 0, icon: FolderCode },
  { title: "Códigos reutilizáveis", value: 0, icon: CodeXml },
  { title: "Automações", value: 0, icon: Workflow },
  { title: "Bugs resolvidos", value: 0, icon: Bug },
];

export default function Home() {
  const [activeModule, setActiveModule] = useState("Dashboard");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 md:flex">

      {/* Menu lateral */}
      <aside className="border-b border-slate-800 bg-slate-900 p-5 md:min-h-screen md:w-72 md:shrink-0 md:border-b-0 md:border-r">

        <div className="mb-8 flex items-center gap-3">
          <FlaskConical size={36} className="text-cyan-400" />

          <div>
            <h1 className="text-2xl font-bold text-cyan-400">
              F2 LABS
            </h1>
            <p className="text-xs text-slate-400">
              Sistemas e Automação
            </p>
          </div>
        </div>

        <nav className="flex gap-2 overflow-x-auto md:flex-col">
          {modules.map(({ name, icon: Icon }) => (
            <button
              key={name}
              onClick={() => setActiveModule(name)}
              aria-current={activeModule === name ? "page" : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition ${
                activeModule === name
                  ? "bg-cyan-500/15 text-cyan-400"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon size={19} />
              {name}
            </button>
          ))}
        </nav>

      </aside>

      {/* Conteúdo principal */}
      <main className="min-w-0 flex-1 p-5 md:p-8">

        <header className="mb-8">
          <p className="mb-2 flex items-center gap-2 text-sm text-slate-400">
            F2 Labs <ChevronRight size={14} /> {activeModule}
          </p>

          <h2 className="text-3xl font-bold">
            {activeModule === "Dashboard"
              ? "Olá, Fabrício!"
              : activeModule}
          </h2>

          {activeModule === "Dashboard" && (
            <p className="mt-2 text-slate-400">
              Bem-vindo ao seu laboratório de desenvolvimento.
            </p>
          )}
        </header>

        {activeModule === "Dashboard" ? (
          <>
            {/* Indicadores */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              {metrics.map(({ title, value, icon: Icon }) => (
                <article
                  key={title}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
                >
                  <Icon size={25} className="mb-4 text-cyan-400" />

                  <p className="text-sm text-slate-400">
                    {title}
                  </p>

                  <strong className="mt-2 block text-3xl">
                    {value}
                  </strong>
                </article>
              ))}

            </section>

            {/* Projetos recentes */}
            <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <h3 className="mb-5 text-xl font-semibold">
                Projetos recentes
              </h3>

              <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-700 py-12 text-center">

                <FolderCode
                  size={40}
                  className="mb-4 text-slate-500"
                />

                <p className="text-slate-400">
                  Nenhum projeto cadastrado.
                </p>

                <button
                  onClick={() => setActiveModule("Projetos")}
                  className="mt-5 rounded-lg bg-cyan-400 px-5 py-2 font-medium text-slate-950 hover:bg-cyan-300"
                >
                  Acessar projetos
                </button>

              </div>

            </section>
          </>
        ) : (
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-8">

            <FlaskConical
              size={40}
              className="mb-4 text-cyan-400"
            />

            <h3 className="text-xl font-semibold">
              {activeModule}
            </h3>

            <p className="mt-3 text-slate-400">
              Módulo preparado para as próximas etapas de desenvolvimento.
            </p>

          </section>
        )}

        <footer className="mt-10 text-center text-xs text-slate-500">
          F2 Labs — Laboratório de Tecnologia e Inovação
        </footer>

      </main>
    </div>
  );
}