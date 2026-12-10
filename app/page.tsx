"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Bell, CalendarDays, Check, ChevronDown,
  CircleDollarSign, ClipboardList, Download, Ellipsis, FileBarChart, Fuel, LayoutDashboard,
  Menu, Plus, Search, Settings2, Truck, Users, Wallet, X,
} from "lucide-react";

type Trip = {
  id: string; date: string; customer: string; route: string; vehicle: string;
  driver: string; fare: number; driverRate: number; advance: number; status: "Paid" | "Pending" | "Partial";
};
type Section = "Overview" | "Trips" | "Fleet & drivers" | "Fare rates" | "Reports";

const seedTrips: Trip[] = [
  { id: "MM-2606-024", date: "2026-06-22", customer: "Pepsi Distribution", route: "Chattogram → Cumilla", vehicle: "CTG-TA-11-0064", driver: "Abdul Karim", fare: 9200, driverRate: 7000, advance: 9200, status: "Paid" },
  { id: "MM-2606-023", date: "2026-06-19", customer: "Berger Paints", route: "Chattogram → Feni", vehicle: "CTG-TA-15-0095", driver: "Rahim Uddin", fare: 6800, driverRate: 5000, advance: 4000, status: "Partial" },
  { id: "MM-2606-022", date: "2026-06-15", customer: "Coca-Cola Beverages", route: "Chattogram → Cox's Bazar", vehicle: "CTG-TA-11-0016", driver: "Jamal Hossain", fare: 12193, driverRate: 9000, advance: 12193, status: "Paid" },
  { id: "MM-2605-021", date: "2026-05-28", customer: "Kodomtoli Traders", route: "Chattogram → Rangamati", vehicle: "CTG-TA-51-0018", driver: "Mizanur Rahman", fare: 7600, driverRate: 5500, advance: 3000, status: "Partial" },
  { id: "MM-2605-020", date: "2026-05-17", customer: "C&B Logistics", route: "Chattogram → Khagrachari", vehicle: "CTG-TA-11-0064", driver: "Abdul Karim", fare: 10750, driverRate: 8000, advance: 10750, status: "Paid" },
  { id: "MM-2604-019", date: "2026-04-26", customer: "Pepsi Distribution", route: "Chattogram → Feni", vehicle: "CTG-TA-15-0095", driver: "Rahim Uddin", fare: 6800, driverRate: 5000, advance: 2500, status: "Partial" },
  { id: "MM-2603-018", date: "2026-03-11", customer: "Berger Paints", route: "Chattogram → Dhaka", vehicle: "CTG-TA-11-0016", driver: "Jamal Hossain", fare: 34000, driverRate: 27000, advance: 17000, status: "Partial" },
  { id: "MM-2602-017", date: "2026-02-09", customer: "C&B Logistics", route: "Chattogram → Cumilla", vehicle: "CTG-TA-51-0018", driver: "Mizanur Rahman", fare: 9200, driverRate: 7000, advance: 9200, status: "Paid" },
  { id: "MM-2512-016", date: "2025-12-03", customer: "Coca-Cola Beverages", route: "Chattogram → Cox's Bazar", vehicle: "CTG-TA-11-0064", driver: "Abdul Karim", fare: 12193, driverRate: 9000, advance: 7000, status: "Partial" },
  { id: "MM-2508-015", date: "2025-08-14", customer: "Pepsi Distribution", route: "Chattogram → Feni", vehicle: "CTG-TA-15-0095", driver: "Rahim Uddin", fare: 6800, driverRate: 5000, advance: 6800, status: "Paid" },
  { id: "MM-2504-014", date: "2025-04-05", customer: "Berger Paints", route: "Chattogram → Khagrachari", vehicle: "CTG-TA-11-0016", driver: "Jamal Hossain", fare: 10750, driverRate: 8000, advance: 6800, status: "Partial" },
  { id: "MM-2409-009", date: "2024-09-04", customer: "Kodomtoli Traders", route: "Chattogram → Rangamati", vehicle: "CTG-TA-51-0018", driver: "Mizanur Rahman", fare: 7600, driverRate: 5500, advance: 4500, status: "Partial" },
  { id: "MM-2405-006", date: "2024-05-21", customer: "C&B Logistics", route: "Chattogram → Cumilla", vehicle: "CTG-TA-11-0064", driver: "Abdul Karim", fare: 9200, driverRate: 7000, advance: 7000, status: "Partial" },
  { id: "MM-2402-002", date: "2024-02-12", customer: "Pepsi Distribution", route: "Chattogram → Feni", vehicle: "CTG-TA-15-0095", driver: "Rahim Uddin", fare: 6800, driverRate: 5000, advance: 5000, status: "Partial" },
];

