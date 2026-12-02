import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import type { Ref } from 'react'

import { Link } from '@/interfaces/routing/Link'

import { FontSizeButton } from './FontSizeButton'
import { ThemeToggle } from './ThemeToggle'
import { IconButton } from './ui/IconButton'
import { Isotype } from './ui/Isotype'

export interface HeaderProps {
  onOpenSidebar: () => void
  isSidebarOpen: boolean
  menuButtonRef: Ref<HTMLButtonElement>
  /** En escritorio: muestra u oculta la columna del historial. */
  isSidebarCollapsed?: boolean | undefined
  onToggleSidebar?: (() => void) | undefined
}

export function Header({
  onOpenSidebar,
  isSidebarOpen,
  menuButtonRef,
  isSidebarCollapsed = false,
  onToggleSidebar,
}: HeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-1 px-2 min-[400px]:gap-2 min-[400px]:px-3">
      <IconButton
        ref={menuButtonRef}
        aria-expanded={isSidebarOpen}
        label="Abrir historial"
        icon={<Menu size={20} strokeWidth={1.5} />}
        onClick={onOpenSidebar}
        aria-controls="sidebar"
        className="md:hidden"
      />
      {onToggleSidebar && (
        <IconButton
          aria-expanded={!isSidebarCollapsed}
          aria-controls="sidebar"
          label={isSidebarCollapsed ? 'Mostrar historial' : 'Ocultar historial'}
          icon={
            isSidebarCollapsed ? (
              <PanelLeftOpen size={20} strokeWidth={1.5} />
            ) : (
              <PanelLeftClose size={20} strokeWidth={1.5} />
            )
          }
          onClick={onToggleSidebar}
          className="max-md:hidden"
        />
      )}
      <div className="flex min-w-0 flex-1 items-center gap-2.5 md:pl-2">
        <Isotype className="size-6 md:hidden" />
        <h1 className="truncate text-base font-medium">Asistente de Carabayllo</h1>
      </div>
      <nav aria-label="Sitio" className="flex items-center gap-1">
        <Link
          to={{ name: 'sources' }}
          className="text-ink-muted hover:bg-sunken hover:text-ink rounded-control hidden h-11 items-center px-3 text-sm sm:inline-flex"
        >
          Fuentes
        </Link>
        <Link
          to={{ name: 'home' }}
          className="text-ink-muted hover:bg-sunken hover:text-ink rounded-control inline-flex h-11 items-center px-2 text-sm whitespace-nowrap min-[400px]:px-3"
        >
          Ir a la portada
        </Link>
      </nav>
      <FontSizeButton />
      <ThemeToggle />
    </header>
  )
}
