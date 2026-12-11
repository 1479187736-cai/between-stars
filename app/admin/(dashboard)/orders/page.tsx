import Link from "next/link";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { searchOrders } from "@/lib/store";

export const dynamic = "force-dynamic";

const STATUSES = ["", "preview", "pending", "paid", "generating", "ready", "failed", "refunded", "disputed"];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const { q = "", status = "" } = await searchParams;
  const orders = searchOrders(q, STATUSES.includes(status) ? status : "", 100);

  return (
    <div>
      <p className="text-[0.6rem] uppercase tracking-[0.24em] text-wine">Orders</p>
      <h1 className="mt-2 font-serif text-4xl leading-none md:text-5xl">Every order.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
        Search by order ID, email, or name. Only the operator can see this list.
      </p>

      <form className="mt-6 flex flex-col gap-3 border border-ink/12 bg-paper p-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="order-search" className="text-[0.6rem] uppercase tracking-[0.16em] text-muted">
            Search
          </label>
          <input
            id="order-search"
            name="q"
            defaultValue={q}
            placeholder="order id, email or name"
            className="mt-2 w-full border border-ink/20 bg-cream px-4 py-2.5 text-sm text-ink outline-none focus:border-wine"
          />
        </div>
        <div className="sm:w-44">
          <label htmlFor="order-status" className="text-[0.6rem] uppercase tracking-[0.16em] text-muted">
            Status
          </label>
          <select
            id="order-status"
            name="status"
            defaultValue={status}
            className="mt-2 w-full border border-ink/20 bg-cream px-3 py-2.5 text-sm text-ink outline-none focus:border-wine"
          >
            {STATUSES.map((item) => (
              <option key={item || "all"} value={item}>
                {item || "All statuses"}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="rounded-full bg-ink px-6 py-2.5 text-[0.65rem] uppercase tracking-[0.16em] text-cream hover:bg-wine"
        >
          Filter
        </button>
      </form>

      <p className="mt-4 text-xs text-muted">
        {orders.length === 100 ? "Showing the latest 100 matching orders." : `${orders.length} matching order${orders.length === 1 ? "" : "s"}.`}
      </p>

      <div className="mt-3 overflow-x-auto border border-ink/12 bg-paper">
        <table className="w-full text-left text-sm">
          <thead className="text-[0.55rem] uppercase tracking-[0.16em] text-muted">
            <tr className="border-b border-ink/10">
              <th className="px-4 py-3 font-normal">Created</th>
              <th className="px-4 py-3 font-normal">People</th>
              <th className="px-4 py-3 font-normal">Status</th>
              <th className="px-4 py-3 font-normal">Payment</th>
              <th className="px-4 py-3 font-normal">Email</th>
              <th className="px-4 py-3 font-normal">Order</th>
              <th className="px-4 py-3 font-normal" />
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b border-ink/5 align-top last:border-0">
                <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">
                  {order.createdAt.slice(0, 10)}
                </td>
                <td className="px-4 py-3">
                  {order.chartA.input.name} &amp; {order.chartB.input.name}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={order.status} />
                </td>
                <td className="px-4 py-3 text-xs text-muted">{order.paymentMode}</td>
                <td className="max-w-[220px] truncate px-4 py-3 text-xs text-muted">
                  {order.email ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-[0.65rem] text-muted">
                  {order.id.slice(0, 8)}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="text-[0.6rem] uppercase tracking-[0.14em] text-wine"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-muted">
                  No orders match this search.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
