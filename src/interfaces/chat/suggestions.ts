import { Heart, ShieldCheck, Store, Trash2, type LucideIcon } from 'lucide-react'

export interface Suggestion {
  readonly question: string
  readonly icon: LucideIcon
}

/**
 * Preguntas de ejemplo de la pantalla inicial del asistente. Se eligieron porque la búsqueda
 * encuentra para cada una fragmentos del documento que la responde con distancia holgada
 * (entre 0,28 y 0,35, con el umbral en 0,5): TUPA 2024, Ordenanza de licencias de
 * funcionamiento y Cuadro de Infracciones y Sanciones.
 */
export const SUGGESTIONS: readonly Suggestion[] = [
  {
    question: '¿Qué requisitos necesito para sacar la licencia de funcionamiento de una bodega?',
    icon: Store,
  },
  { question: '¿Qué necesito para casarme por civil en Carabayllo?', icon: Heart },
  { question: '¿Cuál es la multa por arrojar desmonte o basura en la vía pública?', icon: Trash2 },
  {
    question:
      '¿Cómo obtengo el certificado de inspección técnica de seguridad en edificaciones para mi local?',
    icon: ShieldCheck,
  },
]
