/** Evento que anuncia qué cita [n] se pulsó (lo escucha la columna de fuentes en pantallas anchas). */
export const CITATION_EVENT = 'carabayllo:cita'

const LIT_MS = 1800

/** Resalta un recuadro de fuente un momento (reinicia el resaltado si ya estaba encendido). */
export function lightUp(box: HTMLElement) {
  delete box.dataset.lit
  box.getBoundingClientRect() // reinicia la animación
  box.dataset.lit = 'true'
  window.setTimeout(() => {
    delete box.dataset.lit
  }, LIT_MS)
}
