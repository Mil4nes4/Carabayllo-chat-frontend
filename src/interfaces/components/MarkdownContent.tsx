import type { ComponentProps } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'

const components: Components = {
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
}

/** Muestra Markdown (listas, tablas, enlaces). El HTML crudo no se interpreta. */
export function MarkdownContent({ children, className }: MarkdownContentProps) {
  return (
    <div className={`min-w-0 [overflow-wrap:anywhere] ${className ?? ''}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  )
}
