export const learnQueryKeys = {
  lessonStatuses: () => ['learn', 'lessonStatuses'] as const,
  quizStatuses: () => ['learn', 'quizStatuses'] as const,
  skillDetail: (skillId: string) => ['learn', 'skillDetail', skillId] as const,
  lessonContent: (skillId: string) => ['learn', 'lessonContent', skillId] as const,
  quizStatus: (skillId: string) => ['learn', 'quizStatus', skillId] as const,
  personalNote: (skillId: string) => ['learn', 'personalNote', skillId] as const,
}
