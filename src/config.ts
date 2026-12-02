import { z } from 'zod'

const envSchema = z.object({
  VITE_API_URL: z.url().default('http://localhost:8000'),
  // Apagado por defecto: «¿Qué faltó?» y el panel de calidad necesitan el backend con la migración 0005.
  VITE_QUALITY_FEATURES: z.enum(['true', 'false']).default('false'),
})

export interface AppConfig {
  readonly apiUrl: string
  readonly qualityFeatures: boolean
}

/** Valida las variables de entorno al arrancar para fallar pronto y con un mensaje claro. */
export function loadConfig(env: Record<string, unknown>): AppConfig {
  const parsed = envSchema.safeParse(env)
  if (!parsed.success) {
    throw new Error(`Configuración inválida: ${z.prettifyError(parsed.error)}`)
  }
  return {
    apiUrl: parsed.data.VITE_API_URL,
    qualityFeatures: parsed.data.VITE_QUALITY_FEATURES === 'true',
  }
}
