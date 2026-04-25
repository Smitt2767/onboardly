import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getCurriculumFn } from '@/features/curriculum/functions/get-curriculum'
import { getSkillDetailFn } from '@/features/learning/functions/get-skill-detail'
import { AlertCircle, BookOpen, Lock } from 'lucide-react'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import type { CurriculumOutline, CurriculumSkill } from '../types/curriculum'
import { SkillDetailHeader } from './skill-detail-header'
import { LearnTab } from './skill-tabs/learn-tab'
import { NotesTab } from './skill-tabs/notes-tab'
import { QuizTab } from './skill-tabs/quiz-tab'
import { SelfMarkTab } from './skill-tabs/self-mark-tab'
import { SubmitTab } from './skill-tabs/submit-tab'
import { TutorTab } from './skill-tabs/tutor-tab'

interface SkillDetailPageProps {
  skillId: string
}

function findCurriculumSkill(outline: CurriculumOutline, skillId: string): CurriculumSkill | null {
  for (const week of outline.weeks) {
    const skill = week.skills.find((s) => s.skillId === skillId)
    if (skill) return skill
  }
  return null
}

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-14" />
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-5 w-10" />
          <Skeleton className="h-5 w-20" />
        </div>
        <Skeleton className="h-px w-full" />
      </div>

      <div className="flex gap-1 rounded-lg bg-muted p-1">
        <Skeleton className="h-7 flex-1" />
        <Skeleton className="h-7 flex-1 opacity-50" />
        <Skeleton className="h-7 flex-1 opacity-50" />
        <Skeleton className="h-7 flex-1 opacity-50" />
      </div>

      <div className="space-y-3 pt-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </div>
  )
}

export function SkillDetailPage({ skillId }: SkillDetailPageProps) {
  const [activeTab, setActiveTab] = useState('learn')
  const [lessonReadLocally, setLessonReadLocally] = useState(false)

  const { data: detailData, isLoading: isLoadingDetail, isError } = useQuery({
    queryKey: ['skill-detail', skillId],
    queryFn: () => getSkillDetailFn({ data: { skillId } }),
    staleTime: 60 * 1000,
    refetchInterval: (query) => {
      const p = query.state.data?.data?.progress
      if (p?.lessonStatus === 'generating' || p?.quizStatus === 'generating') return 3000
      return false
    },
  })

  const { data: curriculumData } = useQuery({
    queryKey: ['curriculum'],
    queryFn: () => getCurriculumFn(),
    staleTime: 5 * 60 * 1000,
  })

  if (isLoadingDetail) return <DetailSkeleton />

  if (isError || !detailData?.data) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-12 text-center">
        <AlertCircle className="size-10 text-muted-foreground" />
        <div className="space-y-1">
          <p className="font-medium">Couldn't load this skill</p>
          <p className="text-sm text-muted-foreground">
            Make sure this skill is part of your curriculum.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link to="/learn/path">Back to My Path</Link>
        </Button>
      </div>
    )
  }

  const { skill, progress, latestSubmission, quizAttemptCount, lessonVersion } = detailData.data

  const outlineJson = curriculumData?.data?.curriculum?.outlineJson
  const outline: CurriculumOutline | null = outlineJson ? JSON.parse(outlineJson) : null
  const curriculumSkill = outline ? findCurriculumSkill(outline, skillId) : null

  const priority = curriculumSkill?.priority ?? 'supplementary'
  const lessonRead = !!progress.lessonReadAt || lessonReadLocally
  const isCompleted = progress.status === 'completed'

  const actionTabLabel =
    skill.completionType === 'quiz'
      ? 'Quiz'
      : skill.completionType === 'self_mark'
        ? 'Mark Complete'
        : 'Submit'

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <SkillDetailHeader
        skillName={skill.name}
        weekNumber={progress.weekNumber}
        priority={priority}
        completionType={skill.completionType}
        estimatedHours={skill.estimatedHours}
        status={progress.status}
        score={progress.score}
        completedAt={progress.completedAt}
        tlNote={skill.tlNote}
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="learn">Learn</TabsTrigger>

          <TabsTrigger value="action" className={!lessonRead ? 'gap-1.5 opacity-60' : ''}>
            {!lessonRead && <Lock className="size-3" />}
            {actionTabLabel}
          </TabsTrigger>

          <TabsTrigger value="notes">My Notes</TabsTrigger>
          <TabsTrigger value="tutor">Ask AI Tutor</TabsTrigger>
        </TabsList>

        <TabsContent value="learn" className="mt-6">
          <LearnTab
            skillId={skillId}
            skillName={skill.name}
            lessonStatus={progress.lessonStatus}
            lessonReadAt={progress.lessonReadAt}
            lessonVersion={lessonVersion}
            onLessonRead={() => setLessonReadLocally(true)}
          />
        </TabsContent>

        <TabsContent value="action" className="mt-6">
          {!lessonRead ? (
            <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-muted">
                <BookOpen className="size-7 text-muted-foreground" />
              </div>
              <div className="space-y-1">
                <p className="font-medium text-foreground">Read the lesson first</p>
                <p className="text-sm text-muted-foreground">
                  Head to the <strong>Learn</strong> tab, read through the lesson, then mark it
                  complete to unlock {actionTabLabel === 'Quiz' ? 'the quiz' : actionTabLabel === 'Mark Complete' ? 'this step' : 'submission'}.
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setActiveTab('learn')}>
                Go to Learn tab
              </Button>
            </div>
          ) : (
            <>
              {skill.completionType === 'quiz' && (
                <QuizTab skillId={skillId} quizAttemptCount={quizAttemptCount} />
              )}
              {(skill.completionType === 'code' || skill.completionType === 'written') && (
                <SubmitTab
                  skillId={skillId}
                  completionType={skill.completionType}
                  latestSubmission={latestSubmission}
                />
              )}
              {skill.completionType === 'self_mark' && (
                <SelfMarkTab
                  skillId={skillId}
                  skillName={skill.name}
                  isCompleted={isCompleted}
                />
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="notes" className="mt-6">
          <NotesTab skillId={skillId} />
        </TabsContent>

        <TabsContent value="tutor" className="mt-6">
          <TutorTab skillId={skillId} skillName={skill.name} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
