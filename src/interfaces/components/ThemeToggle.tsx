import { Moon, Sun } from 'lucide-react'
import { flushSync } from 'react-dom'

import { useTheme } from '@/interfaces/hooks/useTheme'
import { changeTheme } from '@/interfaces/motion/change-screen'

import { IconButton } from './ui/IconButton'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <IconButton
      label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
      icon={isDark ? <Sun size={20} strokeWidth={1.5} /> : <Moon size={20} strokeWidth={1.5} />}
      onClick={(event) => {
        // El tema nuevo se abre en círculo desde el botón.
        changeTheme(() => {
          flushSync(toggleTheme)
        }, event.currentTarget)
      }}
    />
  )
}
