import { AppError } from '@/lib/utils/error'
import type { ApiSuccess } from '@/types/api'
import { ok } from '@/types/api'
import { createServerOnlyFn } from '@tanstack/react-start'
import '@tanstack/react-start/server'
import { Ratelimit } from '@upstash/ratelimit'
import { redis } from './client'

export const rateLimiters = {
  createDepartment: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1m'),
    prefix: 'rl:createDepartment',
  }),
  saveDeptProviderKey: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1m'),
    prefix: 'rl:saveDeptProviderKey',
  }),
  saveDepartment: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(20, '1m'),
    prefix: 'rl:saveDepartment',
  }),
  testProviderKey: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, '1m'),
    prefix: 'rl:testProviderKey',
  }),
  uploadDocument: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1m'),
    prefix: 'rl:uploadDocument',
  }),
  getDocumentsStatus: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:getDocumentsStatus',
  }),
  getActiveCohort: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1m'),
    prefix: 'rl:getActiveCohort',
  }),
  saveSkillTree: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1m'),
    prefix: 'rl:saveSkillTree',
  }),
  triggerSkillTreeGeneration: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, '1m'),
    prefix: 'rl:triggerSkillTreeGeneration',
  }),
  getSkillTree: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1m'),
    prefix: 'rl:getSkillTree',
  }),
  getSkillTreeStatus: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:getSkillTreeStatus',
  }),
  retrySkillEmbed: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1m'),
    prefix: 'rl:retrySkillEmbed',
  }),
  saveIntakeFormSchema: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(20, '1m'),
    prefix: 'rl:saveIntakeFormSchema',
  }),
  generateInviteLink: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1m'),
    prefix: 'rl:generateInviteLink',
  }),
  validateInviteToken: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1m'),
    prefix: 'rl:validateInviteToken',
  }),
  getIntakeFormSchema: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(20, '1m'),
    prefix: 'rl:getIntakeFormSchema',
  }),
  submitIntakeForm: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, '1m'),
    prefix: 'rl:submitIntakeForm',
  }),
  signupIntern: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, '1m'),
    prefix: 'rl:signupIntern',
  }),
  getCurriculumJobStatus: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1m'),
    prefix: 'rl:getCurriculumJobStatus',
  }),
  getCurriculum: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(20, '1m'),
    prefix: 'rl:getCurriculum',
  }),
  triggerCurriculumGeneration: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(3, '1m'),
    prefix: 'rl:triggerCurriculumGeneration',
  }),
  generateLesson: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1m'),
    prefix: 'rl:generateLesson',
  }),
  getLessonStatus: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:getLessonStatus',
  }),
  getLessonContent: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1m'),
    prefix: 'rl:getLessonContent',
  }),
  generateQuiz: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1m'),
    prefix: 'rl:generateQuiz',
  }),
  getQuizStatuses: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:getQuizStatuses',
  }),
  getQuizStatus: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:getQuizStatus',
  }),
  submitQuiz: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1m'),
    prefix: 'rl:submitQuiz',
  }),
  submitTask: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1m'),
    prefix: 'rl:submitTask',
  }),
  markSelfComplete: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(20, '1m'),
    prefix: 'rl:markSelfComplete',
  }),
  markLessonRead: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(20, '1m'),
    prefix: 'rl:markLessonRead',
  }),
  getSkillDetail: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:getSkillDetail',
  }),
  getPersonalNote: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:getPersonalNote',
  }),
  savePersonalNote: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:savePersonalNote',
  }),
  getKnowledgeDocuments: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:getKnowledgeDocuments',
  }),
  deleteKnowledgeDocument: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(20, '1m'),
    prefix: 'rl:deleteKnowledgeDocument',
  }),
  getDocumentVersions: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1m'),
    prefix: 'rl:getDocumentVersions',
  }),
  getInternsList: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1m'),
    prefix: 'rl:getInternsList',
  }),
  getInternProfile: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:getInternProfile',
  }),
  getInternProgress: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:getInternProgress',
  }),
  getInternQuizResults: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:getInternQuizResults',
  }),
  getInternSubmissions: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:getInternSubmissions',
  }),
  getInternTutorActivity: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:getInternTutorActivity',
  }),
  getInternTlNote: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:getInternTlNote',
  }),
  saveInternTlNote: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:saveInternTlNote',
  }),
  overrideSkillStatus: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(20, '1m'),
    prefix: 'rl:overrideSkillStatus',
  }),
  getReviews: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1m'),
    prefix: 'rl:getReviews',
  }),
  approveSubmission: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1m'),
    prefix: 'rl:approveSubmission',
  }),
  requestChangesSubmission: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1m'),
    prefix: 'rl:requestChangesSubmission',
  }),
  getAnnouncements: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1m'),
    prefix: 'rl:getAnnouncements',
  }),
  createAnnouncement: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1m'),
    prefix: 'rl:createAnnouncement',
  }),
  updateAnnouncement: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(20, '1m'),
    prefix: 'rl:updateAnnouncement',
  }),
  deleteAnnouncement: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1m'),
    prefix: 'rl:deleteAnnouncement',
  }),
  getSettingsData: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1m'),
    prefix: 'rl:getSettingsData',
  }),
  saveDepartmentSettings: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1m'),
    prefix: 'rl:saveDepartmentSettings',
  }),
  saveAiModelSettings: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1m'),
    prefix: 'rl:saveAiModelSettings',
  }),
  saveInviteSettings: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1m'),
    prefix: 'rl:saveInviteSettings',
  }),
  regenerateInviteLink: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, '1m'),
    prefix: 'rl:regenerateInviteLink',
  }),
  archiveCohort: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(3, '1m'),
    prefix: 'rl:archiveCohort',
  }),
  deleteDepartment: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(3, '1m'),
    prefix: 'rl:deleteDepartment',
  }),
  getDashboardOverview: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1m'),
    prefix: 'rl:getDashboardOverview',
  }),
  getInternAnnouncements: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1m'),
    prefix: 'rl:getInternAnnouncements',
  }),
  markAnnouncementRead: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:markAnnouncementRead',
  }),
  markAllAnnouncementsRead: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1m'),
    prefix: 'rl:markAllAnnouncementsRead',
  }),
  getAllNotes: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1m'),
    prefix: 'rl:getAllNotes',
  }),
  updateInternProfile: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1m'),
    prefix: 'rl:updateInternProfile',
  }),
  changeInternPassword: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, '1m'),
    prefix: 'rl:changeInternPassword',
  }),
  getInternDashboard: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1m'),
    prefix: 'rl:getInternDashboard',
  }),
  submitDailyCheckIn: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, '1m'),
    prefix: 'rl:submitDailyCheckIn',
  }),
  skipDailyCheckIn: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1m'),
    prefix: 'rl:skipDailyCheckIn',
  }),
  getTutorHistory: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:getTutorHistory',
  }),
  saveTutorExchange: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(100, '1m'),
    prefix: 'rl:saveTutorExchange',
  }),
  getTutorRateLimit: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, '1m'),
    prefix: 'rl:getTutorRateLimit',
  }),
}

export type RateLimiterKey = keyof typeof rateLimiters

export const executeRateLimit = createServerOnlyFn(
  async ({
    data,
  }: {
    data: { limiter: RateLimiterKey; ip: string }
  }): Promise<ApiSuccess<null>> => {
    const { success } = await rateLimiters[data.limiter].limit(data.ip)

    if (!success) {
      throw AppError.rateLimited()
    }

    return ok(null)
  },
)
