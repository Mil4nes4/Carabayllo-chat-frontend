/**
 * Plantilla para armar atributos SVG con números: `svg\`M${x} ${y}\`` equivale a la cadena
 * interpolada, pero deja explícito que los valores son coordenadas.
 */
export function svg(strings: TemplateStringsArray, ...values: number[]): string {
  return String.raw({ raw: strings }, ...values)
}
