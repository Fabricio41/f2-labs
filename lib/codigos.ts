import { z } from "zod";

export const codigoSchema = z.object({
  titulo: z.string().trim().min(1).max(150),
  descricao: z.string().max(5000).nullish(),
  linguagem: z.string().trim().min(1).max(50),
  categoria: z.string().trim().min(1).max(80),
  codigo: z.string().max(100000).refine(
    valor => valor.trim().length > 0
  ),
  explicacao: z.string().max(10000).nullish(),
  exemplo: z.string().max(10000).nullish(),
});
