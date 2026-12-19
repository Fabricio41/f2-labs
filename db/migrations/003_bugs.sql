CREATE TABLE IF NOT EXISTS bugs (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    projeto_id BIGINT REFERENCES projetos(id) ON DELETE SET NULL,
    titulo VARCHAR(150) NOT NULL,
    descricao TEXT NOT NULL,
    hipoteses TEXT,
    causa_confirmada TEXT,
    solucao TEXT,
    justificativa TEXT,
    validacao TEXT,
    prevencao TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'aberto'
        CHECK (status IN ('aberto', 'investigando', 'resolvido')),
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
