import { relations } from 'drizzle-orm'
import { accounts } from './accounts'
import { sessions } from './sessions'
import { announcementViews, announcements } from './communication'
import { cohorts, departmentMembers, inviteTokens } from './cohorts'
import { curriculumJobs, curriculums, internSkillProgress } from './curriculum'
import { departmentProviderKeys, departments } from './departments'
import { documentChunks, documents } from './documents'
import { intakeFormSchemas, internProfiles } from './forms'
import { lessons, quizAttempts, quizzes, taskSubmissions } from './learning'
import { notifications } from './communication'
import { personalNotes, skillFlags, tlInternNotes, tutorMessages } from './notes'
import { dailyCheckIns, internScores, weekSummaries } from './progress'
import { skillCategories, skillChunks, skills } from './skills'
import { users } from './users'

// ─── users ────────────────────────────────────────────────────────────────────

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
  activeDepartment: one(departments, {
    fields: [sessions.activeDepartmentId],
    references: [departments.id],
  }),
}))

export const usersRelations = relations(users, ({ many }) => ({
  accounts: many(accounts),
  sessions: many(sessions),
  ledDepartments: many(departments, { relationName: 'departmentTl' }),
  departmentMembers: many(departmentMembers),
  inviteTokensCreated: many(inviteTokens),
  internProfiles: many(internProfiles),
  curriculumJobs: many(curriculumJobs),
  curriculums: many(curriculums),
  internSkillProgress: many(internSkillProgress),
  lessons: many(lessons),
  quizzes: many(quizzes),
  quizAttempts: many(quizAttempts),
  taskSubmissions: many(taskSubmissions),
  taskSubmissionsReviewed: many(taskSubmissions, { relationName: 'taskReviewer' }),
  internScore: many(internScores),
  weekSummaries: many(weekSummaries),
  dailyCheckIns: many(dailyCheckIns),
  announcementsCreated: many(announcements),
  announcementViews: many(announcementViews),
  notifications: many(notifications),
  skillFlags: many(skillFlags),
  tlNotes: many(tlInternNotes, { relationName: 'tlNotesTl' }),
  internNotes: many(tlInternNotes, { relationName: 'tlNotesIntern' }),
  personalNotes: many(personalNotes),
  tutorMessages: many(tutorMessages),
}))

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}))

// ─── departments ──────────────────────────────────────────────────────────────

export const departmentsRelations = relations(departments, ({ one, many }) => ({
  tl: one(users, {
    fields: [departments.tlId],
    references: [users.id],
    relationName: 'departmentTl',
  }),
  providerKeys: many(departmentProviderKeys),
  cohorts: many(cohorts),
  members: many(departmentMembers),
  documents: many(documents),
  skillCategories: many(skillCategories),
  skills: many(skills),
  intakeFormSchema: many(intakeFormSchemas),
  curriculums: many(curriculums),
  lessons: many(lessons),
  quizzes: many(quizzes),
  announcements: many(announcements),
  skillFlags: many(skillFlags),
  tlInternNotes: many(tlInternNotes),
  tutorMessages: many(tutorMessages),
  internScores: many(internScores),
}))

export const departmentProviderKeysRelations = relations(departmentProviderKeys, ({ one }) => ({
  department: one(departments, {
    fields: [departmentProviderKeys.departmentId],
    references: [departments.id],
  }),
}))

// ─── cohorts ──────────────────────────────────────────────────────────────────

export const cohortsRelations = relations(cohorts, ({ one, many }) => ({
  department: one(departments, {
    fields: [cohorts.departmentId],
    references: [departments.id],
  }),
  members: many(departmentMembers),
  inviteTokens: many(inviteTokens),
  internProfiles: many(internProfiles),
  curriculumJobs: many(curriculumJobs),
  curriculums: many(curriculums),
  announcements: many(announcements),
  internScores: many(internScores),
}))

export const departmentMembersRelations = relations(departmentMembers, ({ one }) => ({
  user: one(users, {
    fields: [departmentMembers.userId],
    references: [users.id],
  }),
  department: one(departments, {
    fields: [departmentMembers.departmentId],
    references: [departments.id],
  }),
  cohort: one(cohorts, {
    fields: [departmentMembers.cohortId],
    references: [cohorts.id],
  }),
}))

