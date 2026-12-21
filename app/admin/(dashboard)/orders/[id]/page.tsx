import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { CopyLinkButton } from "@/components/CopyLinkButton";
import { adminTime, orderStatusLabel, paymentLabel } from "@/lib/admin-display";
import { appUrl, PRODUCT } from "@/lib/config";
import { getOrder } from "@/lib/store";
import { deleteOrderAction, regenerateReportAction } from "../../../actions";

export const dynamic = "force-dynamic";

function yesNo(value: boolean | undefined) {
  return value ? "是" : "否";
}

export default async function AdminOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = getOrder(id);
  if (!order) notFound();

  const base = appUrl();
  const successUrl = `${base}/success/${order.id}?token=${order.accessToken}`;
  const reportUrl = order.status === "ready" ? `${base}/report/${order.accessToken}` : "";
  const pdfUrl = order.status === "ready" ? `${base}/api/reports/${order.accessToken}/pdf` : "";
  const shareUrl = order.status === "ready" ? `${base}/api/reports/${order.accessToken}/share` : "";
  const storyUrl =
    order.status === "ready" ? `${base}/api/reports/${order.accessToken}/share?format=story` : "";
  const canRegenerate = !["preview", "pending", "refunded", "disputed"].includes(order.status);
  const emailHref = order.email
    ? `mailto:${order.email}?subject=${encodeURIComponent(
        `Your Between Stars report — ${order.id.slice(0, 8).toUpperCase()}`,
      )}&body=${encodeURIComponent(
        `You can reopen your private report here:\n\n${successUrl}\n\nThis link is private. Keep it somewhere safe.`,
      )}`
    : null;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/orders" className="text-micro uppercase tracking-[0.18em] text-wine">
          ← 返回订单
        </Link>
        <StatusBadge status={order.status} />
      </div>

      <h1 className="mt-3 font-serif text-4xl leading-none md:text-5xl">
        {order.chartA.input.name} &amp; {order.chartB.input.name}
      </h1>
      <p className="mt-3 font-mono text-xs text-muted">{order.id}</p>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="border border-ink/12 bg-paper p-5">
          <h2 className="font-serif text-2xl">订单详情</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">状态</dt>
              <dd>{orderStatusLabel(order.status)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">支付方式</dt>
              <dd>{paymentLabel(order.paymentMode)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">邮箱</dt>
              <dd className="text-right">{order.email ?? "未提供"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">创建时间</dt>
              <dd>{adminTime(order.createdAt)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">更新时间</dt>
              <dd>{adminTime(order.updatedAt)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">价格</dt>
              <dd>{PRODUCT.priceLabel}</dd>
            </div>
            {order.report ? (
              <>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">解读方式</dt>
                  <dd>{order.report.interpretationMode === "llm" ? "模型辅助" : "模板"}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">生成时间</dt>
                  <dd>{adminTime(order.report.generatedAt)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">综合评分</dt>
                  <dd>{order.report.scores.overall}/100</dd>
                </div>
              </>
            ) : null}
          </dl>
          {order.error ? (
            <p className="mt-4 border-l-2 border-wine pl-3 text-xs leading-5 text-wine">{order.error}</p>
          ) : null}
        </section>

        <section className="border border-ink/12 bg-paper p-5">
          <h2 className="font-serif text-2xl">交付链接</h2>
          <p className="mt-2 text-xs leading-5 text-muted">
            持有私密链接的人可访问对应内容。
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <CopyLinkButton url={successUrl} label="复制订单进度链接" copiedLabel="已复制" />
            {reportUrl ? <CopyLinkButton url={reportUrl} label="复制报告链接" copiedLabel="已复制" /> : null}
            {pdfUrl ? <CopyLinkButton url={pdfUrl} label="复制 PDF 链接" copiedLabel="已复制" /> : null}
            {shareUrl ? <CopyLinkButton url={shareUrl} label="复制方形分享图链接" copiedLabel="已复制" /> : null}
            {storyUrl ? <CopyLinkButton url={storyUrl} label="复制竖版分享图链接" copiedLabel="已复制" /> : null}
          </div>
          <div className="mt-4 flex flex-wrap gap-4 text-micro uppercase tracking-[0.18em] text-wine">
            {reportUrl ? <a href={reportUrl} target="_blank" rel="noreferrer">打开报告</a> : null}
            {pdfUrl ? <a href={pdfUrl} target="_blank" rel="noreferrer">打开 PDF</a> : null}
            {emailHref ? <a href={emailHref}>通过邮件发送链接</a> : null}
          </div>
        </section>

        <section className="border border-ink/12 bg-paper p-5">
          <h2 className="font-serif text-2xl">同意记录</h2>
          {order.consent ? (
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">记录时间</dt>
                <dd>{adminTime(order.consent.at)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">版本</dt>
                <dd>{order.consent.version}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">获准使用对方资料</dt>
                <dd>{yesNo(order.consent.thirdParty)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">同意立即交付</dt>
                <dd>{yesNo(order.consent.immediateDelivery)}</dd>
              </div>
            </dl>
          ) : (
            <p className="mt-4 text-sm leading-7 text-muted">
              该订单暂无同意记录。
            </p>
          )}
        </section>

        <section className="border border-ink/12 bg-paper p-5">
          <h2 className="font-serif text-2xl">出生资料</h2>
          <p className="mt-2 text-xs leading-5 text-muted">
            此处包含客户的私人出生资料。
          </p>
          <details className="mt-3">
            <summary className="cursor-pointer text-micro uppercase tracking-[0.18em] text-wine">
              展开资料
            </summary>
            <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              {[
                { label: "第一位", input: order.chartA.input },
                { label: "第二位", input: order.chartB.input },
              ].map(({ label, input }) => (
                <div key={label}>
                  <p className="text-micro uppercase tracking-[0.18em] text-muted">{label}</p>
                  <p className="mt-1">{input.name}</p>
                  <p className="text-xs text-muted">
                    {input.date} · {input.timeKnown ? input.time : "时间未知"}
                  </p>
                  <p className="text-xs text-muted">
                    {input.city}, {input.country}
                  </p>
                </div>
              ))}
            </div>
          </details>
        </section>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-ink/10 pt-5">
        {canRegenerate ? (
          <form action={regenerateReportAction}>
            <input type="hidden" name="orderId" value={order.id} />
            <button
              type="submit"
              className="rounded-full bg-ink px-5 py-2 text-micro uppercase tracking-[0.18em] text-cream hover:bg-wine"
            >
              重新生成报告
            </button>
          </form>
        ) : (
          <p className="text-xs text-muted">
            只有付款完成且未退款、无支付争议的订单可以重新生成。
          </p>
        )}

        <a
          href="https://pancake.waffo.ai"
          target="_blank"
          rel="noreferrer"
          className="text-micro uppercase tracking-[0.18em] text-wine"
        >
          前往 Waffo 处理退款
        </a>

        <form action={deleteOrderAction} className="ml-auto">
          <input type="hidden" name="orderId" value={order.id} />
          <ConfirmButton message="永久删除此订单、报告和出生资料？">
            删除订单数据
          </ConfirmButton>
        </form>
      </div>
    </div>
  );
}
