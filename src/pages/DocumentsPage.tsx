import { Card } from '@/shared/components/ui/card'
import { FileText, FolderOpen, Shield } from 'lucide-react'

export function DocumentsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Documents</h2>
        <p className="text-muted-foreground">
          Manage employee and company documents in one place.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-start gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-rose-500/15 text-rose-500">
              <FileText className="size-5" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">All Documents</p>
              <p className="text-3xl font-bold text-foreground">0</p>
              <p className="text-xs text-muted-foreground">Coming soon</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-500">
              <FolderOpen className="size-5" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Folders</p>
              <p className="text-3xl font-bold text-foreground">0</p>
              <p className="text-xs text-muted-foreground">Coming soon</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
              <Shield className="size-5" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Policy Docs</p>
              <p className="text-3xl font-bold text-foreground">0</p>
              <p className="text-xs text-muted-foreground">Coming soon</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
