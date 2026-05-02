import cron from "node-cron";
import { runDailyGeneration } from "@/lib/job";
import { getSettings } from "@/lib/storage";

let started = false;

function parseTime(hhmm: string): { hour: number; minute: number } {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return { hour: 9, minute: 0 };
  const hour = Math.min(23, Math.max(0, Number(m[1])));
  const minute = Math.min(59, Math.max(0, Number(m[2])));
  return { hour, minute };
}

export function startScheduler() {
  if (started) return;
  started = true;

  void (async () => {
    const settings = await getSettings();
    const { hour, minute } = parseTime(settings.dailyScheduleTime);
    const expr = `${minute} ${hour} * * *`;

    cron.schedule(expr, () => {
      void runDailyGeneration();
    });
  })();
}
