import { z } from "zod";

export const automacaoSchema = z.object({
  projeto_id: z.string().refine(id =>
    /^[1-9]\d{0,18}$/.test(id) &&
    BigInt(id) <= BigInt("9223372036854775807")
  ).nullish(),

  nome: z.string().trim().min(1).max(150),
  descricao: z.string().max(10000).nullish(),
  plataforma: z.string().trim().min(1).max(50),
  versao: z.string().trim().min(1).max(30).default("1.0"),

  fluxo_json: z.union([
    z.record(z.string(), z.unknown()),
    z.array(z.unknown())
  ]).refine(
    valor => JSON.stringify(valor).length <= 1000000,
    { message: "JSON muito grande" }
  ).nullish(),

  instrucoes: z.string().max(20000).nullish(),
  status: z.enum(["rascunho", "validado", "arquivado"])
    .default("rascunho")
});
