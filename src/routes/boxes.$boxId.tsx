import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Settings, Truck } from "lucide-react";
import { boxStyle, money, useBoxWorkspace } from "@/components/box-workspace";
import { mockOrders } from "@/lib/dispatch";
import { updateBox } from "@/lib/boxes";

export const Route = createFileRoute("/boxes/$boxId")({
  head: () => ({ meta: [
    { title: "Box management — VICE" },
    { name: "description", content: "Manage your VICE box, balance, orders and dispatch." },
    { property: "og:title", content: "Box management — VICE" },
    { property: "og:description", content: "Your box's work, all in one place." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: BoxPage,
});

function BoxPage() {
  const { boxId } = Route.useParams();
  const { funds, setFunds, logoFor, openSettings, openDispatch } = useBoxWorkspace();
  const box = funds.find((item) => item.id === boxId);
  if (!box) return <main className="box-page"><Link to="/" className="box-back"><ArrowLeft size={15}/> Back to overview</Link><div className="empty-state"><strong>Box not found</strong><p>This box may have been removed. New boxes are preview-only and reset on refresh.</p><button className="manager-action" onClick={openSettings}>Manage boxes</button></div></main>;
  const orders = mockOrders.filter((order) => order.fund === box.id);

  return <main className="box-page colored-box" style={boxStyle(box.color)}>
    <Link to="/" className="box-back"><ArrowLeft size={15}/> Back to overview</Link>
    <section className="box-page-heading">
      <div className="box-title"><div className="fund-icon">{logoFor(box.id)}</div><div><span className="box-eyebrow">{box.subtitle}</span><h1>{box.name}</h1></div></div>
      <button className="manager-action" onClick={openSettings}><Settings size={14}/> Customize box</button>
    </section>
    <div className="box-page-status"><span className="box-order-label"><i/>{box.name}</span><button className="box-status-switch" role="switch" aria-label={`${box.name} active`} aria-checked={box.active} onClick={() => setFunds((previous) => updateBox(previous, box.id, { active: !box.active }))}><span/>{box.active ? "Active" : "Inactive"}</button></div>
    <section className="box-summary" aria-label="Box summary"><div><span>Available balance</span><strong>{money(box.balance)} <small>SP</small></strong></div><div><span>Total orders</span><strong>{box.orders}</strong></div><div><span>Balance growth</span><strong>{box.percentage}<small>%</small></strong></div></section>
    <section className="box-orders-section"><div className="section-heading"><h2>Orders <span>{orders.length}</span></h2><button className="manager-action" disabled={!box.active} onClick={openDispatch}><Truck size={15}/> Open Dispatch</button></div>
      {!box.active && <p className="box-muted">This box is inactive. Activate it to open Dispatch.</p>}
      {orders.length === 0 ? <div className="empty-state"><strong>No orders yet</strong><p>Orders belonging to {box.name} will appear here, marked with its color and name.</p></div> : <div className="box-orders">{orders.map((order) => <article className="box-order" key={order.id}><span className="box-order-label"><i/>{box.name}</span><div><strong>{order.id} · {order.customer}</strong><p>{order.product} · {order.items} items</p></div><b>{money(order.amount)} SP</b></article>)}</div>}
    </section>
    <section className="activity-section"><div className="section-heading"><h2>Box activity</h2></div><div className="empty-state"><strong>No activity yet</strong><p>This box's activity will appear here.</p></div></section>
    <p className="demo-notice box-preview-note">Preview only. Settings reset on refresh; order entry and permanent saving are not connected yet.</p>
  </main>;
}