import { Menu } from 'lucide-react'
import type { Ref } from 'react'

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
      <a
        href="/fuentes"
        className="text-brand rounded px-2 py-1 text-sm underline underline-offset-4"
      >
        Fuentes
      </a>
      <ThemeToggle />
    </header>
  )
}
