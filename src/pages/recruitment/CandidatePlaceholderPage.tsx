import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { BriefcaseBusiness, ChevronLeft, Eye, Pencil, Plus } from 'lucide-react'

import { recruitmentRoutes } from '@/routes/paths'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'

type CandidatePlaceholderPageProps = {
  mode: 'create' | 'view' | 'edit'
}

const pageCopy = {
  create: {
    title: 'Add Candidate',
    description:
      'The candidate creation form route is ready and connected from the listing page.',
    icon: Plus,
  },
  view: {
    title: 'View Candidate',
    description: 'The candidate details route is ready and connected from the listing page.',
    icon: Eye,
  },
  edit: {
    title: 'Edit Candidate',
    description: 'The candidate edit route is ready and connected from the listing page.',
    icon: Pencil,
  },
} as const

export function CandidatePlaceholderPage({ mode }: CandidatePlaceholderPageProps) {
  const navigate = useNavigate()
  const { id } = useParams()

  const content = useMemo(() => pageCopy[mode], [mode])
  const Icon = content.icon

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
            <span>Recruitment</span>
            <span>/</span>
            <span className="font-medium text-foreground">{content.title}</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">{content.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{content.description}</p>
        </div>

        <Button variant="outline" onClick={() => navigate(recruitmentRoutes.candidates)}>
          <ChevronLeft className="size-4" />
          Back to Candidates
        </Button>
      </div>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <span className="flex size-10 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500">
              <Icon className="size-5" />
            </span>
            Candidate Route Ready
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>
            This route is wired so the listing page can navigate correctly for add, view, and edit
            actions while the dedicated forms are implemented.
          </p>
          {id ? (
            <p>
              Candidate ID: <span className="font-medium text-foreground">{id}</span>
            </p>
          ) : null}
          <div className="rounded-lg border border-dashed border-border bg-muted/30 p-4">
            <div className="flex items-center gap-3 text-foreground">
              <BriefcaseBusiness className="size-4 text-orange-500" />
              <span className="font-medium">Next step</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Plug the candidate create, details, and edit experiences into these routes when that
              scope is picked up.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
