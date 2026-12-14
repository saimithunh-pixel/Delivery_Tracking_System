import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Box,
  Check,
  ChevronDown,
  CircleAlert,
  Clock3,
  LoaderCircle,
  MapPin,
  Menu,
  PackageCheck,
  PackagePlus,
  Search,
  Send,
  Truck,
  X,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const STATUSES = [
  "Label Created",
  "Picked Up",
  "In Transit",
  "Out for Delivery",
  "Delivered",
  "Exception",
];

async function api(path, options) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options?.body ? { "Content-Type": "application/json" } : {}),
      ...options?.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

function formatDate(value, options = { month: "short", day: "numeric", year: "numeric" }) {
  return value
    ? new Intl.DateTimeFormat("en", options).format(new Date(value))
    : "—";
}

function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function StatusBadge({ status }) {
  const variant = status.toLowerCase().replaceAll(" ", "-");
  return <span className={`status-badge status-${variant}`}><span />{status}</span>;
}

function StatCard({ title, value, note, icon: Icon, tone }) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span className={`stat-icon ${tone}`}><Icon size={19} strokeWidth={2} /></span>
        <span className="stat-note">{note}</span>
      </div>
      <p className="stat-value">{value}</p>
      <p className="stat-title">{title}</p>
    </article>
  );
}

function CreateShipmentModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    sender: "",
    recipient: "",
    email: "",
    origin: "",
    destination: "",
    service: "Standard",
    estimatedDelivery: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const shipment = await api("/shipments", {
        method: "POST",
        body: JSON.stringify(form),
      });
      onCreated(shipment);
      onClose();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="create-title">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">NEW SHIPMENT</span>
            <h2 id="create-title">Create a delivery</h2>
            <p>Add the details to get this parcel on its way.</p>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        <form className="shipment-form" onSubmit={submit}>
          <div className="form-grid">
            <label>Sender<input name="sender" value={form.sender} onChange={update} placeholder="Your name or business" required maxLength={100} /></label>
            <label>Recipient<input name="recipient" value={form.recipient} onChange={update} placeholder="Who is receiving it?" required maxLength={100} /></label>
            <label className="full-field">Recipient email <span className="optional">(optional)</span><input type="email" name="email" value={form.email} onChange={update} placeholder="recipient@example.com" /></label>
            <label>Origin<input name="origin" value={form.origin} onChange={update} placeholder="City, country" required maxLength={150} /></label>
            <label>Destination<input name="destination" value={form.destination} onChange={update} placeholder="City, country" required maxLength={150} /></label>
            <label>Delivery service<select name="service" value={form.service} onChange={update}><option>Standard</option><option>Express</option><option>Overnight</option></select></label>
            <label>Estimated delivery<input type="date" name="estimatedDelivery" value={form.estimatedDelivery} onChange={update} required /></label>
          </div>
          {error && <p className="form-error"><CircleAlert size={16} />{error}</p>}
          <div className="modal-actions">
            <button type="button" className="button button-muted" onClick={onClose}>Cancel</button>
            <button className="button button-primary" disabled={saving}>
              {saving ? <LoaderCircle className="spin" size={17} /> : <PackagePlus size={17} />}
              {saving ? "Creating…" : "Create shipment"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function TrackingModal({ onClose }) {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [shipment, setShipment] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function track(event) {
    event.preventDefault();
    if (!trackingNumber.trim()) return;
    setLoading(true);
    setError("");
    setShipment(null);
    try {
      setShipment(await api(`/shipments/track/${encodeURIComponent(trackingNumber.trim())}`));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="modal tracking-modal" role="dialog" aria-modal="true" aria-labelledby="track-title">
        <div className="modal-heading">
          <div><span className="eyebrow">PARCEL LOOKUP</span><h2 id="track-title">Track a shipment</h2><p>Enter a tracking number to see its latest journey.</p></div>
          <button className="icon-button" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        <form className="track-form" onSubmit={track}>
          <div className="track-input-wrap"><Search size={18} /><input autoFocus value={trackingNumber} onChange={(event) => setTrackingNumber(event.target.value)} placeholder="e.g. PP-2026-123456" aria-label="Tracking number" /></div>
          <button className="button button-primary" disabled={loading}>{loading ? <LoaderCircle className="spin" size={17} /> : <ArrowRight size={17} />}Track</button>
        </form>
        {error && <p className="form-error"><CircleAlert size={16} />{error}</p>}
        {shipment && <div className="tracking-result">
          <div className="tracking-result-top"><div><span className="eyebrow">TRACKING NUMBER</span><strong>{shipment.trackingNumber}</strong></div><StatusBadge status={shipment.status} /></div>
          <div className="route-line"><div><span>FROM</span><strong>{shipment.origin}</strong></div><ArrowRight size={18} /><div><span>TO</span><strong>{shipment.destination}</strong></div></div>
          <p className="timeline-label">Shipment history</p>
          <ol className="timeline">
            {[...shipment.history].reverse().map((entry, index) => (
              <li key={`${entry.timestamp}-${index}`} className={index === 0 ? "timeline-current" : ""}>
                <span className="timeline-dot">{index === 0 && <Check size={11} />}</span>
                <div><strong>{entry.status}</strong><p>{entry.note || entry.location || "Shipment updated"}</p><small>{entry.location}{entry.location && " · "}{formatDate(entry.timestamp, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</small></div>
              </li>
            ))}
          </ol>
        </div>}
      </section>
    </div>
  );
}

function App() {
  const [shipments, setShipments] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, delivered: 0, exceptions: 0 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [modal, setModal] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = new URLSearchParams();
      if (search.trim()) query.set("search", search.trim());
      if (statusFilter !== "All statuses") query.set("status", statusFilter);
      const [shipmentData, statsData] = await Promise.all([
        api(`/shipments?${query.toString()}`),
        api("/shipments/stats"),
      ]);
      setShipments(shipmentData);
      setStats(statsData);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = window.setTimeout(loadData, 250);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const showingLabel = useMemo(() => {
    if (loading) return "Loading shipments…";
    return `Showing ${shipments.length} shipment${shipments.length === 1 ? "" : "s"}`;
  }, [loading, shipments.length]);

  async function updateStatus(shipment, status) {
    setUpdatingId(shipment._id);
    setError("");
    try {
      const updated = await api(`/shipments/${shipment._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setShipments((current) => current.map((item) => item._id === updated._id ? updated : item));
      const nextStats = await api("/shipments/stats");
      setStats(nextStats);
    } catch (requestError) {
      setError(requestError.message);
      await loadData();
    } finally {
      setUpdatingId("");
    }
  }

  async function handleCreated(shipment) {
    setSearch("");
    setStatusFilter("All statuses");
    setShipments((current) => [shipment, ...current.filter((item) => item._id !== shipment._id)]);
    try {
      setStats(await api("/shipments/stats"));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <a className="brand" href="#" aria-label="ParcelPath home"><span className="brand-mark"><Send size={19} fill="currentColor" /></span><span>parcel<span className="brand-light">path</span></span></a>
        <div className="workspace-switch"><span className="workspace-avatar">S</span><span className="workspace-name"><strong>Swift Logistics</strong><small>Workspace</small></span><ChevronDown size={16} /></div>
        <p className="nav-label">WORKSPACE</p>
        <nav className="main-nav">
          <a className="nav-item active" href="#overview" onClick={() => setMobileNavOpen(false)}><Box size={18} />Overview</a>
          <a className="nav-item" href="#shipments" onClick={() => setMobileNavOpen(false)}><Truck size={18} />Shipments<span className="nav-count">{stats.total}</span></a>
          <button className="nav-item nav-button" onClick={() => { setModal("track"); setMobileNavOpen(false); }}><MapPin size={18} />Track a parcel</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><PackageCheck size={18} /></div><strong>Need a hand?</strong><p>Our team is here to help you keep things moving.</p><a href="mailto:support@parcelpath.example">Get support <ArrowRight size={13} /></a></div>
          <div className="profile"><div className="profile-avatar">JD</div><div className="profile-name"><strong>Jordan Davis</strong><small>Account owner</small></div><ChevronDown size={16} /></div>
        </div>
      </aside>
      {mobileNavOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setMobileNavOpen(!mobileNavOpen)} aria-label="Toggle navigation"><Menu size={20} /></button>
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>Overview</strong></div>
          <div className="topbar-actions"><span className="today-label"><Clock3 size={15} />{formatDate(new Date(), { weekday: "short", month: "short", day: "numeric" })}</span><button className="button button-primary top-create" onClick={() => setModal("create")}><PackagePlus size={17} />New shipment</button><div className="profile-avatar top-avatar">JD</div></div>
        </header>
        <div className="page-content" id="overview">
          <section className="welcome-row">
            <div><span className="eyebrow">YOUR LOGISTICS, AT A GLANCE</span><h1>Good morning, Jordan <span className="wave">✳</span></h1><p>Here’s what’s happening with your deliveries today.</p></div>
            <button className="button button-outline" onClick={() => setModal("track")}><Search size={16} />Track a parcel</button>
          </section>
          <section className="stats-grid" aria-label="Shipment statistics">
            <StatCard title="Total shipments" value={stats.total} note="All time" icon={Box} tone="tone-blue" />
            <StatCard title="In progress" value={stats.active} note={<><ArrowUpRight size={13} /> Active</>} icon={Truck} tone="tone-purple" />
            <StatCard title="Delivered" value={stats.delivered} note={<><ArrowDownRight size={13} /> Complete</>} icon={PackageCheck} tone="tone-green" />
            <StatCard title="Needs attention" value={stats.exceptions} note={<><CircleAlert size={13} /> Review</>} icon={CircleAlert} tone="tone-orange" />
          </section>
          <section className="shipments-panel" id="shipments">
            <div className="panel-heading"><div><h2>Recent shipments</h2><p>Keep an eye on every parcel, from pickup to doorstep.</p></div><button className="button button-primary panel-create" onClick={() => setModal("create")}><PackagePlus size={16} />Create shipment</button></div>
            <div className="table-toolbar">
              <label className="search-field"><Search size={17} /><input aria-label="Search shipments" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tracking, recipient, destination…" />{search && <button onClick={() => setSearch("")} aria-label="Clear search"><X size={15} /></button>}</label>
              <label className="filter-field"><span className="sr-only">Filter by status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select><ChevronDown size={15} /></label>
            </div>
            {error && <div className="error-banner"><CircleAlert size={17} /><span>{error}. Check that the API and MongoDB are running.</span><button onClick={loadData}>Retry</button></div>}
            <div className="table-meta"><span>{showingLabel}</span><span>Latest activity <ArrowDownLeft size={13} /></span></div>
            <div className="table-scroll">
              <table>
                <thead><tr><th>TRACKING NUMBER</th><th>RECIPIENT</th><th>ROUTE</th><th>EST. DELIVERY</th><th>STATUS</th><th><span className="sr-only">Update status</span></th></tr></thead>
                <tbody>
                  {loading && <tr><td colSpan="6"><div className="table-state"><LoaderCircle className="spin" size={20} />Loading shipments…</div></td></tr>}
                  {!loading && !error && shipments.map((shipment) => (
                    <tr key={shipment._id}>
                      <td><span className="tracking-code">{shipment.trackingNumber}</span><small className="mobile-sub">{shipment.service} service</small></td>
                      <td><div className="recipient-cell"><span className="recipient-avatar">{initials(shipment.recipient)}</span><span><strong>{shipment.recipient}</strong><small>{shipment.email || shipment.service}</small></span></div></td>
                      <td><div className="route-cell"><span>{shipment.origin}</span><ArrowRight size={14} /><span>{shipment.destination}</span></div></td>
                      <td><span className="delivery-date">{formatDate(shipment.estimatedDelivery)}</span></td>
                      <td><StatusBadge status={shipment.status} /></td>
                      <td><label className="status-select-wrap"><span className="sr-only">Update status for {shipment.trackingNumber}</span>{updatingId === shipment._id ? <LoaderCircle className="spin status-loading" size={16} /> : <><select value={shipment.status} onChange={(event) => updateStatus(shipment, event.target.value)} aria-label={`Update status for ${shipment.trackingNumber}`}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select><ChevronDown size={13} /></>}</label></td>
                    </tr>
                  ))}
                  {!loading && !error && shipments.length === 0 && <tr><td colSpan="6"><div className="empty-state"><span className="empty-icon"><Box size={22} /></span><strong>{search || statusFilter !== "All statuses" ? "No matching shipments" : "Your first delivery starts here"}</strong><p>{search || statusFilter !== "All statuses" ? "Try changing your search or status filter." : "Create a shipment to start tracking your deliveries."}</p>{!search && statusFilter === "All statuses" && <button className="button button-primary" onClick={() => setModal("create")}><PackagePlus size={16} />Create shipment</button>}</div></td></tr>}
                </tbody>
              </table>
            </div>
            <div className="panel-footer"><span>Shipment updates are saved to your workspace.</span><button onClick={loadData}>Refresh list <ArrowRight size={14} /></button></div>
          </section>
          <footer className="page-footer"><span>© {new Date().getFullYear()} ParcelPath Logistics</span><span>Moving your world, one delivery at a time <span className="footer-heart">♥</span></span></footer>
        </div>
      </main>
      {modal === "create" && <CreateShipmentModal onClose={() => setModal("")} onCreated={handleCreated} />}
      {modal === "track" && <TrackingModal onClose={() => setModal("")} />}
    </div>
  );
}

export default App;
