export type DailyBreakdown = {
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday'
  task: string
  durationMinutes: number
}

export type CurriculumSkill = {
  skillId: string
  skillName: string
  priority: 'core' | 'supplementary'
  adjustedHours: number
  completionType: string
  personalizedNote: string
  dailyBreakdown: DailyBreakdown[]
}

export type CurriculumWeek = {
  weekNumber: number
  theme: string
  weeklyGoal: string
  totalHoursThisWeek: number
  encouragement: string
  skills: CurriculumSkill[]
}

export type CurriculumOutline = {
  totalAvailableHours: number
  totalSkillHours: number
  pacingNote: string
  weeks: CurriculumWeek[]
  deferredSkills: { skillName: string; reason: string }[]
}

export type EffectiveSkillStatus =
  | 'not_generated'
  | 'generating'
  | 'ready'
  | 'failed'
  | 'in_progress'
  | 'pending_review'
  | 'completed'
