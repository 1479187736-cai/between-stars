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
import { socialPostLink } from "@/lib/social";
import { campaignSlug } from "@/lib/traffic";
import {
  deleteOrder,
  purgeEventCounters,
  purgeExpiredOrders,
  purgeWebhookEvents,
  saveSocialPost,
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

export async function saveVideoAction(formData: FormData) {
  await requireAdmin();
  const platform = formData.get("platform");
  if (platform !== "instagram" && platform !== "tiktok") redirect("/admin/videos?error=invalid");
  const link = socialPostLink(formData.get("url"), platform);
  const published = String(formData.get("published") ?? "");
  const timestamp = new Date(`${published}:00+08:00`);
  const campaign = String(formData.get("campaign") ?? "").trim();
  const views = String(formData.get("views") ?? "").trim();
  const reach = String(formData.get("reach") ?? "").trim();
  function invalidCount(value: string) {
    return value !== "" && (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)));
  }
  if (
    !link || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(published) || !Number.isFinite(timestamp.getTime()) ||
    new Date(timestamp.getTime() + 8 * 3_600_000).toISOString().slice(0, 16) !== published ||
    (campaign && !campaignSlug(campaign)) || invalidCount(views) || invalidCount(reach)
  ) redirect("/admin/videos?error=invalid");

  saveSocialPost({
    ...link, platform, campaign: campaignSlug(campaign) ?? "",
    publishedAt: timestamp.toISOString(), caption: String(formData.get("caption") ?? "").trim().slice(0, 2_500),
  }, {
    views: views === "" ? null : Number(views), reach: reach === "" || platform === "tiktok" ? null : Number(reach),
    likes: null, comments: null, shares: null,
  }, "manual");
  revalidatePath("/admin/videos");
  redirect("/admin/videos?saved=1");
}
