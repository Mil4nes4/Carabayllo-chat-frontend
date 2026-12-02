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

const stars = z.number().int().min(1).max(5)

export const qualitySummarySchema = z.object({
  days: z.number().int().positive(),
  questions: z.number().int().nonnegative(),
  rated: z.number().int().nonnegative(),
  average_stars: z.number().min(1).max(5).nullable(),
  low_rated: z.number().int().nonnegative(),
  no_information: z.number().int().nonnegative(),
  out_of_scope: z.number().int().nonnegative(),
  distribution: z.array(z.object({ stars, count: z.number().int().nonnegative() })),
  worst: z.array(
    z.object({
      question: z.string(),
      stars,
      reason: z.string().nullable(),
      comment: z.string().nullable(),
      rated_at: z.string(),
    }),
  ),
  unanswered: z.array(
    z.object({
      question: z.string(),
      count: z.number().int().positive(),
      last_asked_at: z.string(),
    }),
  ),
})
