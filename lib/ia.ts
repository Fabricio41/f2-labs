import { z } from "zod";
import { idValido } from "@/lib/ids";

export const recursoIASchema = z.object({
  projeto_id: z.string().refine(idValido).nullish(),
  nome: z.string().trim().min(1).max(150),
  tipo: z.enum(["prompt", "agente"]),
  objetivo: z.string().trim().min(1).max(10000),
  provedor: z.string().trim().max(50).nullish(),
  modelo: z.string().trim().max(100).nullish(),

  instrucoes: z.string().max(50000).refine(
    texto => texto.trim().length > 0
  ),

  exemplo: z.string().max(20000).nullish(),
  versao: z.string().trim().min(1).max(30).default("1.0"),
  status: z.enum(["rascunho", "testado", "arquivado"])
    .default("rascunho")
});
