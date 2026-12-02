// Ancho del paisaje (viewBox) y posición del Palacio Municipal, al que llega la ruta.
export const ART_WIDTH = 720
const ART_HEIGHT = 210
const TOWN_HALL_X = 370
// En la vista final el paisaje se achica hasta caber entero, pero no a menos de la mitad: en un
// celular en vertical quedaría una tira diminuta (ahí se recortan un poco los extremos).
const MIN_WHOLE_SCALE = 0.5

/**
 * Encuadres de la cámara según el tamaño de la vista: primero las casas de la izquierda, luego el
 * extremo derecho y después el Palacio, y al final se aleja para mostrar el paisaje entero. El CSS
 * los lee como variables (`--s0`, `--tx1`, `--tx2`, `--tx3`, `--s3`).
 */
export function cameraFrames(viewWidth: number, viewHeight: number) {
  const height = viewHeight * 0.88
  const width = (height * ART_WIDTH) / ART_HEIGHT
  const scale = Math.min(1.9, Math.max(1.15, (viewWidth * ART_WIDTH) / (400 * width)))
  const shift = (x: number) => -x * scale
  // Vista final: entero si cabe; si el paisaje es más ancho que la vista, se aleja hasta caber.
  const wholeScale = Math.min(1, Math.max(MIN_WHOLE_SCALE, viewWidth / width))
  return {
    scale,
    right: shift(Math.max(0, width - viewWidth / scale)),
    townHall: shift(Math.max(0, (TOWN_HALL_X / ART_WIDTH) * width - viewWidth / (2 * scale))),
    whole: (viewWidth - width * wholeScale) / 2,
    wholeScale,
  }
}
