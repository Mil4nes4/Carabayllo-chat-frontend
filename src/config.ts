import { z } from 'zod'

const envSchema = z.object({
  VITE_API_URL: z.url().default('http://localhost:8000'),
})

export interface AppConfig {
  readonly apiUrl: string
}

/** Valida las variables de entorno al arrancar para fallar pronto y con un mensaje claro. */
export function loadConfig(env: Record<string, unknown>): AppConfig {
  const parsed = envSchema.safeParse(env)
  if (!parsed.success) {
    throw new Error(`Configuración inválida: ${z.prettifyError(parsed.error)}`)
  }
  return { apiUrl: parsed.data.VITE_API_URL }
}