export const inviteTokensRelations = relations(inviteTokens, ({ one }) => ({
  department: one(departments, {
    fields: [inviteTokens.departmentId],
    references: [departments.id],
  }),
  cohort: one(cohorts, {
    fields: [inviteTokens.cohortId],
    references: [cohorts.id],
  }),
  createdBy: one(users, {
    fields: [inviteTokens.createdBy],
    references: [users.id],
  }),
}))

// ─── documents ────────────────────────────────────────────────────────────────

export const documentsRelations = relations(documents, ({ one, many }) => ({
  department: one(departments, {
    fields: [documents.departmentId],
    references: [departments.id],
  }),
  chunks: many(documentChunks),
}))

export const documentChunksRelations = relations(documentChunks, ({ one }) => ({
  document: one(documents, {
    fields: [documentChunks.documentId],
    references: [documents.id],
  }),
  department: one(departments, {
    fields: [documentChunks.departmentId],
    references: [departments.id],
  }),
}))

// ─── skills ───────────────────────────────────────────────────────────────────

export const skillCategoriesRelations = relations(skillCategories, ({ one, many }) => ({
  department: one(departments, {
    fields: [skillCategories.departmentId],
    references: [departments.id],
  }),
  skills: many(skills),
}))

export const skillsRelations = relations(skills, ({ one, many }) => ({
  category: one(skillCategories, {
    fields: [skills.categoryId],
    references: [skillCategories.id],
  }),
  department: one(departments, {
    fields: [skills.departmentId],
    references: [departments.id],
  }),
  chunks: many(skillChunks),
  progress: many(internSkillProgress),
  lessons: many(lessons),
  quizzes: many(quizzes),
  quizAttempts: many(quizAttempts),
  taskSubmissions: many(taskSubmissions),
  flags: many(skillFlags),
  personalNotes: many(personalNotes),
  tutorMessages: many(tutorMessages),
}))

export const skillChunksRelations = relations(skillChunks, ({ one }) => ({
  skill: one(skills, {
    fields: [skillChunks.skillId],
    references: [skills.id],
  }),
  department: one(departments, {
    fields: [skillChunks.departmentId],
    references: [departments.id],
  }),
}))

// ─── forms ────────────────────────────────────────────────────────────────────

export const intakeFormSchemasRelations = relations(intakeFormSchemas, ({ one, many }) => ({
  department: one(departments, {
    fields: [intakeFormSchemas.departmentId],
    references: [departments.id],
  }),
  internProfiles: many(internProfiles),
}))

export const internProfilesRelations = relations(internProfiles, ({ one }) => ({
  user: one(users, {
    fields: [internProfiles.userId],
    references: [users.id],
  }),
  department: one(departments, {
    fields: [internProfiles.departmentId],
    references: [departments.id],
  }),
  cohort: one(cohorts, {
    fields: [internProfiles.cohortId],
    references: [cohorts.id],
  }),
  schema: one(intakeFormSchemas, {
    fields: [internProfiles.schemaId],
    references: [intakeFormSchemas.id],
  }),
}))

// ─── curriculum ───────────────────────────────────────────────────────────────

export const curriculumJobsRelations = relations(curriculumJobs, ({ one }) => ({
  intern: one(users, {
    fields: [curriculumJobs.internId],
    references: [users.id],
  }),
  cohort: one(cohorts, {
    fields: [curriculumJobs.cohortId],
    references: [cohorts.id],
  }),
}))

export const curriculumsRelations = relations(curriculums, ({ one }) => ({
  intern: one(users, {
    fields: [curriculums.internId],
    references: [users.id],
  }),
  department: one(departments, {
    fields: [curriculums.departmentId],
    references: [departments.id],
  }),
  cohort: one(cohorts, {
    fields: [curriculums.cohortId],
    references: [cohorts.id],
  }),
}))

export const internSkillProgressRelations = relations(internSkillProgress, ({ one }) => ({
  intern: one(users, {
    fields: [internSkillProgress.internId],
    references: [users.id],
  }),
  skill: one(skills, {
    fields: [internSkillProgress.skillId],
    references: [skills.id],
  }),
  overriddenBy: one(users, {
    fields: [internSkillProgress.overriddenBy],
    references: [users.id],
  }),
}))

// ─── learning ─────────────────────────────────────────────────────────────────

export const lessonsRelations = relations(lessons, ({ one }) => ({
  skill: one(skills, {
    fields: [lessons.skillId],
    references: [skills.id],
  }),
  intern: one(users, {
    fields: [lessons.internId],
    references: [users.id],
  }),
  department: one(departments, {
    fields: [lessons.departmentId],
    references: [departments.id],
  }),
}))

