import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getApiErrorMessage, getApiMessage } from '@/api/hrmsClient'
import { toastService } from '@/shared/services/toast.service'
import {
  candidatesApi,
  type CandidateResponseDto,
  type CreateCandidatePayload,
  type UpdateCandidateAssigneesPayload,
  type UpdateCandidatePayload,
} from '../api/candidates'
import { CandidateStatus, CandidateSubStatus } from '../constants/candidateStatus'
import { candidateKeys } from './useCandidateQueries'
import { candidateHistoryKeys } from './useCandidateHistoryQueries'

export function useCreateCandidate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateCandidatePayload) => candidatesApi.create(payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: candidateKeys.all })
      toastService.success(getApiMessage(response) ?? 'Candidate created')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to create candidate'))
    },
  })
}

export function useUpdateCandidate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCandidatePayload }) =>
      candidatesApi.update(id, data),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: candidateKeys.all })
      queryClient.invalidateQueries({ queryKey: candidateKeys.detail(variables.id) })
      queryClient.invalidateQueries({ queryKey: candidateHistoryKeys.list(variables.id) })
      toastService.success(getApiMessage(response) ?? 'Candidate updated')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to update candidate'))
    },
  })
}

export function useDeleteCandidate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => candidatesApi.delete(id),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: candidateKeys.all })
      toastService.success(getApiMessage(response) ?? 'Candidate deleted')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to delete candidate'))
    },
  })
}

export function useUpdateCandidateAssignees() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      candidateId,
      data,
    }: {
      candidateId: string
      data: UpdateCandidateAssigneesPayload
    }) => candidatesApi.updateAssignees(candidateId, data),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: candidateKeys.all })
      queryClient.invalidateQueries({ queryKey: candidateKeys.detail(variables.candidateId) })
      queryClient.invalidateQueries({
        queryKey: candidateHistoryKeys.list(variables.candidateId),
      })
      toastService.success(getApiMessage(response) ?? 'Candidate assignees updated')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to update candidate assignees'))
    },
  })
}

export function useMoveCandidatesToBoard() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      candidateIds,
      boardId,
      userIds,
      candidates,
    }: {
      candidateIds: string[]
      boardId: string
      userIds: string[]
      candidates?: Pick<CandidateResponseDto, 'id' | 'status' | 'subStatus'>[]
    }) => {
      await Promise.all(
        candidateIds.map((candidateId) =>
          candidatesApi.updateAssignees(candidateId, {
            boardId,
            userIds,
          }),
        ),
      )

      const candidatesToAdvance = (candidates ?? []).filter(
        (candidate) =>
          candidate.status !== CandidateStatus.IN_PROGRESS ||
          candidate.subStatus !== CandidateSubStatus.HR_REVIEW,
      )

      if (candidatesToAdvance.length > 0) {
        await Promise.all(
          candidatesToAdvance.map((candidate) =>
            candidatesApi.update(candidate.id, {
              status: CandidateStatus.IN_PROGRESS,
              subStatus: CandidateSubStatus.HR_REVIEW,
            }),
          ),
        )
      }

      return {
        candidateIds,
        boardId,
        userIds,
      }
    },
    onSuccess: async (_response, variables) => {
      await queryClient.invalidateQueries({ queryKey: candidateKeys.all })
      await Promise.all(
        variables.candidateIds.map((candidateId) =>
          Promise.all([
            queryClient.invalidateQueries({ queryKey: candidateKeys.detail(candidateId) }),
            queryClient.invalidateQueries({ queryKey: candidateHistoryKeys.list(candidateId) }),
          ]),
        ),
      )
      toastService.success(
        variables.candidateIds.length === 1
          ? 'Candidate moved to board successfully'
          : `${variables.candidateIds.length} candidates moved to board successfully`,
      )
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to move candidates to board'))
    },
  })
}

export function useGrantCandidateSecureAccess() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ candidateId, userIds }: { candidateId: string; userIds: string[] }) =>
      candidatesApi.grantSecureAccess(candidateId, userIds),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: candidateKeys.all })
      queryClient.invalidateQueries({ queryKey: candidateKeys.detail(variables.candidateId) })
      queryClient.invalidateQueries({
        queryKey: candidateHistoryKeys.list(variables.candidateId),
      })
      toastService.success(getApiMessage(response) ?? 'Candidate secure access granted')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to grant candidate secure access'))
    },
  })
}

export function useReplaceCandidateSecureAccess() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ candidateId, userIds }: { candidateId: string; userIds: string[] }) =>
      candidatesApi.replaceSecureAccess(candidateId, userIds),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: candidateKeys.all })
      queryClient.invalidateQueries({ queryKey: candidateKeys.detail(variables.candidateId) })
      queryClient.invalidateQueries({
        queryKey: candidateHistoryKeys.list(variables.candidateId),
      })
      toastService.success(getApiMessage(response) ?? 'Candidate secure access updated')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to update candidate secure access'))
    },
  })
}
