import {
  ChatError,
  isRatingReason,
  MAX_FEEDBACK_COMMENT,
  QualityError,
  type ChatGateway,
  type ConversationAccess,
  type QualityReport,
  type QualitySummary,
  type RatingFeedback,
} from '@/domain'

/** Caso de uso: explicar qué faltó en una respuesta mal calificada. */
export class SendRatingFeedback {
  private readonly gateway: ChatGateway

  constructor(gateway: ChatGateway) {
    this.gateway = gateway
  }

  async execute(
    conversation: ConversationAccess,
    messageId: string,
    { reason, comment }: RatingFeedback,
  ): Promise<void> {
    if (!isRatingReason(reason)) {
      throw new ChatError('invalid_rating', 'Elige uno de los motivos de la lista.')
    }
    const text = comment?.trim() ?? ''
    if (text.length > MAX_FEEDBACK_COMMENT) {
      throw new ChatError(
        'invalid_rating',
        `El comentario puede tener hasta ${String(MAX_FEEDBACK_COMMENT)} caracteres.`,
      )
    }
    await this.gateway.sendRatingFeedback(conversation, messageId, {
      reason,
      ...(text && { comment: text }),
    })
  }
}

export const QUALITY_PERIODS = [7, 30] as const

/** Caso de uso: consultar el resumen de calidad (solo para quien tiene la clave). */
export class GetQualitySummary {
  private readonly report: QualityReport

  constructor(report: QualityReport) {
    this.report = report
  }

  execute(accessKey: string, days: number, signal?: AbortSignal): Promise<QualitySummary> {
    const key = accessKey.trim()
    if (!key) {
      return Promise.reject(new QualityError('unauthorized', 'Escribe la clave de acceso.'))
    }
    if (!Number.isInteger(days) || days < 1 || days > 90) {
      return Promise.reject(new RangeError('El periodo debe estar entre 1 y 90 días.'))
    }
    return this.report.summary(days, key, signal)
  }
}
