import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../services/api'
import { getAuthUser } from '../utils/auth'
import AppShell from '../components/AppShell'
import AlertModal from '../components/AlertModal'

type Category = { id: string; name: string }
type IdeaCategory = { id?: string; name?: string }
type IdeaAuthor = { id?: string; displayName?: string; role?: string } | null
type IdeaAttachment = {
  id: string
  originalName: string
  mimeType?: string
  sizeBytes?: number
  downloadUrl?: string | null
}
type IdeaDetail = {
  id: string
  title: string
  description: string
  isAnonymous: boolean
  createdAt?: string
  categories?: IdeaCategory[]
  category?: IdeaCategory | null
  author?: IdeaAuthor
  attachments?: IdeaAttachment[]
  upVotesCount?: number
  downVotesCount?: number
  popularityScore?: number
  score?: number
  myVote?: 'UP' | 'DOWN' | null
  viewCount?: number
  uniqueViewCount?: number
  academicYearId?: string
  academicYear?: { id?: string; name?: string; isActive?: boolean } | null
  ideaClosureDate?: string | null
  commentClosureDate?: string | null
}
type CommentItem = {
  id: string
  content: string
  parentCommentId?: string | null
  isAnonymous: boolean
  createdAt?: string
  author?: { id?: string; displayName?: string; role?: string } | null
}
type ListResponse<T> = { data: T[]; meta?: { page?: number; totalPages?: number } }
type DataResponse<T> = { data: T }
const COMMENT_LIMIT = 10

