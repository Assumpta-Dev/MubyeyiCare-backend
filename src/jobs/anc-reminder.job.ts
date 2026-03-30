// src/jobs/anc-reminder.job.ts
// Runs daily - reminds mothers who are overdue for ANC visits
import { prisma } from '../config/prisma';
import { logger } from '../config/logger';

export async function runAncReminderJob() {
  logger.info('[JOB] Running ANC Reminder job...');

  const activePregnancies = await prisma.pregnancy.findMany({
    where: { isActive: true },
    include: {
      mother: { include: { user: true, ancVisits: true } },
    },
  });

  let notified = 0;

  for (const pregnancy of activePregnancies) {
    const visits = pregnancy.mother.ancVisits.filter(
      (v) => v.pregnancyId === pregnancy.id
    );

    // Remind if fewer than 4 visits and due date is more than 2 weeks away
    const weeksToDelivery = Math.floor(
      (pregnancy.estimatedDueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24 * 7)
    );

    if (visits.length < 4 && weeksToDelivery > 2) {
      await prisma.notification.create({
        data: {
          userId:  pregnancy.mother.userId,
          title:   'ANC Visit Reminder',
          body:    `You have completed ${visits.length}/4 ANC visits. Schedule your next visit soon to keep you and your baby safe.`,
          type:    'ANC_REMINDER',
        },
      });
      notified++;
    }
  }

  logger.info(`[JOB] ANC Reminder: notified ${notified} mothers.`);
}
