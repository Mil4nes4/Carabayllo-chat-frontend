import type { ValidityStatus } from '@/domain'

export const validityPresentation: Record<ValidityStatus, 'badge' | 'detail' | 'warning'> = {
  vigente: 'badge',
  no_verificado: 'detail',
  desplazada: 'warning',
  derogada: 'warning',
}