const nav: { name: Section; icon: typeof LayoutDashboard }[] = [
  { name: "Overview", icon: LayoutDashboard }, { name: "Trips", icon: ClipboardList },
  { name: "Fleet & drivers", icon: Truck }, { name: "Fare rates", icon: ArrowLeftRight }, { name: "Reports", icon: FileBarChart },
];
const money = (value: number) => `৳${Math.round(value).toLocaleString("en-BD")}`;
const dateLabel = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

export default function Home() {
  const [trips, setTrips] = useState<Trip[]>(seedTrips);
  const [section, setSection] = useState<Section>("Overview");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All status");
  const [showModal, setShowModal] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("mostafa-fare-desk-trips");
    if (saved) { try { setTrips(JSON.parse(saved) as Trip[]); } catch { localStorage.removeItem("mostafa-fare-desk-trips"); } }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem("mostafa-fare-desk-trips", JSON.stringify(trips)); }, [trips, ready]);

  const filtered = useMemo(() => trips.filter((trip) => {
    const text = `${trip.id} ${trip.customer} ${trip.route} ${trip.vehicle} ${trip.driver}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (statusFilter === "All status" || trip.status === statusFilter);
  }), [trips, query, statusFilter]);
  const totals = useMemo(() => trips.reduce((acc, trip) => ({
    revenue: acc.revenue + trip.fare, collected: acc.collected + trip.advance,
    due: acc.due + Math.max(trip.fare - trip.advance, 0), margin: acc.margin + trip.fare - trip.driverRate,
  }), { revenue: 0, collected: 0, due: 0, margin: 0 }), [trips]);

  function addTrip(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const fare = Number(form.get("fare")); const advance = Number(form.get("advance") || 0);
    const date = String(form.get("date"));
    const trip: Trip = {
      id: `MM-${date.slice(2, 4)}${date.slice(5, 7)}-${String(Date.now()).slice(-3)}`,
      date, customer: String(form.get("customer")), route: `Chattogram → ${String(form.get("destination"))}`,
      vehicle: String(form.get("vehicle")), driver: String(form.get("driver")), fare,
      driverRate: Number(form.get("driverRate")), advance,
      status: advance >= fare ? "Paid" : advance > 0 ? "Partial" : "Pending",
    };
    setTrips((current) => [trip, ...current]); setShowModal(false); setSection("Trips");
  }
  function exportCsv() {
    const rows = [["Trip ID", "Date", "Customer", "Route", "Vehicle", "Driver", "Fare BDT", "Driver rate BDT", "Advance BDT", "Due BDT", "Status"], ...filtered.map((t) => [t.id, t.date, t.customer, t.route, t.vehicle, t.driver, t.fare, t.driverRate, t.advance, Math.max(t.fare - t.advance, 0), t.status])];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); link.download = "mostafa-transport-trips.csv"; link.click(); URL.revokeObjectURL(link.href);
  }

  return <main className="app-shell">
    <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Truck size={20} strokeWidth={2.2} /></div><div><strong>Mostafa Motors</strong><span>& Transport</span></div><button className="mobile-close icon-button" onClick={() => setSidebarOpen(false)} aria-label="Close menu"><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="nav-list">{nav.map(({ name, icon: Icon }) => <button key={name} onClick={() => { setSection(name); setSidebarOpen(false); }} className={`nav-item ${section === name ? "active" : ""}`}><Icon size={18}/><span>{name}</span>{name === "Trips" && <small>{trips.length}</small>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="support-card"><div className="support-icon"><Fuel size={18}/></div><strong>Keep your fleet moving</strong><p>Rates and trip records, all in one place.</p><button onClick={() => setSection("Fare rates")}>Manage fare rates <span>→</span></button></div><button className="nav-item settings-item" onClick={() => alert("Settings preview — user accounts and company preferences will be added with database authentication.")}><Settings2 size={18}/><span>Settings</span></button><div className="profile"><div className="avatar">MM</div><div className="profile-copy"><strong>Mostafa Motors</strong><span>Administrator</span></div><Ellipsis size={19} className="muted-icon"/></div></div>
    </aside>
    {sidebarOpen && <button className="scrim" onClick={() => setSidebarOpen(false)} aria-label="Close navigation"/>}
    <section className="main-area">
      <header className="topbar"><div className="top-left"><button className="mobile-menu icon-button" aria-label="Open menu" onClick={() => setSidebarOpen(true)}><Menu size={20}/></button><span className="crumb">Workspace</span><span className="crumb-slash">/</span><strong>{section}</strong></div><div className="top-actions"><span className="date-chip"><CalendarDays size={15}/> All time</span><button className="icon-button notification" aria-label="Notifications"><Bell size={18}/><i/></button><div className="top-avatar">MM</div></div></header>
      <div className="page-content">
        <div className="page-heading"><div><div className="eyebrow">MOSTAFA MOTORS & TRANSPORT</div><h1>{section === "Overview" ? "Fare desk overview" : section}</h1><p>{section === "Overview" ? "Your transport operations at a glance." : section === "Trips" ? "Track customer fares, driver rates, and payment status." : `Manage your ${section.toLowerCase()} across all periods.`}</p></div><button className="primary-button" onClick={() => setShowModal(true)}><Plus size={17}/> New trip</button></div>
        {section === "Overview" && <>
          <div className="metric-grid">
            <Metric icon={<CircleDollarSign size={19}/>} label="Total fare value" value={money(totals.revenue)} note="Across all recorded trips" tone="blue" trend="↑ 12.8%"/>
            <Metric icon={<Wallet size={19}/>} label="Collected" value={money(totals.collected)} note="Customer advances & receipts" tone="green" trend={`${Math.round(totals.collected / Math.max(totals.revenue, 1) * 100)}% of fares`}/>
            <Metric icon={<ArrowDownLeft size={19}/>} label="Outstanding due" value={money(totals.due)} note="Balance yet to collect" tone="amber" trend={`${trips.filter(t => t.fare > t.advance).length} open trips`}/>
            <Metric icon={<ArrowUpRight size={19}/>} label="Gross margin" value={money(totals.margin)} note="Fare less driver rates" tone="violet" trend="Before expenses"/>
          </div>
          <div className="dashboard-grid"><section className="panel revenue-panel"><div className="panel-heading"><div><h2>Fare performance</h2><p>Monthly customer fare value · BDT</p></div><button className="select-chip" onClick={() => setSection("Reports")}>All time <ChevronDown size={14}/></button></div><FareChart trips={trips}/></section><section className="panel due-panel"><div className="panel-heading"><div><h2>Outstanding balances</h2><p>Trips that still need collection</p></div><span className="tiny-count">{trips.filter(t => t.fare > t.advance).length}</span></div><div className="due-highlight"><div className="due-ring"><Wallet size={19}/></div><div><span>Total outstanding</span><strong>{money(totals.due)}</strong></div></div><div className="due-list">{trips.filter(t => t.fare > t.advance).slice(0, 3).map((t) => <div className="due-row" key={t.id}><div className="due-customer"><span className="mini-avatar">{t.customer.slice(0, 1)}</span><div><strong>{t.customer}</strong><span>{t.id} · {dateLabel(t.date)}</span></div></div><strong className="due-amount">{money(t.fare - t.advance)}</strong></div>)}</div><button className="text-button" onClick={() => { setSection("Trips"); setStatusFilter("Partial"); }}>View outstanding trips <span>→</span></button></section></div>
          <section className="panel table-panel"><TableHeader section="Recent trips" onSearch={setQuery} query={query} onExport={exportCsv} onView={() => setSection("Trips")}/><TripsTable trips={trips.slice(0, 6)} onSelect={() => setSection("Trips")}/></section>
          <div className="bottom-grid"><section className="panel fleet-panel"><div className="panel-heading"><div><h2>Fleet snapshot</h2><p>Active vehicles and assigned drivers</p></div><button className="inline-link" onClick={() => setSection("Fleet & drivers")}>View fleet →</button></div><div className="fleet-stats"><div><span className="fleet-icon"><Truck size={18}/></span><strong>12</strong><small>Vehicles</small></div><div><span className="fleet-icon mint"><Users size={18}/></span><strong>10</strong><small>Drivers</small></div><div><span className="fleet-icon gold"><Check size={18}/></span><strong>08</strong><small>On the road</small></div></div></section><section className="panel routes-panel"><div className="panel-heading"><div><h2>Popular routes</h2><p>Top destinations by trip count</p></div></div><div className="route-bars">{[{name:"Feni",value:82},{name:"Cumilla",value:67},{name:"Cox's Bazar",value:54},{name:"Rangamati",value:43}].map((r) => <div className="route-bar" key={r.name}><div><span>{r.name}</span><b>{r.value} trips</b></div><div className="bar-track"><i style={{width:`${r.value}%`}}/></div></div>)}</div></section></div>
        </>}
        {section === "Trips" && <section className="panel table-panel trip-view"><TableHeader section="Trip register" onSearch={setQuery} query={query} onExport={exportCsv} showFilters statusFilter={statusFilter} onStatus={setStatusFilter}/><TripsTable trips={filtered} onSelect={() => {}} empty/> <div className="table-footer">Showing <b>{filtered.length}</b> of <b>{trips.length}</b> trips <span>Sample data spans 2024–2026</span></div></section>}
        {section === "Fleet & drivers" && <div className="preview-grid"><PreviewCard title="Vehicles" subtitle="Covervan fleet" icon={<Truck size={20}/>} rows={[["CTG-TA-11-0064","Covervan · Active"],["CTG-TA-15-0095","Covervan · Active"],["CTG-TA-11-0016","Covervan · Active"],["CTG-TA-51-0018","Covervan · Active"]]}/><PreviewCard title="Drivers" subtitle="Driver directory" icon={<Users size={20}/>} rows={[["Abdul Karim","Available"],["Rahim Uddin","On trip"],["Jamal Hossain","Available"],["Mizanur Rahman","On trip"]]}/></div>}
        {section === "Fare rates" && <section className="panel rate-panel"><div className="panel-heading"><div><h2>Standard route rates</h2><p>Example pricing in Bangladeshi Taka · edit rates to match your agreements</p></div><button className="primary-button small" onClick={() => alert("Rate editing is part of the database-backed next step.")}><Plus size={16}/> Add rate</button></div><div className="rates-table"><div className="rate-header"><span>DESTINATION</span><span>CUSTOMER FARE</span><span>DRIVER RATE</span><span>EST. MARGIN</span></div>{[{place:"Feni",fare:6800,driver:5000},{place:"Cumilla",fare:9200,driver:7000},{place:"Rangamati",fare:7600,driver:5500},{place:"Khagrachari",fare:10750,driver:8000},{place:"Cox's Bazar",fare:12193,driver:9000},{place:"Dhaka",fare:34000,driver:27000}].map(r=><div className="rate-row" key={r.place}><strong><span className="route-dot"/>{r.place}</strong><span>{money(r.fare)}</span><span>{money(r.driver)}</span><b>{money(r.fare-r.driver)}</b></div>)}</div><p className="disclaimer">Rates are sample values based on the provided report format, not verified company tariffs.</p></section>}
        {section === "Reports" && <div className="report-layout"><section className="panel report-summary"><div className="panel-heading"><div><h2>All-time financial summary</h2><p>Based on the currently loaded trip records</p></div><button className="secondary-button" onClick={exportCsv}><Download size={16}/> Export trips</button></div><div className="report-lines"><SummaryLine label="Total customer fares" value={money(totals.revenue)}/><SummaryLine label="Collected from customers" value={money(totals.collected)}/><SummaryLine label="Outstanding customer balance" value={money(totals.due)}/><SummaryLine label="Driver rates payable" value={money(trips.reduce((n,t)=>n+t.driverRate,0))}/><SummaryLine label="Gross margin before expenses" value={money(totals.margin)} strong/></div></section><section className="panel report-note"><div className="report-note-icon"><FileBarChart size={20}/></div><h2>Built for all-time reporting</h2><p>Trip records cover 2024 through 2026 in this sample. Search and export the trip register to work with the full dataset.</p><button className="text-button" onClick={() => setSection("Trips")}>Open trip register <span>→</span></button></section></div>}
        <footer className="page-footer"><span>© 2026 Mostafa Motors & Transport</span><span>Fare Desk <i/> Demo workspace</span></footer>
      </div>
    </section>
    {showModal && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}><form className="trip-modal" onSubmit={addTrip}><div className="modal-heading"><div><span className="eyebrow">TRIP MANAGEMENT</span><h2>Create a trip record</h2><p>Fare and balance calculations are automatic.</p></div><button type="button" className="icon-button" onClick={() => setShowModal(false)} aria-label="Close"><X size={19}/></button></div><div className="form-grid"><label>Trip date<input name="date" type="date" required defaultValue={new Date().toISOString().slice(0,10)}/></label><label>Customer<input name="customer" required placeholder="Customer or company"/></label><label>Destination<input name="destination" required placeholder="e.g. Feni"/></label><label>Vehicle registration<input name="vehicle" required placeholder="e.g. CTG-TA-11-0064"/></label><label>Driver<input name="driver" required placeholder="Driver name"/></label><label>Customer fare (৳)<input name="fare" type="number" min="0" required placeholder="0"/></label><label>Driver rate (৳)<input name="driverRate" type="number" min="0" required placeholder="0"/></label><label>Advance received (৳)<input name="advance" type="number" min="0" defaultValue="0"/></label></div><div className="modal-foot"><span>Due and status are calculated from fare and advance.</span><button type="button" className="secondary-button" onClick={() => setShowModal(false)}>Cancel</button><button type="submit" className="primary-button"><Plus size={16}/> Save trip</button></div></form></div>}
  </main>;
}

function Metric({icon,label,value,note,tone,trend}:{icon:React.ReactNode;label:string;value:string;note:string;tone:string;trend:string}) { return <article className="metric-card"><div className="metric-top"><span className={`metric-icon ${tone}`}>{icon}</span><span className="metric-trend">{trend}</span></div><span className="metric-label">{label}</span><strong className="metric-value">{value}</strong><span className="metric-note">{note}</span></article>; }
function TableHeader({section,onSearch,query,onExport,onView,showFilters,statusFilter,onStatus}:{section:string;onSearch:(v:string)=>void;query:string;onExport:()=>void;onView?:()=>void;showFilters?:boolean;statusFilter?:string;onStatus?:(v:string)=>void}) { return <div className="table-toolbar"><div><h2>{section}</h2><p>{showFilters ? "Manage trips and payment collection" : "Latest activity across your fleet"}</p></div><div className="table-tools">{showFilters && <select className="select-chip status-select" value={statusFilter} onChange={(e)=>onStatus?.(e.target.value)}><option>All status</option><option>Paid</option><option>Partial</option><option>Pending</option></select>}<label className="search-box"><Search size={16}/><input value={query} onChange={(e)=>onSearch(e.target.value)} placeholder="Search trips..."/></label><button className="secondary-button export-button" onClick={onExport}><Download size={15}/> Export</button>{onView && <button className="inline-link" onClick={onView}>View all →</button>}</div></div>; }
function TripsTable({trips,onSelect,empty=false}:{trips:Trip[];onSelect:()=>void;empty?:boolean}) { return <div className="table-scroll"><table className="trips-table"><thead><tr><th>TRIP / DATE</th><th>CUSTOMER</th><th>ROUTE</th><th>VEHICLE & DRIVER</th><th>FARE</th><th>DRIVER RATE</th><th>COLLECTED</th><th>DUE</th><th>STATUS</th></tr></thead><tbody>{trips.map(t=><tr key={t.id} onClick={onSelect}><td><strong className="trip-id">{t.id}</strong><span className="table-sub">{dateLabel(t.date)}</span></td><td><strong>{t.customer}</strong></td><td><span className="route-cell">{t.route}</span></td><td><strong>{t.vehicle}</strong><span className="table-sub">{t.driver}</span></td><td className="numeric">{money(t.fare)}</td><td className="numeric">{money(t.driverRate)}</td><td className="numeric">{money(t.advance)}</td><td className="numeric due-cell">{money(Math.max(t.fare-t.advance,0))}</td><td><span className={`status-pill ${t.status.toLowerCase()}`}><i/>{t.status}</span></td></tr>)}{trips.length===0 && empty && <tr><td className="empty-state" colSpan={9}>No trips match your search. Try another keyword or add a new trip.</td></tr>}</tbody></table></div>; }
function FareChart({trips}:{trips:Trip[]}) { const grouped = trips.reduce<Record<string,number>>((acc,t)=>{const month=t.date.slice(0,7);acc[month]=(acc[month]||0)+t.fare;return acc;},{}); const values=Object.entries(grouped).sort(([a],[b])=>a.localeCompare(b)).slice(-8); const max=Math.max(...values.map(([,v])=>v),1); const months=values.length?values:[["2026-06",0] as [string,number]]; return <div className="chart-wrap"><div className="chart-y"><span>৳{Math.round(max/1000)}k</span><span>৳{Math.round(max*.66/1000)}k</span><span>৳{Math.round(max*.33/1000)}k</span><span>৳0</span></div><div className="chart-main"><div className="chart-grid"><i/><i/><i/><i/></div><div className="chart-bars">{months.map(([month,value])=><div className="chart-column" key={month}><div className="bar-value">{value?`${(value/1000).toFixed(0)}k`:"—"}</div><div className="chart-bar-holder"><i style={{height:`${Math.max(value/max*100,value?4:1)}%`}}/></div><span>{new Date(`${month}-01T00:00:00`).toLocaleDateString("en",{month:"short",year:"2-digit"})}</span></div>)}</div></div></div>; }
function PreviewCard({title,subtitle,icon,rows}:{title:string;subtitle:string;icon:React.ReactNode;rows:string[][]}) { return <section className="panel preview-card"><div className="panel-heading"><div className="preview-title-icon">{icon}</div><div className="preview-heading-text"><h2>{title}</h2><p>{subtitle}</p></div><button className="secondary-button" onClick={()=>alert(`${title} management will be connected to the database in the next step.`)}><Plus size={15}/> Add</button></div><div className="preview-list">{rows.map(([name,detail])=><div className="preview-row" key={name}><span className="mini-avatar">{name.slice(0,1)}</span><strong>{name}</strong><span className="availability"><i/>{detail}</span></div>)}</div></section>; }
function SummaryLine({label,value,strong=false}:{label:string;value:string;strong?:boolean}) { return <div className={`summary-line ${strong?"summary-total":""}`}><span>{label}</span><strong>{value}</strong></div>; }
