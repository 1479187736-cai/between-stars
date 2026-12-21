"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  adminConfigured,
  clearAdminSession,
  requireAdmin,
  setAdminSession,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import { retention } from "@/lib/config";
import { regenerateReport } from "@/lib/report";
import {
  deleteOrder,
  purgeEventCounters,
  purgeExpiredOrders,
  purgeWebhookEvents,
} from "@/lib/store";

const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 6;

async function loginLimited() {
  const list = await headers();
  const ip =
    list.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    list.get("x-real-ip") ||
    "local";
  const now = Date.now();
  const current = attempts.get(ip);
  if (!current || current.resetAt < now) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  current.count += 1;
  return current.count > MAX_ATTEMPTS;
}

export async function loginAction(formData: FormData) {
  if (!adminConfigured()) redirect("/admin/login?error=disabled");
  if (await loginLimited()) redirect("/admin/login?error=rate");

  const password = String(formData.get("password") ?? "");
  if (!verifyAdminPassword(password)) redirect("/admin/login?error=invalid");

  attempts.clear();
  await setAdminSession();
  redirect("/admin");
}

export async function logoutAction() {
  await clearAdminSession();
  redirect("/admin/login");
}

export async function regenerateReportAction(formData: FormData) {
  await requireAdmin();
  const orderId = String(formData.get("orderId") ?? "");
  if (orderId) {
    await regenerateReport(orderId);
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/admin");
  }
  redirect(`/admin/orders/${orderId}`);
}

export async function deleteOrderAction(formData: FormData) {
  await requireAdmin();
  const orderId = String(formData.get("orderId") ?? "");
  if (orderId) {
    deleteOrder(orderId);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
  }
  redirect("/admin/orders");
}

export async function cleanupAction() {
  await requireAdmin();
  const policy = retention();
  const orders = purgeExpiredOrders(policy.previewDays, policy.paidDays);
  const webhooks = purgeWebhookEvents(policy.webhookDays);
  const events = purgeEventCounters(policy.eventDays, policy.visitorDays);
  revalidatePath("/admin");
  revalidatePath("/admin/system");
  redirect(`/admin/system?cleaned=${orders + webhooks + events}`);
}
