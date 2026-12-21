export const ORDER_STATUSES: Record<string, string> = {
  preview: "免费预览",
  pending: "待支付",
  paid: "已支付",
  generating: "生成中",
  ready: "已交付",
  failed: "生成失败",
  refunded: "已退款",
  disputed: "争议处理中",
};

export function orderStatusLabel(status: string) {
  return Object.hasOwn(ORDER_STATUSES, status) ? ORDER_STATUSES[status] : "未知状态";
}

export function paymentLabel(mode: string) {
  return mode === "waffo" ? "Waffo 支付" : "演示支付";
}

const time = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit",
});

const percent = new Intl.NumberFormat("zh-CN", { style: "percent", maximumFractionDigits: 1 });

export function startRate({ attempts, visits }: { attempts: number; visits: number }) {
  return visits ? percent.format(attempts / visits) : "—";
}

export function adminTime(value: string | null | undefined) {
  return value ? time.format(new Date(value)) : "—";
}
