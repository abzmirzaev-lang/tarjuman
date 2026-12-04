// Shared bits for the Al Qasimia (UAE) admin board. Al Qasimia applications live
// in public.applications with country = 'AE'; admin-only data (portal access,
// uploaded/translated documents) is kept inside the application's extra_data JSON,
// so no schema change is needed.

export const AQ_COUNTRY = 'AE'

export type AqStatus = 'REGISTERED' | 'PAID' | 'IN_PROGRESS' | 'UNDER_REVIEW' | 'SUBMITTED' | 'COMPLETED' | 'REJECTED'

// Allowed board moves: from → to
export const AQ_TRANSITIONS: Record<string, AqStatus[]> = {
  PAID:         ['REGISTERED'],
  UNDER_REVIEW: ['PAID', 'IN_PROGRESS'],
  SUBMITTED:    ['UNDER_REVIEW'],
}

export const AQ_DOC_KEYS = {
  original:   'admin_documents',
  translated: 'admin_translated_documents',
} as const

export type AqDocCategory = keyof typeof AQ_DOC_KEYS
