import type { KeyValueStorage } from './local-conversation-store'

/** Respaldo cuando el navegador bloquea localStorage: el historial dura solo mientras la pestaña esté abierta. */
export class MemoryStorage implements KeyValueStorage {
  private readonly values = new Map<string, string>()

  getItem(key: string): string | null {
    return this.values.get(key) ?? null
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value)
  }

  removeItem(key: string): void {
    this.values.delete(key)
  }
}

/** Devuelve localStorage si funciona (modo privado o políticas pueden bloquearlo) y, si no, una copia en memoria. */
export function resolveStorage(): KeyValueStorage {
  try {
    const probe = '__carabayllo_probe__'
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    return window.localStorage
  } catch {
    return new MemoryStorage()
  }
}
