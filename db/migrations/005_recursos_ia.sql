CREATE TABLE IF NOT EXISTS recursos_ia (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    projeto_id BIGINT REFERENCES projetos(id) ON DELETE SET NULL,
    nome VARCHAR(150) NOT NULL,
    tipo VARCHAR(20) NOT NULL
        CHECK (tipo IN ('prompt', 'agente')),
    objetivo TEXT NOT NULL,
    provedor VARCHAR(50),
    modelo VARCHAR(100),
    instrucoes TEXT NOT NULL,
    exemplo TEXT,
    versao VARCHAR(30) DEFAULT '1.0',
    status VARCHAR(20) NOT NULL DEFAULT 'rascunho'
        CHECK (status IN ('rascunho', 'testado', 'arquivado')),
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
