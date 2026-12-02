import { ArrowUp } from 'lucide-react'
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type SyntheticEvent,
} from 'react'

import { MAX_QUESTION_LENGTH } from '@/domain'
import { SUGGESTIONS } from '@/interfaces/chat/suggestions'
import { useCurtainCovering, useIntroDone } from '@/interfaces/motion/curtain-store'
import { Photo } from '@/interfaces/site/Photo'

interface CollagePhoto {
  readonly src: string
  readonly alt: string
  readonly caption: string
}

// Cinco fotos del distrito alrededor del titular (mismas licencias que el resto del sitio).
const COLLAGE: readonly CollagePhoto[] = [
  {
    src: '/fotos/plaza-de-armas.jpg',
    alt: 'Plaza de Armas de Carabayllo con los cerros al fondo',
    caption: 'Plaza de Armas · Joseperuano · CC BY-SA 4.0',
  },
  {
    src: '/fotos/palacio-municipal.jpg',
    alt: 'Edificio del Palacio Municipal de Carabayllo',
    caption: 'Palacio Municipal · Percy Patrick Yamo Cruz · CC BY-SA 4.0',
  },
  {
    src: '/fotos/capilla-hacienda-caballero.jpg',
    alt: 'Capilla de adobe de la hacienda Caballero',
    caption: 'Capilla de la hacienda Caballero · Jasdrade · CC BY-SA 4.0',
  },
  {
    src: '/fotos/muralla-tungasuca.jpg',
    alt: 'Muralla arqueológica de Tungasuca',
    caption: 'Muralla de Tungasuca · Edin Romero · CC BY-SA 4.0',
  },
  {
    src: '/fotos/huaca-con-con.jpg',
    alt: 'Muros de adobe de la huaca Con Con',
    caption: 'Huaca Con Con · Emerson Quiroz · CC BY-SA 4.0',
  },
]

const TITLE_LINES = ['¿Qué trámite', 'necesitas hacer en', 'la Municipalidad?'] as const

export interface CollageStartProps {
  /** Ya se envió la primera pregunta: las fotos se dispersan y el titular se encoge. */
  readonly leaving: boolean
  readonly onAsk: (question: string) => void
}

/**
 * Pantalla inicial del asistente: titular grande, fotos del distrito alrededor, el campo de
 * pregunta con un haz que recorre su borde y preguntas de ejemplo. Las fotos llegan desde los
 * bordes cuando el telón ya se retiró; al preguntar, se dispersan y da paso a la conversación.
 */
export function CollageStart({ leaving, onAsk }: CollageStartProps) {
  const covering = useCurtainCovering()
  const introDone = useIntroDone()
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    textareaRef.current?.focus({ preventScroll: true })
  }, [])

  const canSend = value.trim() !== '' && !leaving

  function submit() {
    if (!canSend) return
    onAsk(value)
  }

  function handleSubmit(event: SyntheticEvent) {
    event.preventDefault()
    submit()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <div
      className="collage-start"
      data-enter={introDone && !covering}
      data-leaving={leaving || undefined}
      inert={leaving}
    >
      <div className="collage-stage">
        <div className="collage-photos">
          {COLLAGE.map((photo, k) => (
            <figure
              key={photo.src}
              className={`collage-photo collage-photo-${String(k + 1)}`}
              style={{ '--k': k } as CSSProperties}
            >
              <Photo
                src={photo.src}
                sizes="(min-width: 64rem) 18rem, 10rem"
                alt={photo.alt}
                decoding="async"
              />
              <figcaption>{photo.caption}</figcaption>
            </figure>
          ))}
        </div>

        <div className="collage-center">
          <h2 className="collage-title">
            <span className="sr-only">{TITLE_LINES.join(' ')}</span>
            {TITLE_LINES.map((line, k) => (
              <span key={line} className="collage-line" aria-hidden="true">
                <span style={{ '--k': k } as CSSProperties}>{line}</span>
              </span>
            ))}
          </h2>
          <p className="collage-lead">
            Pregúntalo como lo dirías en la ventanilla. El asistente responde con el costo, el plazo
            y los requisitos, y te dice en qué documento está cada dato.
          </p>

          <form onSubmit={handleSubmit} className="collage-form">
            <div className="collage-question">
              <label htmlFor="question" className="sr-only">
                Escribe tu consulta
              </label>
              <textarea
                ref={textareaRef}
                id="question"
                rows={2}
                value={value}
                maxLength={MAX_QUESTION_LENGTH}
                placeholder="Por ejemplo: ¿qué necesito para abrir una bodega en mi casa?"
                onChange={(event) => {
                  setValue(event.target.value)
                }}
                onKeyDown={handleKeyDown}
                className="placeholder:text-ink-muted min-h-14 w-full min-w-0 flex-1 resize-none bg-transparent px-3 py-2 text-[1.0625rem] leading-normal outline-none"
              />
              <button
                type="submit"
                disabled={!canSend}
                className="bg-action text-on-action hover:bg-action-hover disabled:bg-sunken disabled:text-ink-muted inline-flex min-h-11 shrink-0 items-center gap-2 self-end rounded-full px-5 font-medium transition-colors duration-150 disabled:cursor-not-allowed"
              >
                Preguntar
                <ArrowUp size={18} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </form>

          <ul className="collage-examples" aria-label="Preguntas de ejemplo">
            {SUGGESTIONS.map(({ question }) => (
              <li key={question}>
                <button
                  type="button"
                  disabled={leaving}
                  onClick={() => {
                    onAsk(question)
                  }}
                >
                  {question}
                </button>
              </li>
            ))}
          </ul>
          <p className="collage-note">
            Orienta según el TUPA 2024 y las normas posteriores. El trámite se presenta en la
            Municipalidad.
          </p>
        </div>
      </div>
    </div>
  )
}
