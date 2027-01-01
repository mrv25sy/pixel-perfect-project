import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowRight, ArrowUpRight, Box, Check, ChevronDown, CarTaxiFront, LayoutDashboard, Plus, Settings, Truck } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { mockOrders, splitTripCost } from "@/lib/dispatch";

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

const money = (value: number) => value.toLocaleString("en-US");
const funds = [
  { id: "vice", name: "Vice Box", subtitle: "Main Box", balance: 245200, growth: "42,300", percentage: "20.9", orders: 128 },
  { id: "bahaa", name: "Vice x Bahaa Box", subtitle: "Secondary Box", balance: 182500, growth: "28,750", percentage: "18.7", orders: 97 },
] as const;

function Mark({ small = false }: { small?: boolean }) {
  return <svg className={small ? "vice-mark small" : "vice-mark"} viewBox="0 0 50 42" fill="none" aria-hidden="true"><path d="M0 2H15L25 23L35 2H50L29 40H21L0 2Z" fill="currentColor" /><path d="M25 23L35 2H50L30 14Z" fill="var(--primary-highlight)" /></svg>;
}

function Sparkline({ id }: { id: string }) {
  const path = id === "vice" ? "M0 108 C35 101 53 92 82 89 S128 75 155 76 S193 57 222 54 S274 47 304 39 S338 19 370 17 S412 8 450 2" : "M0 108 C35 102 54 90 86 88 S123 83 151 80 S190 61 220 57 S270 49 300 42 S335 20 367 17 S410 7 450 2";
  return <svg className="sparkline" viewBox="0 0 450 130" preserveAspectRatio="none" aria-label="Balance trending upward" role="img"><defs><linearGradient id={`fill-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--success)" stopOpacity=".2"/><stop offset="100%" stopColor="var(--success)" stopOpacity="0"/></linearGradient></defs><path d={`${path} L450 130 L0 130Z`} fill={`url(#fill-${id})`}/><path d={path} fill="none" stroke="var(--success)" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>;
}

function Index() {
  const [ready, setReady] = useState(false);
  const [dispatchOpen, setDispatchOpen] = useState(false);
  const [activeFund, setActiveFund] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [logos, setLogos] = useState<Record<string, string>>({});
  const [logoError, setLogoError] = useState("");
  const [logoLoading, setLogoLoading] = useState(false);
  function logoFor(id: string, small = false) {
    return logos[id] ? <img className={small ? "custom-logo small" : "custom-logo"} src={logos[id]} alt="" width={46} height={46}/> : <Mark small={small}/>;
  }
  async function changeLogo(id: string, file: File | undefined) {
    if (!file) return;
    setLogoError("");
    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setLogoError("Choose a PNG, JPG, WebP or GIF image under 5 MB."); return;
    }
    setLogoLoading(true);
    const url = URL.createObjectURL(file);
    try {
      const image = new Image(); image.src = url; await image.decode();
      const reader = new FileReader();
      const data = await new Promise<string>((resolve, reject) => {
        reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Unreadable image"));
        reader.onerror = () => reject(new Error("Unreadable image"));
        reader.readAsDataURL(file);
      });
      setLogos((previous) => ({ ...previous, [id]: data }));
    } catch { setLogoError("This image could not be opened. Please choose another image."); }
    finally { URL.revokeObjectURL(url); setLogoLoading(false); }
  }
  const [selected, setSelected] = useState<string[]>([]);
  const [tripCost, setTripCost] = useState("");
  const [ticketCreated, setTicketCreated] = useState(false);
  useEffect(() => setReady(true), []);
  const chosenOrders = mockOrders.filter((order) => selected.includes(order.id));
  const split = splitTripCost(chosenOrders, Number(tripCost));
  const fund = funds.find((item) => item.id === activeFund);
  const validCost = Number.isSafeInteger(Number(tripCost)) && Number(tripCost) > 0;
  function openDispatch() { setTicketCreated(false); setDispatchOpen(true); }

  return <div className="dashboard-shell">
    <aside className="sidebar">
      <a className="brand" href="#overview" aria-label="VICE home">{logoFor("workspace")}<span>VICE<span className="brand-dot">®</span></span></a>
      <div className="workspace-label">WORKSPACE</div>
      <nav aria-label="Main navigation">
        <a className="nav-item active" href="#overview"><LayoutDashboard size={18}/><span>Overview</span><span className="nav-active-dot"/></a>
        <a className="nav-item" href="#funds"><Box size={18}/><span>Your funds</span><span className="nav-count">02</span></a>
      </nav>
      <div className="sidebar-bottom"><button className="nav-item settings-nav" onClick={() => setSettingsOpen(true)}><Settings size={18}/><span>Settings</span></button><div className="profile"><div className="avatar">A</div><div><strong>Ahmad</strong><span>Workspace owner</span></div><span className="profile-dot"/></div></div>
    </aside>
    <div className="main-wrap">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>Overview</strong></div><div className="top-actions"><button className="settings-button" onClick={() => setSettingsOpen(true)} aria-label="Open Settings"><Settings size={17}/></button><div className="mobile-avatar">A</div></div></header>
      <main id="overview">
        <div className="page-heading"><div><div className="eyebrow"><span/> THE BIG PICTURE</div><h1>Your business.<br className="mobile-break"/> In perspective.</h1></div><span className="live-label"><span/> All systems looking good</span></div>
        <section className="hero" aria-label="Business balance"><div className="hero-topline"><span>Total balance</span><span className="currency-chip">SP <ChevronDown size={12}/></span></div><div className="hero-number">680,000 <span>SP</span></div><div className="hero-bottom"><div className="profit"><ArrowUpRight size={19}/> Profit: <strong>345,600 SP</strong></div><span className="currency-description">SYP <span>Syrian Pound</span></span></div><div className="hero-orbit" aria-hidden="true"/><span className="hero-note">A little progress. Every day.</span></section>
        <section className="funds-section" id="funds"><div className="section-heading"><h2>Your funds <span>02</span></h2><span>Two boxes. One vision.</span></div><div className="fund-grid">{funds.map((item) => <div key={item.id} className={`fund-column ${item.id}`}><button className={`fund-card ${item.id === "bahaa" ? "compact-fund" : ""}`} onClick={() => setActiveFund(item.id)} aria-label={`Open ${item.name}`}><div className="fund-card-heading"><div className={`fund-icon ${item.id}`}>{logoFor(item.id, true)}</div><div className="fund-name"><h3>{item.name}</h3><span>{item.subtitle}</span></div><span className="fund-arrow"><ArrowUpRight size={20}/></span></div><div className="fund-balance">{money(item.balance)} <span>SP</span></div><div className="fund-growth"><ArrowUpRight size={15}/> +{item.growth} SP <span>(+{item.percentage}%)</span></div><Sparkline id={item.id}/><div className="fund-footer"><span><Box size={15}/>{item.orders} orders</span><span className="active-status"><i/>Active</span></div></button>{item.id === "bahaa" && <button className="dispatch-card" onClick={openDispatch}><span className="taxi-icon"><CarTaxiFront size={24}/></span><span className="dispatch-card-copy"><strong>Dispatch</strong><small>Plan your next trip</small></span><Plus size={18}/></button>}</div>)}</div></section>
        <section className="activity-section"><div className="section-heading"><h2>Latest activity</h2><span className="sample-label">Preview data</span></div><div className="activity-list">{[
          { name: "Order payment received", detail: "VC-1028 · Omar Khalil", box: "Vice Box", amount: "+48,000", time: "12 minutes ago", color: "vice" },
          { name: "Order payment received", detail: "VB-0971 · Yara Hassan", box: "Vice x Bahaa", amount: "+65,000", time: "38 minutes ago", color: "bahaa" },
          { name: "Packaging expense", detail: "Premium mailers · 50 units", box: "Vice Box", amount: "−12,500", time: "2 hours ago", color: "vice" },
        ].map((activity) => <div className="activity-row" key={activity.detail}><span className={`activity-icon ${activity.amount.startsWith("+") ? "income" : "expense"}`}>{activity.amount.startsWith("+") ? <ArrowDownLeft size={18}/> : <ArrowUpRight size={18}/>}</span><div className="activity-info"><strong>{activity.name}</strong><span>{activity.detail}</span></div><span className={`box-tag ${activity.color}`}><i/>{activity.box}</span><div className="activity-amount"><strong>{activity.amount} <span>SP</span></strong><span>{activity.time}</span></div></div>)}</div></section>

      </main>
    </div>
    {ready && <span className="sr-only" data-testid="dashboard-ready">Dashboard ready</span>}
    <Dialog open={dispatchOpen} onOpenChange={setDispatchOpen}><DialogContent className="vice-dialog"><DialogHeader><div className="dialog-eyebrow"><CarTaxiFront size={16}/> ON THE MOVE</div><DialogTitle>Dispatch Ticket</DialogTitle><DialogDescription>Select orders and enter a trip cost. Each box pays for its share of the items.</DialogDescription></DialogHeader>{ticketCreated ? <div className="ticket-success"><span><Check size={28}/></span><h3>Ticket preview created</h3><p>{selected.length} orders · {split.totalItems} items · {money(Number(tripCost))} SP</p><p className="demo-notice">This is a demo ticket; no orders have been dispatched or saved.</p><button className="primary-button" onClick={() => setDispatchOpen(false)}>Back to overview <ArrowRight size={16}/></button></div> : <><div className="ticket-legend"><span className="vice"><i/> Vice Box</span><span className="bahaa"><i/> Vice x Bahaa Box</span></div><div className="dispatch-orders">{mockOrders.map((order) => <label key={order.id} className={`dispatch-order ${order.fund} ${selected.includes(order.id) ? "selected" : ""}`}><input type="checkbox" aria-label={`Select ${order.id}`} checked={selected.includes(order.id)} onChange={() => setSelected((previous) => previous.includes(order.id) ? previous.filter((id) => id !== order.id) : [...previous, order.id])}/><span><strong>{order.id} <span>{order.customer}</span></strong><small>{order.product}</small></span><b>{order.items} {order.items === 1 ? "item" : "items"}</b></label>)}</div><label className="trip-label" htmlFor="trip-cost">Trip cost <span>SP</span></label><input id="trip-cost" className="trip-input" inputMode="numeric" type="number" min="1" step="1" placeholder="e.g. 9,000" value={tripCost} onChange={(event) => setTripCost(event.target.value)}/><div className="split-summary" aria-live="polite"><div><span>Vice Box share</span><strong>{money(split.vice)} SP</strong></div><div><span>Vice x Bahaa share</span><strong>{money(split.bahaa)} SP</strong></div><p>{split.totalItems} items selected · Split by item count</p></div><button className="primary-button" disabled={!selected.length || !validCost} onClick={() => setTicketCreated(true)}>Create ticket preview <ArrowRight size={16}/></button><span className="demo-notice">Preview only. Nothing is saved or sent.</span></>}</DialogContent></Dialog>
    <Dialog open={!!fund} onOpenChange={(open) => { if (!open) setActiveFund(null); }}><DialogContent className="vice-dialog">{fund && <><DialogHeader><div className="dialog-eyebrow"><Box size={16}/>{fund.subtitle}</div><DialogTitle>{fund.name}</DialogTitle><DialogDescription>A closer look at your fund. Sample balances and orders.</DialogDescription></DialogHeader><div className="detail-balance">{money(fund.balance)} <span>SP</span><small>Available balance</small></div><Sparkline id={`${fund.id}-detail`}/><div className="detail-stats"><div><strong>{fund.orders}</strong><span>Total orders</span></div><div><strong className="text-success">+{fund.percentage}%</strong><span>Balance growth</span></div></div><h3 className="detail-orders-title">Ready for dispatch</h3>{mockOrders.filter((order) => order.fund === fund.id).map((order) => <div className="detail-order" key={order.id}><div><strong>{order.id} · {order.customer}</strong><span>{order.product} · {order.items} items</span></div><b>{money(order.amount)} SP</b></div>)}<button className="primary-button" onClick={() => { setActiveFund(null); openDispatch(); }}>Open Dispatch <Truck size={16}/></button></>}</DialogContent></Dialog>
    <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}><DialogContent className="vice-dialog"><DialogHeader><div className="dialog-eyebrow"><Settings size={16}/> MAKE IT YOURS</div><DialogTitle>Settings</DialogTitle><DialogDescription>Change your workspace and box logos. Images stay in this preview until you refresh; nothing is uploaded or permanently saved.</DialogDescription></DialogHeader><div className="logo-settings">{[{ id: "workspace", name: "Workspace" }, ...funds].map((item) => <div className="logo-setting" key={item.id}><div className="logo-preview">{logoFor(item.id)}</div><div className="logo-setting-content"><strong>{item.name} logo</strong><label className="logo-upload">Change image<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" aria-label={`Change ${item.name} logo`} disabled={logoLoading} onChange={(event) => { void changeLogo(item.id, event.target.files?.[0]); event.target.value = ""; }}/></label><button className="logo-reset" disabled={!logos[item.id] || logoLoading} onClick={() => { setLogos((previous) => { const next = { ...previous }; delete next[item.id]; return next; }); setLogoError(""); }} aria-label={`Reset ${item.name} logo`}>Reset to default</button></div></div>)}</div><p className="logo-hint">PNG, JPG, WebP or GIF · Up to 5 MB · Square images look best</p>{logoLoading && <p role="status" className="logo-hint">Opening image…</p>}{logoError && <p role="alert" className="logo-error">{logoError}</p>}<button className="primary-button" onClick={() => setSettingsOpen(false)} disabled={logoLoading}>Done <Check size={16}/></button></DialogContent></Dialog>
  </div>;
}
