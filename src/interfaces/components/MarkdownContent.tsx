import type { ComponentProps } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface MdNode {
  type: string
  value?: string
  children?: MdNode[]
  data?: Record<string, unknown>
}

const CITATION = /\[(\d{1,2})\]/g
// Dentro de estos nodos un "[1]" no es una cita del texto de la respuesta.
const SKIP_CITATIONS = new Set(['link', 'linkReference', 'inlineCode', 'code'])

function citationNodes(value: string): MdNode[] | undefined {
  const nodes: MdNode[] = []
  let last = 0
  for (const match of value.matchAll(CITATION)) {
    if (match.index > last) nodes.push({ type: 'text', value: value.slice(last, match.index) })
    nodes.push({
      type: 'citation',
      data: { hName: 'sup', hProperties: { 'data-citation': match[1] } },
      children: [{ type: 'text', value: match[0] }],
    })
    last = match.index + match[0].length
  }
  if (nodes.length === 0) return undefined
  if (last < value.length) nodes.push({ type: 'text', value: value.slice(last) })
  return nodes
}

function markCitations(node: MdNode): void {
  if (!node.children || SKIP_CITATIONS.has(node.type)) return
  node.children = node.children.flatMap((child) => {
    if (child.type !== 'text' || child.value === undefined) {
      markCitations(child)
      return [child]
    }
    return citationNodes(child.value) ?? [child]
  })
}

/** Convierte las citas [1], [2]… del texto en referencias discretas (sup) sin tocar enlaces ni código. */
function remarkCitations() {
  return (tree: object) => {
    markCitations(tree as MdNode)
  }
}

// Nodos cuyo texto no se parte en palabras al animar la llegada (código y citas).
const SKIP_WORDS = new Set(['code', 'inlineCode', 'citation', 'html'])

function wrapWords(node: MdNode): void {
  if (!node.children || SKIP_WORDS.has(node.type)) return
  node.children = node.children.flatMap((child) => {
    if (child.type !== 'text' || child.value === undefined) {
      wrapWords(child)
      return [child]
    }
    return child.value
      .split(/(\s+)/)
      .filter((part) => part !== '')
      .map((part) =>
        /^\s+$/.test(part)
          ? { type: 'text', value: part }
          : {
              type: 'freshWord',
              data: { hName: 'span', hProperties: { className: ['word-in'] } },
              children: [{ type: 'text', value: part }],
            },
      )
  })
}

/**
 * Mientras llega la respuesta, cada palabra del último bloque va en su propio `span.word-in`, que
 * entra con un fundido corto al montarse. Como el texto solo crece al final, las palabras ya
 * montadas conservan su lugar (y su clave) y no se repiten: solo se anima lo que acaba de llegar,
 * en el mismo cuadro en que llega. Los bloques anteriores quedan como texto normal.
 */
function remarkFreshWords() {
  return (tree: object) => {
    const last = (tree as MdNode).children?.at(-1)
    if (last) wrapWords(last)
  }
}

const components: Components = {
  sup: (props) => {
    const rest = omitNode(props)
    const citation = (rest as { 'data-citation'?: string })['data-citation']
    if (citation === undefined) return <sup {...rest} />
    return (
      <sup data-citation={citation} className="ms-0.5 text-[0.7em] font-medium select-none">
        {/* Al pulsarla, la respuesta resalta su recuadro en «Fuentes citadas». */}
        <button
          type="button"
          data-citation={citation}
          title={`Ver la fuente ${citation}`}
          className="text-brand hover:bg-brand-soft rounded px-0.5 underline-offset-2 hover:underline"
        >
          <span aria-hidden="true">[{citation}]</span>
          <span className="sr-only">Fuente {citation}</span>
        </button>
      </sup>
    )
  },
  h1: (props) => <h2 className="mt-6 mb-2 text-lg font-semibold first:mt-0" {...omitNode(props)} />,
  h2: (props) => (
    <h3 className="mt-6 mb-2 text-base font-semibold first:mt-0" {...omitNode(props)} />
  ),
  h3: (props) => (
    <h4 className="mt-4 mb-1 text-base font-semibold first:mt-0" {...omitNode(props)} />
  ),
  p: (props) => <p className="my-3 first:mt-0 last:mb-0" {...omitNode(props)} />,
  ul: (props) => (
    <ul className="marker:text-ink-muted my-3 list-disc space-y-1 pl-6" {...omitNode(props)} />
  ),
  ol: (props) => (
    <ol className="marker:text-ink-muted my-3 list-decimal space-y-1 pl-6" {...omitNode(props)} />
  ),
  a: ({ href, ...props }) =>
    // Sin un destino http(s) válido no hay enlace: se muestra solo el texto.
    href && /^(https?:|mailto:|tel:)/i.test(href) ? (
      <a
        href={href}
        className="text-brand hover:text-brand-hover underline underline-offset-2"
        target="_blank"
        rel="noreferrer noopener"
        {...omitNode(props)}
      />
    ) : (
      <span {...omitNode(props)} />
    ),
  // Las imágenes remotas que genere el modelo no se cargan: evita peticiones externas y rastreo.
  img: () => null,
  pre: (props) => (
    <pre
      className="rounded-control bg-sunken my-3 overflow-x-auto p-3 text-sm [&>code]:bg-transparent [&>code]:p-0"
      {...omitNode(props)}
    />
  ),
  strong: (props) => <strong className="font-semibold" {...omitNode(props)} />,
  blockquote: (props) => (
    <blockquote
      className="border-line-strong text-ink-muted my-3 border-l-2 pl-4"
      {...omitNode(props)}
    />
  ),
  code: (props) => (
    <code className="bg-sunken rounded px-1.5 py-0.5 text-[0.9em]" {...omitNode(props)} />
  ),
  hr: () => <hr className="border-line my-6" />,
  table: (props) => (
    <div className="rounded-control border-line my-4 overflow-x-auto border">
      <table className="w-full border-collapse text-sm" {...omitNode(props)} />
    </div>
  ),
  th: (props) => (
    <th
      className="border-line bg-sunken border-b px-3 py-2 text-left font-semibold"
      {...omitNode(props)}
    />
  ),
  td: (props) => <td className="border-line border-b px-3 py-2 align-top" {...omitNode(props)} />,
}

/** react-markdown pasa el nodo del AST como prop; no debe llegar al DOM. */
function omitNode<T extends { node?: unknown }>(props: T): Omit<T, 'node'> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { node: _node, ...rest } = props
  return rest
}

export type MarkdownContentProps = Pick<ComponentProps<'div'>, 'className'> & {
  children: string
  /** La respuesta está llegando: las palabras nuevas del último bloque entran con un fundido. */
  animateTail?: boolean | undefined
}

const PLUGINS = [remarkGfm, remarkCitations]
const STREAMING_PLUGINS = [remarkGfm, remarkCitations, remarkFreshWords]

/** Muestra Markdown (listas, tablas, enlaces). El HTML crudo no se interpreta. */
export function MarkdownContent({
  children,
  className,
  animateTail = false,
}: MarkdownContentProps) {
  return (
    <div className={`min-w-0 [overflow-wrap:anywhere] ${className ?? ''}`}>
      <ReactMarkdown
        remarkPlugins={animateTail ? STREAMING_PLUGINS : PLUGINS}
        components={components}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
