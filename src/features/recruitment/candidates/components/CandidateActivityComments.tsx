import { useMemo, useState } from 'react'
import { MessageSquareText, Pencil } from 'lucide-react'

import { useAuth } from '@/features/auth'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { cn } from '@/shared/utils'
import {
  formatDateTime,
  getAuditActorName,
  getCandidateInitials,
  getUserDisplayName,
} from '../utils/candidateUi'
import {
  getCandidateHistoryDescription,
  getCandidateHistoryTitle,
  type AuditLogResponseDto,
} from '../utils/candidateHistory'
import {
  useCandidateComments,
  useCreateCandidateComment,
  useUpdateCandidateComment,
} from '../hooks/useCandidateCommentQueries'
import { useCandidateHistory } from '../hooks/useCandidateHistoryQueries'
import type { CandidateUserDto } from '../hooks/useCandidateQueries'
import { CandidateCommentEditor } from './CandidateCommentEditor'

type ActivityTab = 'comments' | 'history'

type CandidateActivityCommentsProps = {
  candidateId: string
  users: CandidateUserDto[]
}

const commentContentClassName = cn(
  'mt-2 text-sm leading-6 text-foreground',
  '[--candidate-comment-link:oklch(0.55_0.22_260)] dark:[--candidate-comment-link:oklch(0.72_0.16_255)]',
  '[&_.mention]:rounded-md [&_.mention]:bg-transparent [&_.mention]:p-0 [&_.mention]:font-semibold [&_.mention]:text-[var(--candidate-comment-link)]',
  '[&_h1]:text-2xl [&_h1]:font-normal',
  '[&_h2]:text-xl [&_h2]:font-normal',
  '[&_h3]:text-lg [&_h3]:font-normal',
  '[&_h4]:text-base [&_h4]:font-normal',
  '[&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-7',
  '[&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-7',
  '[&_ul_ul]:list-[circle] [&_ol_ul]:list-[circle]',
  '[&_ul_ol]:list-[lower-alpha] [&_ol_ol]:list-[lower-alpha]',
  '[&_li]:my-1 [&_li]:list-item [&_li]:pl-1 [&_li>p]:m-0',
  '[&_a]:text-[var(--candidate-comment-link)] [&_a]:underline',
)

function UserAvatar({ name, userId }: { name: string; userId?: string }) {
  return (
    <span
      className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-sm font-bold text-foreground"
      title={userId}
    >
      {getCandidateInitials(name)}
    </span>
  )
}

function getMentionLabelsFromComment(commentHtml: string) {
  if (typeof window === 'undefined') return []

  const parsedComment = new window.DOMParser().parseFromString(commentHtml, 'text/html')
  const mentions = Array.from(parsedComment.querySelectorAll('[data-type="mention"], .mention'))
    .map((mention) => mention.getAttribute('data-label') || mention.textContent?.trim() || '')
    .map((mention) => mention.replace(/^@/, '').trim())
    .filter(Boolean)

  return [...new Set(mentions)].map((mention) => `@${mention}`)
}

function toSentenceCase(value: string) {
  if (!value) return value
  return `${value.charAt(0)}${value.slice(1).toLowerCase()}`
}

