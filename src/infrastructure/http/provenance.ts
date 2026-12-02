import { VALIDITY_STATUSES, type Provenance, type ValidityStatus } from '@/domain'
import type { z } from 'zod'

import type { provenanceSchema } from './schemas'

export function toProvenance(provenance: z.output<typeof provenanceSchema>): Provenance {
  return {
    sourceUrl: httpUrl(provenance.source_url),
    issuingEntity: provenance.issuing_entity ?? null,
    normType: provenance.norm_type ?? null,
    normNumber: provenance.norm_number ?? null,
    publishedAt: provenance.published_at ?? null,
    retrievedAt: provenance.retrieved_at ?? null,
    validityStatus: validityStatus(provenance.validity_status),
    treatment: provenance.treatment ?? null,
  }
}

/** Solo se enlazan URL http(s): el valor viene del servidor y se usa como destino de un enlace. */
function httpUrl(value: string | null | undefined): string | null {
  if (!value) return null
  try {
    const { protocol } = new URL(value)
    return protocol === 'https:' || protocol === 'http:' ? value : null
  } catch {
    return null
  }
}

function validityStatus(value: string | null | undefined): ValidityStatus | null {
  return VALIDITY_STATUSES.find((status) => status === value) ?? null
}
