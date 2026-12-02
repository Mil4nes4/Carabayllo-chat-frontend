import { Menu } from 'lucide-react'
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
}

export function Header({ onOpenSidebar, isSidebarOpen, menuButtonRef }: HeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 px-3">
      <IconButton
        ref={menuButtonRef}
        aria-expanded={isSidebarOpen}
        label="Abrir historial"
        icon={<Menu size={20} strokeWidth={1.5} />}
        onClick={onOpenSidebar}
        aria-controls="sidebar"
        className="md:hidden"
      />
      <div className="flex min-w-0 flex-1 items-center gap-2.5 md:pl-2">
        <Isotype className="size-6 md:hidden" />
        <h1 className="truncate text-base font-medium">Asistente de Carabayllo</h1>
      </div>
      <nav aria-label="Sitio" className="flex items-center gap-1">
        <Link
          to={{ name: 'sources' }}
          className="text-ink-muted hover:bg-sunken hover:text-ink rounded-control hidden px-3 py-2 text-sm sm:inline-block"
        >
          Fuentes
        </Link>
        <Link
          to={{ name: 'home' }}
          className="text-ink-muted hover:bg-sunken hover:text-ink rounded-control px-3 py-2 text-sm"
        >
          Ir a la portada
        </Link>
      </nav>
      <FontSizeButton />
      <ThemeToggle />
    </header>
  )
}
