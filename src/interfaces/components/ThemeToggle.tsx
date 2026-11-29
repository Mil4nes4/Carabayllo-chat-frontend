import { Moon, Sun } from 'lucide-react'

import { useTheme } from '@/interfaces/hooks/useTheme'

import { IconButton } from './ui/IconButton'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <IconButton
      label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
      icon={isDark ? <Sun size={20} strokeWidth={1.5} /> : <Moon size={20} strokeWidth={1.5} />}
      onClick={toggleTheme}
    />
  )
}
