import { z } from 'zod'

export const sourceSchema = z.object({
  document: z.string(),
  page: z.number().int(),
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
