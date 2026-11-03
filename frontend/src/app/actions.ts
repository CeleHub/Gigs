"use server";

import { revalidatePath } from "next/cache";
import { triggerSync } from "@/lib/api";

export async function refreshJobs(): Promise<void> {
  await triggerSync();
  revalidatePath("/");
}
