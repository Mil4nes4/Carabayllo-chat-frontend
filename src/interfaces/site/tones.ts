/**
 * Tonos de apoyo de la paleta (ver `styles/index.css`): el verde de marca más ladrillo, cielo y
 * buganvilla. Se usan en iconos, etiquetas e ilustraciones; nunca en botones ni enlaces.
 */
export type Tone = 'brand' | 'clay' | 'sky' | 'bloom'

// Repartidos para que en la grilla de 3 columnas no queden dos tarjetas vecinas del mismo tono.
const TOPIC_TONES: Readonly<Record<string, Tone>> = {
  Construcción: 'clay',
  'Terrenos y predios': 'brand',
  'Negocios y publicidad': 'bloom',
  'Transporte y mototaxis': 'sky',
  'Seguridad en edificaciones': 'clay',
  Tributos: 'brand',
  'Registro civil y documentos': 'bloom',
  'Organizaciones vecinales': 'sky',
  Otros: 'clay',
}

/** Tono propio de cada tema del TUPA (verde para los que no figuran). */
export function topicTone(topic: string): Tone {
  return TOPIC_TONES[topic] ?? 'brand'
}

/** Fondo suave con texto del tono: etiquetas y cuadritos de icono. */
export const TONE_SOFT: Readonly<Record<Tone, string>> = {
  brand: 'bg-brand-soft text-brand',
  clay: 'bg-clay-soft text-clay',
  sky: 'bg-sky-soft text-sky',
  bloom: 'bg-bloom-soft text-bloom',
}

/** Clase que fija `--tone` y `--tone-soft` (las leen las tarjetas de tema y sus ilustraciones). */
export const TONE_SCOPE: Readonly<Record<Tone, string>> = {
  brand: 'tone-brand',
  clay: 'tone-clay',
  sky: 'tone-sky',
  bloom: 'tone-bloom',
}
