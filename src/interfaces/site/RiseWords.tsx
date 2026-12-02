import { m } from 'motion/react'
import { Fragment } from 'react'

/**
 * Texto que sube palabra por palabra desde debajo de su línea (solo `transform`, así que con
 * movimiento reducido Motion lo deja en su sitio al instante). Los espacios quedan como texto
 * normal, para que el nombre accesible del título siga igual.
 */
export function RiseWords({ text, delay = 0.05 }: { text: string; delay?: number }) {
  const words = text.split(/\s+/).filter(Boolean)
  return (
    <>
      {words.map((word, index) => (
        <Fragment key={`${word}-${String(index)}`}>
          <span className="rise-word">
            <m.span
              className="inline-block"
              initial={{ y: '105%' }}
              animate={{ y: '0%' }}
              transition={{ duration: 0.7, delay: delay + index * 0.045, ease: [0.22, 1, 0.36, 1] }}
            >
              {word}
            </m.span>
          </span>
          {index < words.length - 1 && ' '}
        </Fragment>
      ))}
    </>
  )
}
