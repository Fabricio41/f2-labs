"use client";

import { useState } from "react";
import Projetos from "./components/Projetos";
import BibliotecaCodigos from "./components/BibliotecaCodigos";
import Bugs from "./components/Bugs";
import Automacoes from "./components/Automacoes";
import RecursosIA from "./components/RecursosIA";
import Dashboard from "./components/Dashboard";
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
          <Dashboard onOpenProjects={() => setActiveModule("Projetos")} />
        ) : activeModule === "Projetos" ? (
          <Projetos />
        ) : activeModule === "Biblioteca de códigos" ? (
          <BibliotecaCodigos />
        ) : activeModule === "Bugs e soluções" ? (
          <Bugs />
        ) : activeModule === "Automações" ? (
          <Automacoes />
        ) : activeModule === "Inteligência artificial" ? (
          <RecursosIA />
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