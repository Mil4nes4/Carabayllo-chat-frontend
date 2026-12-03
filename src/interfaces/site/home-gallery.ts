import { PHOTO_CREDITS, type PhotoCredit } from './photo-credits'

/** Foto de «Conoce Carabayllo», con su crédito tomado de `photo-credits.ts`. */
export interface GalleryPhoto {
  readonly src: string
  readonly title: string
  readonly alt: string
  /** Frase corta que se muestra bajo la foto en el visor (solo lo que se ve en ella). */
  readonly description: string
  readonly credit: PhotoCredit | undefined
}

const PHOTOS = [
  {
    src: '/fotos/municipalidad.jpg',
    title: 'Municipalidad',
    alt: 'Edificio de la Municipalidad de Carabayllo frente a la plaza',
    description: 'Edificio de la Municipalidad de Carabayllo, frente a la plaza.',
  },
  {
    src: '/fotos/paseo-de-la-plaza.jpg',
    title: 'Paseo de la Plaza',
    alt: 'Paseo de la Plaza de Armas de Carabayllo',
    description: 'Paseo peatonal de la Plaza de Armas de Carabayllo, con sus barandas y faroles.',
  },
  {
    src: '/fotos/casa-hacienda-punchauca.jpg',
    title: 'Casa hacienda Punchauca',
    alt: 'Casa hacienda Punchauca',
    description: 'Casa hacienda Punchauca, en el distrito de Carabayllo.',
  },
  {
    src: '/fotos/muralla-tungasuca.jpg',
    title: 'Muralla de Tungasuca',
    alt: 'Muralla de Tungasuca',
    description: 'Restos de la muralla arqueológica de Tungasuca, en Carabayllo.',
  },
  {
    src: '/fotos/capilla-hacienda-caballero.jpg',
    title: 'Capilla de la hacienda Caballero',
    alt: 'Fachada de adobe de la capilla de la hacienda Caballero, con su campanario',
    description: 'Fachada de adobe de la capilla de la hacienda Caballero, con su campanario.',
  },
  {
    src: '/fotos/fundo-el-fortin.jpg',
    title: 'Fundo El Fortín',
    alt: 'Torreón y muros de la casa hacienda del fundo El Fortín',
    description: 'Torreón y muros de la casa hacienda del fundo El Fortín.',
  },
] as const

export const GALLERY: readonly GalleryPhoto[] = PHOTOS.map((photo) => ({
  ...photo,
  credit: PHOTO_CREDITS.find((credit) => credit.src === photo.src),
}))

/** Índice de la foto anterior (`delta` = -1) o siguiente (1); da la vuelta en los extremos. */
export function stepPhoto(index: number, delta: number, length: number): number {
  if (length <= 0) return 0
  return (((index + delta) % length) + length) % length
}

/** Texto del contador del visor: «3 de 6». */
export function photoCounter(index: number, length: number): string {
  return `${String(index + 1)} de ${String(length)}`
}

interface Box {
  left: number
  top: number
  width: number
  height: number
}

/**
 * Transformación que lleva la caja `to` (el visor ya en su lugar) a la caja `from` (la foto de
 * la galería), con origen arriba a la izquierda: es el primer cuadro de una animación FLIP.
 */
export function flipTransform(from: Box, to: Box): string {
  const dx = from.left - to.left
  const dy = from.top - to.top
  const sx = from.width / (to.width || 1)
  const sy = from.height / (to.height || 1)
  return `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`
}

/**
 * A qué elemento enfocable pasa el foco con Tab dentro del visor para que no salga de él:
 * devuelve el índice al que saltar, o `undefined` si el navegador puede seguir normalmente.
 * `current` es -1 cuando el foco está en el propio diálogo.
 */
export function wrapFocus(current: number, count: number, backwards: boolean): number | undefined {
  if (count === 0) return undefined
  if (backwards) return current <= 0 ? count - 1 : undefined
  return current === -1 || current >= count - 1 ? 0 : undefined
}
