const SUGGESTIONS = [
  '¿Cómo pago el impuesto predial de 2026?',
  '¿Qué requisitos necesito para una licencia de funcionamiento?',
  '¿Cuánto son los arbitrios de 2026 y cuándo vencen?',
  '¿Dónde y cómo solicito un certificado de numeración?',
] as const

export function Welcome({ onPick }: { onPick: (question: string) => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-10">
      <div className="w-full max-w-2xl">
        <h2 className="font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
          ¿En qué trámite te ayudamos hoy?
        </h2>
        <p className="text-ink-muted mt-3 max-w-prose text-base">
          Consulta requisitos, costos, plazos y pasos de los servicios de la Municipalidad Distrital
          de Carabayllo. Las respuestas se basan en sus documentos oficiales.
        </p>

        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {SUGGESTIONS.map((suggestion) => (
            <li key={suggestion}>
              <button
                type="button"
                onClick={() => {
                  onPick(suggestion)
                }}
                className="rounded-panel border-line bg-surface hover:border-brand hover:bg-brand-soft h-full w-full border p-4 text-left text-[0.9375rem] transition-colors"
              >
                {suggestion}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
