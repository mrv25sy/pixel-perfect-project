import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Box, CarTaxiFront, Plus } from "lucide-react";
import { boxStyle, money, Sparkline, useBoxWorkspace } from "@/components/box-workspace";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "VICE — The overview" },
    { name: "description", content: "Your streetwear business, in perspective. Explore VICE funds, balances and dispatch." },
    { property: "og:title", content: "VICE — The overview" },
    { property: "og:description", content: "Your streetwear business, in perspective." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

function Index() {
  const { funds, logoFor, openSettings, openDispatch } = useBoxWorkspace();
  return (
      <main id="overview">
        <section className="welcome-overview" aria-label="Business overview">
          <h1>Welcome to <em>VICE.</em></h1>
          <p className="revenue-label">VICE revenue is</p>
          <div className="revenue-value">0 <span>SP</span></div>
          <p className="profit-line">0 SP <span>profit</span></p>
        </section>
        <section className="funds-section" id="funds"><div className="section-heading"><h2>Your funds <span>{String(funds.length).padStart(2, "0")}</span></h2></div><div className="fund-grid">{funds.length === 0 && <div className="empty-state no-boxes"><strong>No boxes yet</strong><p>Add a box in Settings to get started.</p><button className="manager-action" onClick={() => openSettings()}>Add your first box <Plus size={14}/></button></div>}{funds.map((item) => <div key={item.id} className={`fund-column colored-box ${item.id}`} style={boxStyle(item.color)}><Link to="/boxes/$boxId" params={{ boxId: item.id }} className={`fund-card ${item.id === "bahaa" ? "compact-fund" : ""} ${item.active ? "" : "inactive-fund"}`} aria-label={`Open ${item.name}`}><div className="fund-card-heading"><div className={`fund-icon ${item.id}`}>{logoFor(item.id, true)}</div><div className="fund-name"><h3>{item.name}</h3><span>{item.subtitle}</span></div><span className="fund-arrow"><ArrowUpRight size={20}/></span></div><div className="fund-balance">{money(item.balance)} <span>SP</span></div><div className="fund-growth empty-growth"><ArrowUpRight size={15}/> +{item.growth} SP <span>({item.percentage}%)</span></div><Sparkline id={item.id}/><div className="fund-footer"><span><Box size={15}/>{item.orders} orders</span><span className={`active-status ${item.active ? "" : "inactive-status"}`}><i/>{item.active ? "Active" : "Inactive"}</span></div></Link>{item.id === "bahaa" && item.active && <button className="dispatch-card" onClick={openDispatch}><span className="taxi-icon"><CarTaxiFront size={24}/></span><span className="dispatch-card-copy"><strong>Dispatch</strong><small>Plan your next trip</small></span><Plus size={18}/></button>}</div>)}</div></section>
        <section className="activity-section"><div className="section-heading"><h2>Latest activity</h2></div><div className="empty-state"><strong>No activity yet</strong><p>Your business activity will appear here.</p></div></section>

      </main>
  );
}
