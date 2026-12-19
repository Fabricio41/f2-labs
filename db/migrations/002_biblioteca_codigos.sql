CREATE TABLE IF NOT EXISTS codigos (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    descricao TEXT,
    linguagem VARCHAR(50) NOT NULL,
    categoria VARCHAR(80) NOT NULL,
    codigo TEXT NOT NULL,
    explicacao TEXT,
    exemplo TEXT,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
