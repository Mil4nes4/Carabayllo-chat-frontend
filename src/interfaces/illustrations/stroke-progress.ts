/**
 * Prepara los trazos de una ilustración para dibujarlos de izquierda a derecha: a cada trazo
 * (`.t`, `.d`, `.a`) le pone `pathLength="1"` y la variable `--p` con su posición horizontal,
 * de 0 a 1. El CSS usa `--p` para escalonar el dibujo (con el tiempo o con el scroll).
 * Los trazos dentro de `skip` se dejan como están (tienen su propia animación).
 */
export function markStrokeProgress(svg: SVGSVGElement, width: number, skip?: string) {
  svg.querySelectorAll<SVGGraphicsElement>('.t, .d, .a').forEach((node) => {
    if (skip && node.closest(skip)) return
    node.setAttribute('pathLength', '1')
    let progress = 0.5
    try {
      const box = node.getBBox()
      progress = (box.x + box.width / 2) / width
    } catch {
      // Sin medidas (el SVG no se pinta o el entorno no las calcula): queda al medio.
    }
    node.style.setProperty('--p', Math.min(1, Math.max(0, progress)).toFixed(3))
  })
}