const IdeaDetails = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const authUser = getAuthUser()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [idea, setIdea] = useState<IdeaDetail | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [comments, setComments] = useState<CommentItem[]>([])
  const [commentPage, setCommentPage] = useState(1)
  const [commentTotalPages, setCommentTotalPages] = useState(1)
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editCategoryId, setEditCategoryId] = useState('')
  const [editAnonymous, setEditAnonymous] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [commentAnonymous, setCommentAnonymous] = useState(false)
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null)
  const [editingCommentContent, setEditingCommentContent] = useState('')
  const [commentClosed, setCommentClosed] = useState(false)
  const [ideaEditClosed, setIdeaEditClosed] = useState(false)
  const [reportReason, setReportReason] = useState('')
  const [reportingIdea, setReportingIdea] = useState(false)
  const [reportingCommentId, setReportingCommentId] = useState<string | null>(null)
  const [warningModal, setWarningModal] = useState<{ title: string; message: string } | null>(null)

  const openWarningModal = (title: string, message: string) => {
    setWarningModal({ title, message })
  }

  const canDelete = authUser?.role === 'ADMIN' || authUser?.role === 'QA_MANAGER'
  const isAcademicYearInactive = idea?.academicYear?.isActive === false
  const canEdit = useMemo(() => {
    if (!idea || !authUser) return false
    if (authUser.role === 'ADMIN' || authUser.role === 'QA_MANAGER') return true
    return Boolean(idea.author?.id && idea.author.id === authUser.id)
  }, [idea, authUser])

  const loadComments = useCallback(async (page = 1) => {
    if (!id) return
    const commentsResp = await api.get<ListResponse<CommentItem>>(`/api/ideas/${id}/comments?page=${page}&limit=${COMMENT_LIMIT}`)
    setComments(Array.isArray(commentsResp?.data) ? commentsResp.data : [])
    setCommentPage(Math.max(1, Number(commentsResp?.meta?.page ?? page)))
    setCommentTotalPages(Math.max(1, Number(commentsResp?.meta?.totalPages ?? 1)))
  }, [id])

  const loadDetail = useCallback(async () => {
    if (!id) return
    const [ideaResp, categoriesResp] = await Promise.all([
      api.get<DataResponse<IdeaDetail>>(`/api/ideas/${id}`),
      api.get<ListResponse<Category>>('/api/taxonomy/categories?limit=100&sort=name'),
    ])
    const detail = ideaResp?.data
    setIdea(detail)
    setCategories(Array.isArray(categoriesResp?.data) ? categoriesResp.data : [])
    setEditTitle(detail?.title || '')
    setEditDescription(detail?.description || '')
    const currentCategoryId = detail?.category?.id || (Array.isArray(detail?.categories) ? detail.categories[0]?.id || '' : '')
    setEditCategoryId(currentCategoryId)
    setEditAnonymous(Boolean(detail?.isAnonymous))
    const commentClosure = detail?.commentClosureDate ? new Date(detail.commentClosureDate) : null
    const ideaClosure = detail?.ideaClosureDate ? new Date(detail.ideaClosureDate) : null
    const inactive = detail?.academicYear?.isActive === false
    setCommentClosed(
      inactive || Boolean(commentClosure && !Number.isNaN(commentClosure.getTime()) && Date.now() > commentClosure.getTime()),
    )
    setIdeaEditClosed(inactive || Boolean(ideaClosure && !Number.isNaN(ideaClosure.getTime()) && Date.now() > ideaClosure.getTime()))
    await loadComments(commentPage)
  }, [id, commentPage, loadComments])

  useEffect(() => {
    void (async () => {
      if (!id) return
      setLoading(true)
      setError(null)
      try {
        await loadDetail()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load idea')
      } finally {
        setLoading(false)
      }
    })()
  }, [id, loadDetail])

  const voteIdea = (type: 'UP' | 'DOWN') => {
    if (!id) return
    if (isAcademicYearInactive) {
      openWarningModal(
        'Academic year is inactive',
        'This idea belongs to an INACTIVE academic year, so voting is not allowed.',
      )
      return
    }
    void (async () => {
      try {
        await api.post(`/api/ideas/${id}/votes`, { type })
        await loadDetail()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to vote')
      }
    })()
  }

  const submitComment = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!id) return
    if (commentClosed) {
      openWarningModal(
        isAcademicYearInactive ? 'Academic year is inactive' : 'Comment window is closed',
        isAcademicYearInactive
          ? 'This idea belongs to an INACTIVE academic year, so commenting is not allowed.'
          : 'The comment window for this idea is closed based on the Final Closure Date of its academic year.',
      )
      return
    }
    void (async () => {
      try {
        setSaving(true)
        setError(null)
        await api.post(`/api/ideas/${id}/comments`, {
          content: commentText.trim(),
          isAnonymous: commentAnonymous,
          parentCommentId: replyTo,
        })
        setCommentText('')
        setCommentAnonymous(false)
        setReplyTo(null)
        setCommentPage(1)
        await loadComments(1)
        await loadDetail()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to submit comment')
      } finally {
        setSaving(false)
      }
    })()
  }

  const startEditComment = (comment: CommentItem) => {
    setEditingCommentId(comment.id)
    setEditingCommentContent(comment.content)
  }

  const saveEditComment = (commentId: string) => {
    if (!id) return
    if (isAcademicYearInactive) {
      openWarningModal(
        'Academic year is inactive',
        'This idea belongs to an INACTIVE academic year, so editing comments is not allowed.',
      )
      return
    }
    void (async () => {
      try {
        setSaving(true)
        setError(null)
        await api.patch(`/api/ideas/${id}/comments/${commentId}`, {
          content: editingCommentContent.trim(),
        })
        setEditingCommentId(null)
        setEditingCommentContent('')
        await loadComments(commentPage)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to edit comment')
      } finally {
        setSaving(false)
      }
    })()
  }

  const removeComment = (commentId: string) => {
    if (!id) return
    if (isAcademicYearInactive) {
      openWarningModal(
        'Academic year is inactive',
        'This idea belongs to an INACTIVE academic year, so deleting comments is not allowed.',
      )
      return
    }
    if (!window.confirm('Delete this comment?')) return
    void (async () => {
      try {
        setSaving(true)
        setError(null)
        await api.delete(`/api/ideas/${id}/comments/${commentId}`)
        await loadComments(commentPage)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete comment')
      } finally {
        setSaving(false)
      }
    })()
  }

  const saveEdit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!id) return
    if (ideaEditClosed) {
      openWarningModal(
        isAcademicYearInactive ? 'Academic year is inactive' : 'Idea edit window is closed',
        isAcademicYearInactive
          ? 'This idea belongs to an INACTIVE academic year, so editing is not allowed.'
          : 'The Closure Date of this idea’s academic year has passed, so this idea can no longer be edited.',
      )
      return
    }
    void (async () => {
      try {
        setSaving(true)
        setError(null)
        await api.put(`/api/ideas/${id}`, {
          title: editTitle.trim(),
          description: editDescription.trim(),
          categoryId: editCategoryId,
          isAnonymous: editAnonymous,
        })
        setIsEditing(false)
        await loadDetail()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update idea')
      } finally {
        setSaving(false)
      }
    })()
  }

  const removeIdea = () => {
    if (!id || !canDelete) return
    if (isAcademicYearInactive) {
      openWarningModal(
        'Academic year is inactive',
        'This idea belongs to an INACTIVE academic year, so deleting is not allowed.',
      )
      return
    }
    if (!window.confirm('Delete this idea?')) return
    void (async () => {
      try {
        setSaving(true)
        setError(null)
        await api.delete(`/api/ideas/${id}`)
        navigate('/feed')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete idea')
      } finally {
        setSaving(false)
      }
    })()
  }

  const submitIdeaReport = () => {
    if (!id || !reportReason.trim()) return
    if (isAcademicYearInactive) {
      openWarningModal(
        'Academic year is inactive',
        'This idea belongs to an INACTIVE academic year, so reporting is not allowed.',
      )
      return
    }
    void (async () => {
      try {
        setReportingIdea(true)
        setError(null)
        await api.post(`/api/ideas/${id}/report`, { reason: reportReason.trim() })
        setReportReason('')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to report idea')
      } finally {
        setReportingIdea(false)
      }
    })()
  }

  const submitCommentReport = (commentId: string) => {
    if (!id) return
    if (isAcademicYearInactive) {
      openWarningModal(
        'Academic year is inactive',
        'This idea belongs to an INACTIVE academic year, so reporting comments is not allowed.',
      )
      return
    }
    const reason = window.prompt('Reason for reporting this comment?')
    if (!reason || !reason.trim()) return
    void (async () => {
      try {
        setReportingCommentId(commentId)
        setError(null)
        await api.post(`/api/ideas/${id}/comments/${commentId}/report`, { reason: reason.trim() })
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to report comment')
      } finally {
        setReportingCommentId(null)
      }
    })()
  }

  const downloadAttachment = (attachment: IdeaAttachment) => {
    const endpoint = id
      ? `/api/ideas/${id}/attachments/${attachment.id}/download`
      : (attachment.downloadUrl || '')
    if (!endpoint) return
    void (async () => {
      try {
        setError(null)
        await api.downloadFile(endpoint, attachment.originalName || 'attachment')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to download attachment')
      }
    })()
  }

  const categoryNames =
    Array.isArray(idea?.categories) && idea.categories.length > 0
      ? idea.categories.map((c) => c?.name).filter(Boolean).join(', ')
      : idea?.category?.name || 'Uncategorized'

  if (loading)
    return (
      <AppShell>
        <div className="min-h-screen p-6">Loading...</div>
      </AppShell>
    )
  if (!idea)
    return (
      <AppShell>
        <div className="min-h-screen p-6">Idea not found.</div>
      </AppShell>
    )

  return (
    <AppShell>
      <AlertModal
        isOpen={Boolean(warningModal)}
        title={warningModal?.title || ''}
        message={warningModal?.message || ''}
        onClose={() => setWarningModal(null)}
      />
      <main className="mx-auto max-w-4xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button className="rounded border px-3 py-1 text-sm" onClick={() => navigate('/feed')}>Back to feed</button>
          <div className="flex flex-wrap items-center gap-2">
            {canEdit ? (
              <button
                className="rounded border px-3 py-1 text-sm disabled:opacity-50"
                disabled={ideaEditClosed}
                onClick={() => {
                  if (ideaEditClosed) {
                    openWarningModal(
                      'Idea edit window is closed',
                      'The Closure Date of this idea’s academic year has passed, so this idea can no longer be edited.',
                    )
                    return
                  }
                  setIsEditing((v) => !v)
                }}
              >
                {isEditing ? 'Cancel edit' : 'Edit'}
              </button>
            ) : null}
            {canDelete ? (
              <button className="rounded border border-red-300 px-3 py-1 text-sm text-red-600" onClick={removeIdea} disabled={saving}>
                Delete
              </button>
            ) : null}
          </div>
        </div>

        {error ? <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}
        {isAcademicYearInactive ? (
          <div className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            This idea belongs to an INACTIVE academic year. Interactive actions are locked.
          </div>
        ) : null}
        {ideaEditClosed && !isAcademicYearInactive ? (
          <div className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
            Idea editing is closed (past the Closure Date of this academic year).
          </div>
        ) : null}

        <section className="rounded-xl border bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-[#111827] md:p-5">
          <div className="text-xs text-[#6b7280] dark:text-gray-400">{categoryNames}</div>
          <h1 className="mt-1 text-2xl font-bold">{idea.title}</h1>
          <div className="mt-2 text-sm text-[#6b7280] dark:text-gray-400">
            By {idea.author?.displayName || 'Anonymous'} {idea.createdAt ? `• ${new Date(idea.createdAt).toLocaleString()}` : ''}
          </div>
          <div className="mt-1 text-xs text-[#6b7280] dark:text-gray-400">
            {idea.viewCount ?? 0} views • {idea.uniqueViewCount ?? 0} unique views
          </div>
          <p className="mt-4 whitespace-pre-wrap text-sm leading-6">{idea.description}</p>
          <div className="mt-3 rounded-lg border border-[#fde68a] bg-[#fffbeb] p-3">
            <p className="text-xs font-semibold text-[#92400e]">Report this idea</p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                className="h-9 flex-1 rounded border px-3 text-sm"
                placeholder="Reason (spam, abuse, policy violation...)"
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
              />
              <button
                type="button"
                className="rounded bg-[#b45309] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
                disabled={reportingIdea || !reportReason.trim() || isAcademicYearInactive}
                onClick={submitIdeaReport}
              >
                {reportingIdea ? 'Reporting...' : 'Report'}
              </button>
            </div>
          </div>

          <div className="mt-5 border-t pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <button className="rounded border px-3 py-1 text-sm disabled:opacity-50" disabled={isAcademicYearInactive} onClick={() => voteIdea('UP')}>👍 {idea.upVotesCount ?? 0}</button>
              <button className="rounded border px-3 py-1 text-sm disabled:opacity-50" disabled={isAcademicYearInactive} onClick={() => voteIdea('DOWN')}>👎 {idea.downVotesCount ?? 0}</button>
              <span className="text-xs text-[#6b7280]">My vote: {idea.myVote || 'None'} • Score: {idea.score ?? idea.popularityScore ?? 0}</span>
            </div>
          </div>

          {Array.isArray(idea.attachments) && idea.attachments.length > 0 ? (
            <div className="mt-4 border-t pt-4">
              <h3 className="text-sm font-semibold">Attachments</h3>
              <ul className="mt-2 space-y-1 text-sm text-[#4b5563] dark:text-gray-300">
                {idea.attachments.map((file) => (
                  <li key={file.id} className="flex items-center justify-between gap-2">
                    <span>- {file.originalName} {file.mimeType ? `(${file.mimeType})` : ''}</span>
                    <button
                      type="button"
                      className="rounded border px-2 py-0.5 text-xs text-primary hover:bg-[#eff6ff]"
                      onClick={() => downloadAttachment(file)}
                    >
                      Download
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        <section className="rounded-xl border bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-[#111827] md:p-5">
          <h2 className="text-lg font-bold">Comments ({comments.length})</h2>
          {commentClosed ? (
            <div className="mt-3 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
              {isAcademicYearInactive
                ? 'Comment disabled because this idea belongs to an INACTIVE academic year.'
                : 'Comment window is closed (past final closure date).'}
            </div>
          ) : null}
          <form className="mt-3 space-y-2" onSubmit={submitComment}>
            {replyTo ? (
              <div className="rounded border border-[#dbeafe] bg-[#eff6ff] px-3 py-2 text-xs text-[#1d4ed8]">
                Replying to comment #{replyTo.slice(-6)}
                <button type="button" className="ml-2 underline" onClick={() => setReplyTo(null)}>cancel</button>
              </div>
            ) : null}
            <textarea className="w-full rounded border px-3 py-2 text-sm disabled:bg-gray-100" rows={3} value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="Add a comment..." required disabled={commentClosed} />
            <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={commentAnonymous} onChange={(e) => setCommentAnonymous(e.target.checked)} disabled={commentClosed} />
                Post anonymously
              </label>
              <button type="submit" className="rounded bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-60" disabled={saving || commentClosed}>
                {saving ? 'Posting...' : 'Post comment'}
              </button>
            </div>
          </form>

          <div className="mt-4 space-y-2">
            {comments.length === 0 ? (
              <div className="text-sm text-[#6b7280]">No comments yet.</div>
            ) : comments.map((comment) => {
              const isOwner = Boolean(authUser?.id && comment.author?.id && authUser.id === comment.author.id)
              const canManageComment = isOwner || authUser?.role === 'ADMIN' || authUser?.role === 'QA_MANAGER'
              return (
              <div key={comment.id} className={`rounded border bg-[#fafafa] px-3 py-2 dark:border-gray-700 dark:bg-[#0f172a] ${comment.parentCommentId ? 'ml-4 border-l-4 border-l-[#e5e7eb]' : ''}`}>
                <div className="text-xs text-[#6b7280]">
                  {comment.author?.displayName || 'Anonymous'} {comment.createdAt ? `• ${new Date(comment.createdAt).toLocaleString()}` : ''}
                </div>
                {editingCommentId === comment.id ? (
                  <div className="mt-2">
                    <textarea className="w-full rounded border px-2 py-1 text-sm" rows={2} value={editingCommentContent} onChange={(e) => setEditingCommentContent(e.target.value)} />
                    <div className="mt-1 flex justify-end gap-2">
                      <button className="rounded border px-2 py-1 text-xs" onClick={() => setEditingCommentId(null)}>Cancel</button>
                      <button className="rounded bg-primary px-2 py-1 text-xs text-white" onClick={() => saveEditComment(comment.id)}>Save</button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-1 text-sm">{comment.content}</div>
                )}
                <div className="mt-2 flex gap-3 text-xs">
                  <button className="text-primary disabled:opacity-50" onClick={() => setReplyTo(comment.id)} disabled={commentClosed}>Reply</button>
                  <button className="text-[#b45309] disabled:opacity-50" disabled={reportingCommentId === comment.id || isAcademicYearInactive} onClick={() => submitCommentReport(comment.id)}>
                    {reportingCommentId === comment.id ? 'Reporting...' : 'Report'}
                  </button>
                  {canManageComment ? <button className="text-[#6b7280] disabled:opacity-50" disabled={isAcademicYearInactive} onClick={() => startEditComment(comment)}>Edit</button> : null}
                  {canManageComment ? <button className="text-red-600 disabled:opacity-50" disabled={isAcademicYearInactive} onClick={() => removeComment(comment.id)}>Delete</button> : null}
                </div>
              </div>
            )})}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
            <button
              className="rounded border px-3 py-1 text-sm disabled:opacity-50"
              disabled={commentPage <= 1}
              onClick={() => void loadComments(commentPage - 1)}
            >
              Previous
            </button>
            <span className="text-xs text-[#6b7280]">Page {commentPage} / {commentTotalPages}</span>
            <button
              className="rounded border px-3 py-1 text-sm disabled:opacity-50"
              disabled={commentPage >= commentTotalPages}
              onClick={() => void loadComments(commentPage + 1)}
            >
              Next
            </button>
          </div>
        </section>
      </main>
      {isEditing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-2xl rounded-xl bg-white p-4 shadow-xl dark:bg-[#111827] md:p-5">
            <h3 className="text-lg font-bold">Edit idea</h3>
            <form className="mt-3 space-y-3" onSubmit={saveEdit}>
              <input className="h-10 w-full rounded border px-3 text-sm" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required />
              <textarea className="w-full rounded border px-3 py-2 text-sm" rows={5} value={editDescription} onChange={(e) => setEditDescription(e.target.value)} required />
              <select
                className="h-10 w-full rounded border px-3 py-2 text-sm"
                value={editCategoryId}
                onChange={(e) => setEditCategoryId(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select a category
                </option>
                {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={editAnonymous} onChange={(e) => setEditAnonymous(e.target.checked)} />
                Post anonymously
              </label>
              <div className="flex justify-end gap-2">
                <button type="button" className="rounded border px-4 py-2 text-sm" onClick={() => setIsEditing(false)}>Cancel</button>
                <button type="submit" className="rounded bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-60" disabled={saving || ideaEditClosed}>
                  {saving ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AppShell>
  )
}

export default IdeaDetails
