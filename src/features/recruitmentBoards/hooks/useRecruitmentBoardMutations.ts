import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getApiErrorMessage, getApiMessage } from '@/api/hrmsClient'
import { toastService } from '@/shared/services/toast.service'
import {
  recruitmentBoardsApi,
  type AssignBoardAssigneePayload,
  type CreateBoardPayload,
  type UpdateBoardPayload,
} from '../api/recruitmentBoards'
import { recruitmentBoardKeys } from './useRecruitmentBoardQueries'

const invalidateBoardData = (queryClient: ReturnType<typeof useQueryClient>, boardId?: string) => {
  queryClient.invalidateQueries({ queryKey: recruitmentBoardKeys.all })
  if (boardId) {
    queryClient.invalidateQueries({ queryKey: ['users', 'recruitment-board-picker'] })
  }
}

export function useCreateRecruitmentBoard() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateBoardPayload) => recruitmentBoardsApi.create(payload),
    onSuccess: (response) => {
      invalidateBoardData(queryClient)
      toastService.success(getApiMessage(response) ?? 'Board created successfully')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to create board'))
    },
  })
}

export function useUpdateRecruitmentBoard() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateBoardPayload }) =>
      recruitmentBoardsApi.update(id, data),
    onSuccess: (response, variables) => {
      invalidateBoardData(queryClient, variables.id)
      toastService.success(getApiMessage(response) ?? 'Board updated successfully')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to update board'))
    },
  })
}

export function useDeleteRecruitmentBoard() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => recruitmentBoardsApi.delete(id),
    onSuccess: (response) => {
      invalidateBoardData(queryClient)
      toastService.success(getApiMessage(response) ?? 'Board deleted successfully')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to delete board'))
    },
  })
}

export function useAssignBoardAssignees() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      boardId,
      assignees,
    }: {
      boardId: string
      assignees: AssignBoardAssigneePayload[]
    }) => recruitmentBoardsApi.assignAssignees(boardId, assignees),
    onSuccess: (response, variables) => {
      invalidateBoardData(queryClient, variables.boardId)
      const skipped = response.data.skipped?.length ?? 0
      if (skipped > 0) {
        toastService.warning(`${skipped} assignment${skipped === 1 ? '' : 's'} skipped`)
      } else {
        toastService.success(getApiMessage(response) ?? 'Assignees assigned successfully')
      }
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to assign recruiters'))
    },
  })
}

export function useUpdateBoardAssignee() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      boardId,
      userId,
      hasSecureAccess,
    }: {
      boardId: string
      userId: string
      hasSecureAccess: boolean
    }) => recruitmentBoardsApi.updateAssignee(boardId, userId, hasSecureAccess),
    onSuccess: (response, variables) => {
      invalidateBoardData(queryClient, variables.boardId)
      toastService.success(getApiMessage(response) ?? 'Secure access updated')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to update secure access'))
    },
  })
}

export function useRemoveBoardAssignee() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ boardId, userId }: { boardId: string; userId: string }) =>
      recruitmentBoardsApi.removeAssignee(boardId, userId),
    onSuccess: (response, variables) => {
      invalidateBoardData(queryClient, variables.boardId)
      toastService.success(getApiMessage(response) ?? 'Assignee removed')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to remove assignee'))
    },
  })
}
