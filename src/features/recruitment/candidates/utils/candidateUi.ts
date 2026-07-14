import type { AxiosResponseHeaders, RawAxiosResponseHeaders } from 'axios'
import type {
  CandidateDetailResponseDto,
  CandidateNamedReferenceDto,
  CandidateResponseDto,
} from '../api/candidates'
import { CANDIDATE_SUB_STATUS_BY_STATUS, CandidateStatus } from '../constants/candidateStatus'

export type CandidateUserOption = {
  id: string
  name: string
}

export function getStatusBadgeClassName(status?: CandidateStatus): string {
  switch (status) {
    case CandidateStatus.TODO:
      return 'bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-200'
    case CandidateStatus.IN_PROGRESS:
      return 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300'
    case CandidateStatus.CLOSE:
      return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
    default:
      return 'bg-muted text-muted-foreground'
  }
}

export function getReferenceName(reference?: CandidateNamedReferenceDto): string {
  return reference?.name || reference?.id || '-'
}

export function getUserDisplayName(user: { fullName: string; id: string }): string {
  return user.fullName || user.id
}

export function getCandidateAppliedForLabel(
  candidate: Pick<CandidateResponseDto, 'candidateAppliedForName' | 'candidateAppliedFor'>,
): string {
  return candidate.candidateAppliedForName || candidate.candidateAppliedFor || '-'
}

export function normalizeCandidateAdditionalInfo(value?: string): string {
  return value?.trim() || ''
}

export function formatExperience(value?: string | number): string {
  if (value === undefined || value === null) return '-'
  if (typeof value === 'number') return `${value} yrs`
  return value.trim() || '-'
}

export function formatNoticePeriod(value?: string | number): string {
  if (value === undefined || value === null) return '-'
  if (typeof value === 'number') {
    if (value === 0) return 'Immediate'
    return `${value} days`
  }
  const normalizedValue = value.trim()
  if (!normalizedValue) return '-'
  if (normalizedValue === '0') return 'Immediate'
  return normalizedValue
}

export function formatCtc(value?: string | number): string {
  if (value === undefined || value === null) return '-'
  if (typeof value === 'number') return `INR ${value} LPA`
  return value.trim() || '-'
}

export function formatDate(value?: string): string {
  if (!value) return '-'

  const parsedDate = new Date(value)
  if (Number.isNaN(parsedDate.getTime())) return value

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsedDate)
}

export function formatDateTime(value?: string): string {
  if (!value) return '-'

  const parsedDate = new Date(value)
  if (Number.isNaN(parsedDate.getTime())) return value

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(parsedDate)
}

export function getCandidateInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

export function getAuditActorName(name?: string, id?: string): string {
  return name || id || 'Unknown'
}

export function getAllowedSubStatuses(status?: CandidateStatus) {
  return status ? CANDIDATE_SUB_STATUS_BY_STATUS[status] ?? [] : []
}

export function getResumeFileName(candidate: Pick<CandidateDetailResponseDto, 'filePath' | 'name'>) {
  if (!candidate.filePath) return 'Resume unavailable'
  const fileName = candidate.filePath.split(/[\\/]/).pop()
  return fileName || `${candidate.name}-resume.pdf`
}

