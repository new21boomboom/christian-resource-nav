import { checkSiteAvailability, listAutomaticCheckIds } from "../src/lib/availability";
import { ApiError } from "../src/lib/api-error";
import { getDb } from "../src/lib/db";
import { scheduleChecks } from "../src/lib/health-schedule";

async function runChecks() {
  const queue = listAutomaticCheckIds();
  let succeeded = 0;
  let failed = 0;
  let skipped = 0;
  let errors = 0;
  const total = queue.length;
  console.log(`[${new Date().toISOString()}] Starting automatic checks for ${total} sites`);
  async function consume() {
    for (let id = queue.shift(); id !== undefined; id = queue.shift()) {
      try {
        const result = await checkSiteAvailability(id, "AUTO");
        if (result.success) succeeded++;
        else {
          failed++;
          console.warn(`Site ${id}: ${result.errorMessage ?? `HTTP ${result.httpStatus}`}`);
        }
      } catch (error) {
        if (error instanceof ApiError && [404, 409].includes(error.status)) skipped++;
        else { errors++; console.error(`Site ${id}: failed to store probe result`, error); }
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(3, total) }, () => consume()));
  console.log(`[${new Date().toISOString()}] Finished: ${succeeded} succeeded, ${failed} failed, ${skipped} skipped, ${errors} errors`);
}

getDb();
console.log(`[${new Date().toISOString()}] Availability worker started`);
scheduleChecks(runChecks, (error) => console.error("Automatic checks could not run", error));
