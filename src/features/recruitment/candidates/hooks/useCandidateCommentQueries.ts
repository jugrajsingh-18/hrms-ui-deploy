import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getApiErrorMessage, getApiMessage } from '@/api/hrmsClient'
import { toastService } from '@/shared/services/toast.service'
import {
  candidateCommentsApi,
  type CreateCandidateCommentPayload,
  type UpdateCandidateCommentPayload,
} from '../api/candidateComments'
import { candidateHistoryKeys } from './useCandidateHistoryQueries'

export const candidateCommentKeys = {
  all: ['candidate-comments'] as const,
  list: (candidateId: string) => ['candidate-comments', 'list', candidateId] as const,
}

export function useCandidateComments(candidateId: string | undefined) {
  return useQuery({
    queryKey: candidateCommentKeys.list(candidateId ?? ''),
    queryFn: () => candidateCommentsApi.findAll(candidateId!).then((response) => response.data),
    enabled: Boolean(candidateId),
  })
}

export function useCreateCandidateComment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      candidateId,
      data,
    }: {
      candidateId: string
      data: CreateCandidateCommentPayload
    }) => candidateCommentsApi.create(candidateId, data),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: candidateCommentKeys.list(variables.candidateId) })
      queryClient.invalidateQueries({ queryKey: candidateHistoryKeys.list(variables.candidateId) })
      toastService.success(getApiMessage(response) ?? 'Comment posted')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to post comment'))
    },
  })
}

export function useUpdateCandidateComment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      candidateId,
      commentId,
      data,
    }: {
      candidateId: string
      commentId: string
      data: UpdateCandidateCommentPayload
    }) => candidateCommentsApi.update(candidateId, commentId, data),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: candidateCommentKeys.list(variables.candidateId) })
      queryClient.invalidateQueries({ queryKey: candidateHistoryKeys.list(variables.candidateId) })
      toastService.success(getApiMessage(response) ?? 'Comment updated')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to update comment'))
    },
  })
}
