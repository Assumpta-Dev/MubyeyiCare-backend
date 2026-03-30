// src/jobs/scheduler.ts
import cron from 'node-cron';
import { runAncReminderJob } from './anc-reminder.job';
import { runInsightAggregationJob } from './insight-aggregation.job';
import { logger } from '../config/logger';

export function startScheduler() {
  // ANC reminders — every day at 8:00 AM
  cron.schedule('0 8 * * *', async () => {
    try {
      await runAncReminderJob();
    } catch (err) {
      logger.error('[SCHEDULER] ANC Reminder job failed', err);
    }
  });

  // Insight aggregation — every Monday at 6:00 AM
  cron.schedule('0 6 * * 1', async () => {
    try {
      await runInsightAggregationJob();
    } catch (err) {
      logger.error('[SCHEDULER] Insight Aggregation job failed', err);
    }
  });

  logger.info('[SCHEDULER] Jobs scheduled: ANC reminders (daily 8AM), Insights (Monday 6AM)');
}
