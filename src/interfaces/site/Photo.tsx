import type { ImgHTMLAttributes, Ref } from 'react'

import { PHOTO_WIDTHS } from './photo-widths'

/** Nombre de la foto (`plaza-de-armas`) a partir de su ruta original (`/fotos/plaza-de-armas.jpg`). */
function photoName(src: string): string | undefined {
  return /^\/fotos\/([\w-]+)\.jpg$/.exec(src)?.[1]
}

/** `srcset` de una foto en el formato dado (`avif` o `webp`), o nada si no tiene versiones. */
function photoSrcSet(src: string, format: 'avif' | 'webp'): string | undefined {
  const name = photoName(src)
  const widths = name ? PHOTO_WIDTHS[name] : undefined
  if (!name || !widths?.length) return undefined
  return widths.map((w) => `/fotos/opt/${name}-${String(w)}.${format} ${String(w)}w`).join(', ')
}

export interface PhotoProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'ref'> {
  /** Ruta del JPG original en `public/fotos` (queda como respaldo). */
  src: string
  /** Ancho con que se muestra, para que el navegador elija la versión justa. */
  sizes: string
  imgRef?: Ref<HTMLImageElement> | undefined
}

/**
 * Foto del distrito en AVIF o WebP, en el ancho que pida la pantalla, con el JPG original como
 * respaldo. El `<picture>` no genera caja (`display: contents`): el `<img>` se maqueta igual que
 * si estuviera solo.
 */
export function Photo({ src, sizes, imgRef, alt = '', ...props }: PhotoProps) {
  const avif = photoSrcSet(src, 'avif')
  const webp = photoSrcSet(src, 'webp')
  return (
    <picture className="contents">
      {avif && <source type="image/avif" srcSet={avif} sizes={sizes} />}
      {webp && <source type="image/webp" srcSet={webp} sizes={sizes} />}
      <img ref={imgRef} src={src} alt={alt} {...props} />
    </picture>
  )
}
