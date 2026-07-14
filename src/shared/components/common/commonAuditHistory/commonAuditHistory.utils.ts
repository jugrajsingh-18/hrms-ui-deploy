export function formatAuditTimestamp(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date)
}

export function formatTableCreatedDate(timestamp: string): string {
  return timestamp.split(',')[0]?.trim() ?? timestamp
}
