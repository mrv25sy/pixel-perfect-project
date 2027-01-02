import { Link } from "@tanstack/react-router";
import { createContext, useContext, useEffect, useState, type ReactNode, type CSSProperties, type Dispatch, type SetStateAction } from "react";
import { ArrowRight, ArrowUpRight, Box, Check, CarTaxiFront, Layers, Gem, ShoppingBag, Wallet, Star, Package, Plus, Settings, Trash2, Truck } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { mockOrders, splitTripCost } from "@/lib/dispatch";
import { addBox, boxIcons, initialBoxes, removeBox, updateBox, type BoxIcon, type FundBox } from "@/lib/boxes";

export const money = (value: number) => value.toLocaleString("en-US");
const iconComponents = { package: Package, layers: Layers, gem: Gem, shopping: ShoppingBag, wallet: Wallet, star: Star };
function BoxSymbol({ icon }: { icon: BoxIcon }) {
  const Icon = iconComponents[icon];
  return <Icon size={22} aria-hidden="true"/>;
}

export function Sparkline({ id }: { id: string }) {
  return <svg className="sparkline" viewBox="0 0 450 130" preserveAspectRatio="none" aria-label="No balance history yet" role="img"><path d="M0 104 L450 104" fill="none" stroke="var(--border)" strokeWidth="1.5" strokeDasharray="5 6" vectorEffect="non-scaling-stroke" /></svg>;
}

