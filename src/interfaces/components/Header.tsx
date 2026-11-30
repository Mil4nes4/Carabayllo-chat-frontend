import { Menu } from 'lucide-react'

import { ThemeToggle } from './ThemeToggle'
import { IconButton } from './ui/IconButton'

export function Header({ onOpenSidebar }: { onOpenSidebar: () => void }) {
  return (
    <header className="border-line bg-surface flex h-14 shrink-0 items-center gap-2 border-b px-3">
      <IconButton
        label="Abrir historial"
        icon={<Menu size={20} strokeWidth={1.5} />}
        onClick={onOpenSidebar}
        aria-controls="sidebar"
        className="md:hidden"
      />
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-base leading-tight font-semibold">
          Municipalidad de Carabayllo
        </h1>
        <p className="text-ink-muted truncate text-xs">Asistente de trámites y servicios</p>
      </div>
      <ThemeToggle />
    </header>
  )
}
