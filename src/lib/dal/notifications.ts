import { db } from '@/db/index'
import { notifications } from '@/db/schema/communication'

export async function insertNotification(data: {
  userId: string
  message: string
  link?: string
}) {
  const [row] = await db
    .insert(notifications)
    .values({
      userId: data.userId,
      message: data.message,
      link: data.link,
      isRead: false,
    })
    .returning({ id: notifications.id })

  return row
}
