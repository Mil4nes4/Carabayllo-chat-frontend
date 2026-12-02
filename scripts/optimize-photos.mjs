/*
 * Genera las versiones livianas de las fotos de `public/fotos/*.jpg`: AVIF y WebP en varios
 * anchos (sin agrandar nunca el original), en `public/fotos/opt/`, y la lista de anchos en
 * `src/interfaces/site/photo-widths.ts`. El JPG original se queda como respaldo.
 *
 * Uso: node scripts/optimize-photos.mjs (vuelve a correrlo al agregar o cambiar una foto).
 */
import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import sharp from 'sharp'

const SOURCE = 'public/fotos'
const OUTPUT = join(SOURCE, 'opt')
const WIDTHS = [480, 800, 1280]

await mkdir(OUTPUT, { recursive: true })
const files = (await readdir(SOURCE)).filter((name) => name.endsWith('.jpg')).sort()
const table = {}

for (const file of files) {
  const name = file.replace(/\.jpg$/, '')
  const image = sharp(join(SOURCE, file))
  const { width = 0 } = await image.metadata()
  // Los anchos que caben y, si el original es más angosto que el mayor, también el original.
  const widths = WIDTHS.filter((w) => w < width)
  if (!widths.includes(width) && width <= WIDTHS[WIDTHS.length - 1]) widths.push(width)
  if (width > WIDTHS[WIDTHS.length - 1]) widths.push(WIDTHS[WIDTHS.length - 1])
  const unique = [...new Set(widths)].sort((a, b) => a - b)
  for (const w of unique) {
    const resized = image.clone().resize({ width: w })
    await resized
      .clone()
      .avif({ quality: 52, effort: 6 })
      .toFile(join(OUTPUT, `${name}-${w}.avif`))
    await resized
      .clone()
      .webp({ quality: 74, effort: 6 })
      .toFile(join(OUTPUT, `${name}-${w}.webp`))
  }
  table[name] = unique
  console.log(name, unique.join(', '))
}

const lines = Object.entries(table).map(([name, widths]) => `  '${name}': [${widths.join(', ')}],`)
await writeFile(
  'src/interfaces/site/photo-widths.ts',
  `// Generado por scripts/optimize-photos.mjs: anchos disponibles de cada foto en public/fotos/opt.
export const PHOTO_WIDTHS: Readonly<Record<string, readonly number[]>> = {
${lines.join('\n')}
}
`,
)
