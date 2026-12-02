// Ancho del paisaje (viewBox) y posición del Palacio Municipal, al que llega la ruta.
export const ART_WIDTH = 720
const ART_HEIGHT = 210
const TOWN_HALL_X = 370

/**
 * Encuadres de la cámara según el tamaño de la vista: primero las casas de la izquierda, luego el
 * extremo derecho y después el Palacio, y al final se aleja para mostrar el paisaje entero. El CSS
 * los lee como variables (`--s0`, `--tx1`, `--tx2`, `--tx3`).
 */
export function cameraFrames(viewWidth: number, viewHeight: number) {
  const height = viewHeight * 0.88
  const width = (height * ART_WIDTH) / ART_HEIGHT
  const scale = Math.min(1.9, Math.max(1.15, (viewWidth * ART_WIDTH) / (400 * width)))
  const shift = (x: number) => -x * scale
  return {
    scale,
    right: shift(Math.max(0, width - viewWidth / scale)),
    townHall: shift(Math.max(0, (TOWN_HALL_X / ART_WIDTH) * width - viewWidth / (2 * scale))),
    whole: width > viewWidth ? -(width - viewWidth) / 2 : (viewWidth - width) / 2,
  }
}
