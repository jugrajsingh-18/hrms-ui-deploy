import * as XLSX from 'xlsx'

export type HolidayImportRecord = {
  name: string
  date: string
  isOptional: boolean
  isActive: boolean
}

// Map internal field -> possible header names in the uploaded file/template
const FIELD_HEADER_ALIASES: Record<'name' | 'date' | 'category' | 'status', string[]> = {
  name: ['Holiday Name', 'Name'],
  date: ['Holiday Date (YYYY-MM-DD)', 'Holiday Date', 'Date'],
  category: ['Holiday Category', 'Category'],
  status: ['Status'],
}

const REQUIRED_FIELDS: Array<keyof typeof FIELD_HEADER_ALIASES> = ['name', 'date']

function normalizeKey(key: string) {
  return key.trim().toLowerCase()
}

function formatDateValue(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString().split('T')[0]
  }

  if (typeof value === 'number') {
    return XLSX.SSF.format('yyyy-mm-dd', value)
  }
  return String(value ?? '').trim()
}

// Finds the field's value on a row by checking all known header aliases
function getField(row: Record<string, unknown>, field: keyof typeof FIELD_HEADER_ALIASES) {
  const aliases = FIELD_HEADER_ALIASES[field].map(normalizeKey)
  const foundKey = Object.keys(row).find((k) => aliases.includes(normalizeKey(k)))
  return foundKey ? row[foundKey] : ''
}

export async function parseHolidayFile(file: File): Promise<HolidayImportRecord[]> {
  if (file.size === 0) {
    throw new Error('The selected file is empty.')
  }

  const arrayBuffer = await file.arrayBuffer()

  let workbook: XLSX.WorkBook
  try {
    workbook = XLSX.read(arrayBuffer, {
      type: 'array',
      cellDates: true,
    })
  } catch {
    throw new Error(
      'Could not read this file. It may be corrupted, empty, or not a valid CSV/XLSX file. Please try re-exporting or re-downloading the template.',
    )
  }

  const sheetName = workbook.SheetNames[0]
  if (!sheetName) {
    throw new Error('No worksheet found in the uploaded file.')
  }

  const worksheet = workbook.Sheets[sheetName]
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, {
    defval: '',
    raw: false,
  })

  if (rows.length === 0) {
    throw new Error('The file has no data rows.')
  }

  // Validate required headers exist (by alias) before processing rows
  const firstRowKeys = Object.keys(rows[0])
  const normalizedFirstRowKeys = firstRowKeys.map(normalizeKey)

  const missingFields = REQUIRED_FIELDS.filter((field) => {
    const aliases = FIELD_HEADER_ALIASES[field].map(normalizeKey)
    return !aliases.some((alias) => normalizedFirstRowKeys.includes(alias))
  })

  if (missingFields.length > 0) {
    const missingLabels = missingFields.map((f) => FIELD_HEADER_ALIASES[f][0])
    throw new Error(
      `Missing required column(s): ${missingLabels.join(', ')}. Found columns: ${firstRowKeys.join(', ') || '(none)'}`,
    )
  }

  const errors: string[] = []

  const records = rows.map((row, index) => {
    const name = String(getField(row, 'name') ?? '').trim()
    const dateValue = getField(row, 'date')
    const category = String(getField(row, 'category') ?? '').trim()
    const status = String(getField(row, 'status') ?? '').trim()

    if (!name || !dateValue) {
      errors.push(`Row ${index + 2}: "Holiday Name" and "Date" are required.`)
    }

    return {
      name,
      date: formatDateValue(dateValue),
      isOptional: category.toLowerCase() === 'optional',
      isActive: status.toLowerCase() === 'active',
    }
  })

  if (errors.length > 0) {
    throw new Error(errors.join('\n'))
  }

  return records
}
