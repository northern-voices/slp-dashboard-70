import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { BulkConsentFormData, ConsentFormData, consentFormsApi } from '@/api/consentForms'

// The green/red consent indicators on Caseload, Speech Screenings and monthly meetings read
// from this query, not from 'consent-forms', so any upload or delete has to refresh it too
const CONSENT_PRESENCE_KEY = ['consent-form-presence']

export const useConsentForms = (studentId: string) => {
  return useQuery({
    queryKey: ['consent-forms', studentId],
    queryFn: () => consentFormsApi.getConsentForms(studentId),
    enabled: !!studentId,
    staleTime: 5 * 60 * 1000,
  })
}

export const useUploadConsentForm = (studentId: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (formData: ConsentFormData) =>
      consentFormsApi.uploadConsentForm(studentId, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['consent-forms', studentId],
      })
      queryClient.invalidateQueries({ queryKey: CONSENT_PRESENCE_KEY })
    },
  })
}

export const useBulkUploadConsentForms = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (formData: BulkConsentFormData) => consentFormsApi.uploadConsentFormsBulk(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consent-forms'] })
      queryClient.invalidateQueries({ queryKey: CONSENT_PRESENCE_KEY })
    },
  })
}

export const useDeleteConsentForm = (studentId: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, filePath }: { id: string; filePath: string | null }) =>
      consentFormsApi.deleteConsentForm(id, filePath),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consent-forms', studentId] })
      queryClient.invalidateQueries({ queryKey: CONSENT_PRESENCE_KEY })
    },
  })
}

export const useConsentFormPresence = (studentIds: string[]) => {
  return useQuery({
    queryKey: [...CONSENT_PRESENCE_KEY, studentIds],
    queryFn: () => consentFormsApi.getConsentFormPresenceByStudentIds(studentIds),
    enabled: studentIds.length > 0,
    staleTime: 5 * 60 * 1000,
  })
}

export const useConsentFormsBySchool = (schoolId?: string) => {
  return useQuery({
    queryKey: ['consent-forms', 'by-school', schoolId],
    queryFn: () => consentFormsApi.getConsentFormsBySchool(schoolId!),
    enabled: !!schoolId,
    staleTime: 5 * 60 * 1000,
  })
}

export const useUpdateConsentFormFileName = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, fileName }: { id: string; fileName: string }) =>
      consentFormsApi.updateConsentFormFileName(id, fileName),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consent-forms'] })
    },
  })
}