export function downloadBlob(blob: Blob, fileName: string) {
  const downloadUrl = window.URL.createObjectURL(blob)
  const anchorElement = document.createElement('a')
  anchorElement.href = downloadUrl
  anchorElement.download = fileName
  document.body.appendChild(anchorElement)
  anchorElement.click()
  anchorElement.remove()
  window.URL.revokeObjectURL(downloadUrl)
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function getMimeTypeFromFileName(fileName: string): string | null {
  const normalized = fileName.toLowerCase()

  if (normalized.endsWith('.pdf')) return 'application/pdf'
  if (normalized.endsWith('.doc')) return 'application/msword'
  if (normalized.endsWith('.docx')) {
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  }

  return null
}

export async function normalizeResumeBlob(
  blob: Blob,
  fileName: string,
  contentTypeHeader?: string,
) {
  const inferredType = getMimeTypeFromFileName(fileName)
  const normalizedType =
    inferredType ||
    (contentTypeHeader && contentTypeHeader !== 'application/pdf' ? contentTypeHeader : null) ||
    blob.type ||
    'application/octet-stream'

  if (blob.type === normalizedType) {
    return blob
  }

  const buffer = await blob.arrayBuffer()
  return new Blob([buffer], { type: normalizedType })
}

export function openBlobInNewTab(blob: Blob, fileName: string) {
  const objectUrl = window.URL.createObjectURL(blob)
  const fileType = blob.type || getMimeTypeFromFileName(fileName) || 'application/octet-stream'
  const canPreviewInBrowser = fileType === 'application/pdf' || fileType.startsWith('image/')
  const newTab = window.open('', '_blank')

  if (!newTab) {
    window.URL.revokeObjectURL(objectUrl)
    return false
  }

  if (canPreviewInBrowser) {
    if (fileType === 'application/pdf') {
      const reader = new FileReader()
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : objectUrl
        newTab.document.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(fileName)}</title>
    <style>
      html, body {
        height: 100%; margin: 0; background: #111827;
      }
      iframe {
        width: 100%; height: 100%; border: 0;
      }
    </style>
  </head>
  <body>
    <iframe src="${result}" title="${escapeHtml(fileName)}" allow="fullscreen"></iframe>
  </body>
</html>`)
        newTab.document.close()
      }
      reader.onerror = () => {
        newTab.location.href = objectUrl
      }
      reader.readAsDataURL(blob)
    } else {
      newTab.document.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(fileName)}</title>
    <style>
      html, body {
        height: 100%; margin: 0; background: #111827;
      }
    </style>
  </head>
  <body>
    <div style="min-height:100%;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;background:#111827;">
      <img src="${objectUrl}" alt="${escapeHtml(fileName)}" style="max-width:100%;max-height:100%;object-fit:contain;border-radius:12px;" />
    </div>
  </body>
</html>`)
      newTab.document.close()
    }
  } else {
    newTab.document.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(fileName)}</title>
    <style>
      html, body {
        height: 100%; margin: 0; background: #111827; color: #f9fafb;
        font-family: Arial, sans-serif;
      }
      .wrap {
        min-height: 100%; display: flex; align-items: center; justify-content: center;
        padding: 24px; box-sizing: border-box;
      }
      .card {
        max-width: 560px; width: 100%; background: #1f2937; border-radius: 16px; padding: 24px;
      }
      a {
        display: inline-block; margin-top: 16px; color: #93c5fd; text-decoration: none;
      }
    </style>
  </head>
  <body>
    <div class="wrap">
      <div class="card">
        <h2 style="margin: 0 0 12px;">Preview not supported</h2>
        <p style="margin: 0;">This file type cannot be previewed directly in the browser.</p>
        <a href="${objectUrl}" download="${escapeHtml(fileName)}">Download ${escapeHtml(fileName)}</a>
      </div>
    </div>
  </body>
</html>`)
    newTab.document.close()
  }

  window.setTimeout(() => {
    window.URL.revokeObjectURL(objectUrl)
  }, 5 * 60_000)

  return true
}

export function getFileNameFromHeaders(
  headers: RawAxiosResponseHeaders | AxiosResponseHeaders,
  fallbackFileName: string,
) {
  const disposition =
    headers['content-disposition'] || headers['Content-Disposition'] || ''
  const matchedFileName = disposition.match(/filename="?([^"]+)"?/)

  return matchedFileName?.[1] || fallbackFileName
}

export function getUserOptionColorClassName(id: string): string {
  const palette = [
    'bg-sky-500 text-white',
    'bg-emerald-500 text-white',
    'bg-orange-500 text-white',
    'bg-fuchsia-500 text-white',
    'bg-indigo-500 text-white',
    'bg-rose-500 text-white',
  ]
  const hash = Array.from(id).reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return palette[hash % palette.length] || palette[0]
}