export const quizzesRelations = relations(quizzes, ({ one, many }) => ({
  skill: one(skills, {
    fields: [quizzes.skillId],
    references: [skills.id],
  }),
  intern: one(users, {
    fields: [quizzes.internId],
    references: [users.id],
  }),
  department: one(departments, {
    fields: [quizzes.departmentId],
    references: [departments.id],
  }),
  attempts: many(quizAttempts),
}))

export const quizAttemptsRelations = relations(quizAttempts, ({ one }) => ({
  intern: one(users, {
    fields: [quizAttempts.internId],
    references: [users.id],
  }),
  skill: one(skills, {
    fields: [quizAttempts.skillId],
    references: [skills.id],
  }),
  quiz: one(quizzes, {
    fields: [quizAttempts.quizId],
    references: [quizzes.id],
  }),
}))

export const taskSubmissionsRelations = relations(taskSubmissions, ({ one }) => ({
  intern: one(users, {
    fields: [taskSubmissions.internId],
    references: [users.id],
  }),
  skill: one(skills, {
    fields: [taskSubmissions.skillId],
    references: [skills.id],
  }),
  reviewer: one(users, {
    fields: [taskSubmissions.reviewedBy],
    references: [users.id],
    relationName: 'taskReviewer',
  }),
}))

// ─── progress ─────────────────────────────────────────────────────────────────

export const internScoresRelations = relations(internScores, ({ one }) => ({
  intern: one(users, {
    fields: [internScores.internId],
    references: [users.id],
  }),
  department: one(departments, {
    fields: [internScores.departmentId],
    references: [departments.id],
  }),
  cohort: one(cohorts, {
    fields: [internScores.cohortId],
    references: [cohorts.id],
  }),
}))

export const weekSummariesRelations = relations(weekSummaries, ({ one }) => ({
  intern: one(users, {
    fields: [weekSummaries.internId],
    references: [users.id],
  }),
}))

export const dailyCheckInsRelations = relations(dailyCheckIns, ({ one }) => ({
  intern: one(users, {
    fields: [dailyCheckIns.internId],
    references: [users.id],
  }),
}))

// ─── communication ────────────────────────────────────────────────────────────

export const announcementsRelations = relations(announcements, ({ one, many }) => ({
  department: one(departments, {
    fields: [announcements.departmentId],
    references: [departments.id],
  }),
  cohort: one(cohorts, {
    fields: [announcements.cohortId],
    references: [cohorts.id],
  }),
  createdBy: one(users, {
    fields: [announcements.createdBy],
    references: [users.id],
  }),
  views: many(announcementViews),
}))

export const announcementViewsRelations = relations(announcementViews, ({ one }) => ({
  announcement: one(announcements, {
    fields: [announcementViews.announcementId],
    references: [announcements.id],
  }),
  user: one(users, {
    fields: [announcementViews.userId],
    references: [users.id],
  }),
}))

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}))

// ─── notes ────────────────────────────────────────────────────────────────────

export const skillFlagsRelations = relations(skillFlags, ({ one }) => ({
  intern: one(users, {
    fields: [skillFlags.internId],
    references: [users.id],
  }),
  skill: one(skills, {
    fields: [skillFlags.skillId],
    references: [skills.id],
  }),
}))

export const tlInternNotesRelations = relations(tlInternNotes, ({ one }) => ({
  tl: one(users, {
    fields: [tlInternNotes.tlId],
    references: [users.id],
    relationName: 'tlNotesTl',
  }),
  intern: one(users, {
    fields: [tlInternNotes.internId],
    references: [users.id],
    relationName: 'tlNotesIntern',
  }),
  department: one(departments, {
    fields: [tlInternNotes.departmentId],
    references: [departments.id],
  }),
}))

export const personalNotesRelations = relations(personalNotes, ({ one }) => ({
  intern: one(users, {
    fields: [personalNotes.internId],
    references: [users.id],
  }),
  skill: one(skills, {
    fields: [personalNotes.skillId],
    references: [skills.id],
  }),
}))

export const tutorMessagesRelations = relations(tutorMessages, ({ one }) => ({
  intern: one(users, {
    fields: [tutorMessages.internId],
    references: [users.id],
  }),
  department: one(departments, {
    fields: [tutorMessages.departmentId],
    references: [departments.id],
  }),
  skill: one(skills, {
    fields: [tutorMessages.skillId],
    references: [skills.id],
  }),
}))
