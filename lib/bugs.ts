import { z } from "zod";

const texto = z.string().trim().max(10000).nullish();

export const bugSchema = z.object({
  projeto_id: z.string().refine(id =>
    /^[1-9]\d{0,18}$/.test(id) &&
    BigInt(id) <= BigInt("9223372036854775807")
  ).nullish(),

  titulo: z.string().trim().min(1).max(150),
  descricao: z.string().trim().min(1).max(10000),
  hipoteses: texto,
  causa_confirmada: texto,
  solucao: texto,
  justificativa: texto,
  validacao: texto,
  prevencao: texto,
  status: z.enum(["aberto", "investigando", "resolvido"])
    .default("aberto")
}).superRefine((dados, contexto) => {

  if (dados.status === "resolvido") {
    const campos = [
      "causa_confirmada",
      "solucao",
      "validacao"
    ] as const;

    for (const campo of campos) {
      if (!dados[campo]?.trim()) {
        contexto.addIssue({
          code: "custom",
          path: [campo],
          message: "Campo obrigatório para concluir o bug"
        });
      }
    }
  }
});