export function CandidateActivityComments({ candidateId, users }: CandidateActivityCommentsProps) {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<ActivityTab>('comments')
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null)
  const { data: comments = [], isLoading: commentsLoading } = useCandidateComments(candidateId)
  const { data: candidateHistory = [], isLoading: historyLoading } = useCandidateHistory(
    candidateId,
    activeTab === 'history',
  )
  const createComment = useCreateCandidateComment()
  const updateComment = useUpdateCandidateComment()

  const mentionUsers = useMemo(
    () => users.map((user) => ({ id: user.id, name: getUserDisplayName(user) })),
    [users],
  )

  const userNameById = useMemo(
    () => new Map(users.map((user) => [user.id, getUserDisplayName(user)])),
    [users],
  )

  const historyItems = useMemo<AuditLogResponseDto[]>(
    () =>
      candidateHistory.map((entry) => ({
        id: entry.id,
        actorUserId: entry.createdBy,
        actorUserName: entry.createdByName,
        module: 'job_portal',
        entityType: 'candidate_history',
        entityId: entry.candidateId,
        action: entry.action,
        oldValue: entry.oldValue,
        newValue: entry.newValue,
        createdAt: entry.createdAt,
      })),
    [candidateHistory],
  )

  const handlePostComment = async (comment: string) => {
    await createComment.mutateAsync({
      candidateId,
      data: { comment },
    })
  }

  const handleUpdateComment = async (commentId: string, comment: string) => {
    await updateComment.mutateAsync({
      candidateId,
      commentId,
      data: { comment },
    })
    setEditingCommentId(null)
  }

  return (
    <Card className="overflow-hidden border-border bg-card">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-xl text-foreground">
          <span className="text-orange-500">
            <MessageSquareText className="size-5" />
          </span>
          Activity &amp; Comments
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid w-full grid-cols-2 rounded-lg border border-border bg-muted/25 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('comments')}
            className={cn(
              'min-h-10 rounded-md px-4 py-2 text-center text-sm font-semibold transition-colors',
              activeTab === 'comments'
                ? 'bg-background text-foreground shadow-sm dark:bg-muted/30'
                : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground',
            )}
          >
            Comments
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={cn(
              'min-h-10 rounded-md px-4 py-2 text-center text-sm font-semibold transition-colors',
              activeTab === 'history'
                ? 'bg-background text-foreground shadow-sm dark:bg-muted/30'
                : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground',
            )}
          >
            History
          </button>
        </div>

        {activeTab === 'comments' ? (
          <div className="space-y-4">
            <CandidateCommentEditor
              users={mentionUsers}
              onSubmit={handlePostComment}
              submitting={createComment.isPending}
            />

            {commentsLoading ? (
              <div className="flex justify-center py-8">
                <div className="size-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
              </div>
            ) : comments.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">No comments yet.</p>
            ) : (
              <div className="border-t border-border">
                {comments.map((comment) => {
                  const authorName = getAuditActorName(comment.createdByName, comment.createdBy)
                  const commentMentions = getMentionLabelsFromComment(comment.comment)
                  const canEditComment = Boolean(user?.id && comment.createdBy === user.id)
                  const isEditing = canEditComment && editingCommentId === comment.id

                  return (
                    <div key={comment.id} className="flex gap-3 border-b border-border py-4 last:border-b-0">
                      <UserAvatar name={authorName} userId={comment.createdBy} />
                      <div className="min-w-0 flex-1 pr-2">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <p className="text-sm font-semibold text-foreground">{authorName}</p>
                          {commentMentions.length > 0 ? (
                            <p className="text-xs font-medium text-muted-foreground">{commentMentions.join(' ')}</p>
                          ) : null}
                          <p className="basis-full text-xs text-muted-foreground">{formatDateTime(comment.createdAt)}</p>
                        </div>
                        {isEditing ? (
                          <div className="mt-3">
                            <CandidateCommentEditor
                              users={mentionUsers}
                              initialContent={comment.comment}
                              submitLabel="Update Comment"
                              submittingLabel="Updating..."
                              resetLabel="Cancel"
                              submitting={updateComment.isPending}
                              onReset={() => setEditingCommentId(null)}
                              onSubmit={(nextComment) => handleUpdateComment(comment.id, nextComment)}
                            />
                          </div>
                        ) : (
                          <div
                            className={commentContentClassName}
                            dangerouslySetInnerHTML={{ __html: comment.comment }}
                          />
                        )}
                      </div>
                      {canEditComment && !isEditing ? (
                        <button
                          type="button"
                          title="Edit comment"
                          className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          onClick={() => setEditingCommentId(comment.id)}
                        >
                          <Pencil className="size-4" />
                        </button>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {historyLoading ? (
              <div className="flex justify-center py-8">
                <div className="size-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
              </div>
            ) : historyItems.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">No activity history yet.</p>
            ) : (
              <div className="border-t border-border">
                {historyItems.map((entry) => {
                  const actorName = getAuditActorName(
                    entry.actorUserName ?? (entry.actorUserId ? userNameById.get(entry.actorUserId) : undefined),
                    entry.actorUserId,
                  )
                  const title = getCandidateHistoryTitle(entry)

                  return (
                    <div key={entry.id} className="flex gap-3 border-b border-border py-4 last:border-b-0">
                      <UserAvatar name={actorName} userId={entry.actorUserId} />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 [&>span:first-of-type]:hidden">
                          <p className="text-sm font-semibold leading-5 text-foreground">{actorName}</p>
                            <span className="font-medium text-muted-foreground"> Â· {title}</span>
                          <span className="inline-flex max-w-full items-center rounded-md bg-blue-100 px-2.5 py-0.5 text-xs font-medium leading-5 text-blue-700 dark:bg-blue-500/20 dark:text-blue-200">
                            {toSentenceCase(title)}
                          </span>
                          <p className="basis-full text-sm font-medium leading-5 text-muted-foreground">{formatDateTime(entry.createdAt)}</p>
                        </div>
                        <p className="text-sm leading-6 text-foreground/80">
                          {getCandidateHistoryDescription(entry)}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
