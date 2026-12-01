import { z } from 'zod'

const optionalText = z.string().nullish()

export const provenanceSchema = z.object({
  source_url: optionalText,
  issuing_entity: optionalText,
  norm_type: optionalText,
  norm_number: optionalText,
  published_at: optionalText,
  retrieved_at: optionalText,
  validity_status: optionalText,
  treatment: optionalText,
})

export const documentPageSchema = z.object({
  items: z.array(z.object({ title: z.string(), provenance: provenanceSchema.nullable() })),
  next_offset: z.number().int().nonnegative().nullable(),
})

export const sourceSchema = z.object({
  document: z.string(),
  page: z.number().int(),
  provenance: provenanceSchema.nullish(),
})

export const queryResponseSchema = z.object({
  answer: z.string(),
  sources: z.array(sourceSchema),
  conversation_id: z.string(),
  message_id: z.string(),
  conversation_token: z.string(),
})

export const deltaEventSchema = z.object({ text: z.string() })

export const errorEventSchema = z.object({ code: z.string(), detail: z.string().optional() })

export const messageSchema = z.object({
  id: z.string(),
  role: z.enum(['user', 'assistant']),
  content: z.string(),
  sources: z.array(sourceSchema).optional().default([]),
  created_at: z.iso.datetime({ offset: true, local: true }),
})

export const historySchema = z.array(messageSchema)
