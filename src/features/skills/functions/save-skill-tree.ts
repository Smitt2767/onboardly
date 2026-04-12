import { Cache } from '@/cache/cache'
import { CacheTags } from '@/cache/tags'
import { db } from '@/db/index.server'
import { inngest } from '@/lib/inngest/client.server'
import { requireDepartmentMiddleware, requireRoleMiddleware } from '@/middlewares/auth'
import { rateLimitMiddleware } from '@/middlewares/rate-limit'
import { ok } from '@/types/api'
import { createServerFn } from '@tanstack/react-start'
import {
  deleteSkillCategoriesForDepartment,
  insertSkill,
  insertSkillCategory,
} from '../dal/skills.server'
import { saveSkillTreeSchema } from '../schema/save-skill-tree'

export const saveSkillTreeFn = createServerFn({ method: 'POST' })
  .middleware([
    rateLimitMiddleware('saveSkillTree'),
    requireRoleMiddleware('admin', 'team_lead'),
    requireDepartmentMiddleware(),
  ])
  .inputValidator(saveSkillTreeSchema)
  .handler(async ({ data, context }) => {
    const { departmentId } = context

    const insertedSkills: Array<{ id: string }> = []

    await db.transaction(async (tx) => {
      await deleteSkillCategoriesForDepartment(tx, departmentId)

      for (const categoryInput of data.categories) {
        const category = await insertSkillCategory(tx, {
          departmentId,
          name: categoryInput.name,
          colour: categoryInput.colour,
          position: categoryInput.position,
        })

        for (const skillInput of categoryInput.skills) {
          const skill = await insertSkill(tx, {
            categoryId: category.id,
            departmentId,
            name: skillInput.name,
            description: skillInput.description,
            estimatedHours: skillInput.estimatedHours,
            completionType: skillInput.completionType,
            tlNote: skillInput.tlNote,
            position: skillInput.position,
          })
          insertedSkills.push({ id: skill.id })
        }
      }
    })

    await Cache.invalidateByTag(CacheTags.skillTree.byDepartmentId(departmentId))

    await Promise.all(
      insertedSkills.map((skill) =>
        inngest.send({ name: 'skill/embed', data: { skillId: skill.id, departmentId } }),
      ),
    )

    const categoryCount = data.categories.length
    const skillCount = insertedSkills.length

    return ok({ categoryCount, skillCount })
  })