type WorkspaceValue = { funds: FundBox[]; setFunds: Dispatch<SetStateAction<FundBox[]>>; logoFor: (id: string, small?: boolean) => ReactNode; openSettings: () => void; openDispatch: () => void };
const WorkspaceContext = createContext<WorkspaceValue | null>(null);
export function useBoxWorkspace() {
  const value = useContext(WorkspaceContext);
  if (!value) throw new Error("Box workspace is unavailable");
  return value;
}
export const boxStyle = (color: string) => ({ "--box-color": color }) as CSSProperties;
export function BoxWorkspace({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [dispatchOpen, setDispatchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [funds, setFunds] = useState(initialBoxes);
  const [newBoxName, setNewBoxName] = useState("");
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [logos, setLogos] = useState<Record<string, string>>({});
  const [logoError, setLogoError] = useState("");
  const [logoLoading, setLogoLoading] = useState(false);
  function logoFor(id: string, small = false) {
    return logos[id] ? <img className={small ? "custom-logo small" : "custom-logo"} src={logos[id]} alt="" width={46} height={46}/> : <BoxSymbol icon={funds.find((box) => box.id === id)?.icon ?? "package"}/>;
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
  const validCost = Number.isSafeInteger(Number(tripCost)) && Number(tripCost) > 0;
  function openDispatch() { setSelected([]); setTripCost(""); setTicketCreated(false); setDispatchOpen(true); }

  return <WorkspaceContext.Provider value={{ funds, setFunds, logoFor, openSettings: () => setSettingsOpen(true), openDispatch }}>
    <div className="dashboard-shell"><div className="main-wrap">
      <header className="topbar"><Link className="brand" to="/" aria-label="VICE home"><span>VICE<span className="brand-dot">®</span></span></Link><div className="top-actions"><button className="settings-button" onClick={() => setSettingsOpen(true)} aria-label="Open Settings"><Settings size={17}/></button></div></header>
      {children}
    </div>
    {ready && <span className="sr-only" data-testid="dashboard-ready">Dashboard ready</span>}
    <Dialog open={dispatchOpen} onOpenChange={setDispatchOpen}><DialogContent className="vice-dialog"><DialogHeader><div className="dialog-eyebrow"><CarTaxiFront size={16}/> ON THE MOVE</div><DialogTitle>Dispatch Ticket</DialogTitle><DialogDescription>Select orders and enter a trip cost. Each box pays for its share of the items.</DialogDescription></DialogHeader>{ticketCreated ? <div className="ticket-success"><span><Check size={28}/></span><h3>Ticket preview created</h3><p>{selected.length} orders · {split.totalItems} items · {money(Number(tripCost))} SP</p><p className="demo-notice">This is a demo ticket; no orders have been dispatched or saved.</p><button className="primary-button" onClick={() => setDispatchOpen(false)}>Back to overview <ArrowRight size={16}/></button></div> : <><div className="ticket-legend">{funds.map((box) => <span key={box.id} style={{ color: box.color }}><i/>{box.name}</span>)}</div><div className="dispatch-orders">{mockOrders.length === 0 && <div className="empty-state"><strong>No orders ready for dispatch</strong><p>There are no orders to select yet.</p></div>}{mockOrders.map((order) => <label key={order.id} style={{ borderLeftColor: funds.find((box) => box.id === order.fund)?.color }} className={`dispatch-order ${order.fund} ${selected.includes(order.id) ? "selected" : ""}`}><input type="checkbox" aria-label={`Select ${order.id}`} checked={selected.includes(order.id)} onChange={() => setSelected((previous) => previous.includes(order.id) ? previous.filter((id) => id !== order.id) : [...previous, order.id])}/><span><strong>{order.id} <span>{order.customer}</span></strong><small>{order.product}</small><small style={{ color: funds.find((box) => box.id === order.fund)?.color }}>{funds.find((box) => box.id === order.fund)?.name ?? "Unknown box"}</small></span><b>{order.items} {order.items === 1 ? "item" : "items"}</b></label>)}</div><label className="trip-label" htmlFor="trip-cost">Trip cost <span>SP</span></label><input id="trip-cost" className="trip-input" inputMode="numeric" type="number" min="1" step="1" placeholder="e.g. 9,000" value={tripCost} onChange={(event) => setTripCost(event.target.value)}/><div className="split-summary" aria-live="polite"><div><span>Vice Box share</span><strong>{money(split.vice)} SP</strong></div><div><span>Vice x Bahaa share</span><strong>{money(split.bahaa)} SP</strong></div><p>{split.totalItems} items selected · Split by item count</p></div><button className="primary-button" disabled={!selected.length || !validCost} onClick={() => setTicketCreated(true)}>Create ticket preview <ArrowRight size={16}/></button><span className="demo-notice">Preview only. Nothing is saved or sent.</span></>}</DialogContent></Dialog>
    <Dialog open={settingsOpen} onOpenChange={(open) => { setSettingsOpen(open); setRemoveId(null); }}><DialogContent className="vice-dialog box-manager"><DialogHeader><div className="dialog-eyebrow"><Box size={16}/> YOUR BOXES</div><DialogTitle>Settings</DialogTitle><DialogDescription>Customize your boxes, add new ones, and manage their status.</DialogDescription></DialogHeader>
      <form className="add-box-form" onSubmit={(event) => { event.preventDefault(); if (!newBoxName.trim()) return; setFunds((previous) => addBox(previous, crypto.randomUUID(), newBoxName)); setNewBoxName(""); }}>
        <label htmlFor="new-box-name">New box name</label><div><input id="new-box-name" className="trip-input" placeholder="Name your box" maxLength={60} value={newBoxName} onChange={(event) => setNewBoxName(event.target.value)}/><button className="manager-action" type="submit" disabled={!newBoxName.trim()}><Plus size={15}/> Add box</button></div>
      </form>
      <div className="logo-settings">{funds.length === 0 && <p className="logo-hint">No boxes. Add your first one above.</p>}{funds.map((item) => <section className="box-setting colored-box" style={boxStyle(item.color)} key={item.id} aria-label={`Manage ${item.name}`}>
        <div className="box-setting-heading"><div className={`logo-preview fund-icon ${item.id}`}>{logoFor(item.id)}</div><strong>{item.name}</strong><button type="button" role="switch" aria-label={`${item.name} active`} aria-checked={item.active} className="box-status-switch" onClick={() => setFunds((previous) => updateBox(previous, item.id, { active: !item.active }))}><span/>{item.active ? "Active" : "Inactive"}</button></div>
        <div className="box-color-setting"><label htmlFor={`color-${item.id}`}>Box color</label><input id={`color-${item.id}`} type="color" aria-label={`${item.name} color`} value={item.color} onChange={(event) => setFunds((previous) => updateBox(previous, item.id, { color: event.target.value }))}/><span>{item.color.toUpperCase()}</span><span className="box-color-hint">Used on this box and its orders</span></div>
        <div className="icon-options" role="group" aria-label={`${item.name} icon`}>{boxIcons.map((icon) => <button type="button" key={icon} aria-label={`Use ${icon} icon for ${item.name}`} aria-pressed={item.icon === icon && !logos[item.id]} onClick={() => { setFunds((previous) => updateBox(previous, item.id, { icon })); setLogos((previous) => { const next = { ...previous }; delete next[item.id]; return next; }); }}><BoxSymbol icon={icon}/></button>)}</div>
        <div className="box-setting-actions"><label className="logo-upload">Upload icon<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" aria-label={`Change ${item.name} icon`} disabled={logoLoading} onChange={(event) => { void changeLogo(item.id, event.target.files?.[0]); event.target.value = ""; }}/></label><button className="remove-box" type="button" onClick={() => setRemoveId(item.id)} aria-label={`Remove ${item.name}`}><Trash2 size={13}/> Remove box</button></div>
        {removeId === item.id && <div className="remove-confirmation"><p>Remove {item.name}?</p><span>This removes the box from this preview.</span><div><button type="button" className="remove-box" aria-label={`Confirm remove ${item.name}`} onClick={() => { setFunds((previous) => removeBox(previous, item.id)); setLogos((previous) => { const next = { ...previous }; delete next[item.id]; return next; }); setRemoveId(null); }}>Yes, remove</button><button className="manager-action" type="button" onClick={() => setRemoveId(null)}>Cancel</button></div></div>}
      </section>)}</div>
      <p className="logo-hint">Uploaded icons: PNG, JPG, WebP or GIF · Up to 5 MB.</p><p className="demo-notice">Preview only. Box changes reset when you refresh.</p>{logoLoading && <p role="status" className="logo-hint">Opening image…</p>}{logoError && <p role="alert" className="logo-error">{logoError}</p>}<button className="primary-button" onClick={() => setSettingsOpen(false)} disabled={logoLoading}>Done <Check size={16}/></button>
    </DialogContent></Dialog>
    </div>
  </WorkspaceContext.Provider>;
}
