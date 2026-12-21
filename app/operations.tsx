"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle, ArrowDownToLine, ArrowRight, BadgeCheck, Banknote, Building2,
  Calculator, CalendarClock, Check, CheckCircle2, ChevronDown, CircleDollarSign,
  ClipboardCheck, Clock3, Download, FileJson2, FileText, Home, LockKeyhole,
  MapPin, Plus, Scale, Search, ShieldCheck, SlidersHorizontal, Sparkles,
  Users, Wallet, X, Zap
} from "lucide-react";

type Transaction = "Sale" | "Rent";
type AssetClass = "Residential" | "Commercial";
type ListingState = "Draft" | "Active" | "Token_Hold" | "Agreement" | "Closed" | "Withdrawn" | "Expired";
type AreaBasis = "Carpet" | "Super built-up";
type Listing = {
  id: string; title: string; market: string; transaction: Transaction; assetClass: AssetClass;
  askingL: number; carpetArea: number | null; superArea: number | null; furnishing: string | null;
  parking: number | null; possessionMonths: number | null; status: ListingState;
  owner: string; ownerPhone: string; exclusiveUntil: string; revisions: { amountL: number; date: string; note: string }[];
};
type MandateState = "Active" | "Paused" | "Converted" | "Expired";
type Mandate = {
  id: string; client: string; transaction: Transaction; assetClass: AssetClass; markets: string[];
  areaBasis: AreaBasis; areaMin: number; areaMax: number; budgetMinL: number; budgetMaxL: number;
  furnishing: string; parking: number; possessionMonths: number; created: string; status?: MandateState;
};
type MatchCheck = { key: string; label: string; weight: number; matched: boolean | null; reason: string };
type MatchResult = { score: number; checks: MatchCheck[]; missing: string[]; reasons: string[] };
type DeskVisit = { id: string; date: string; start: number; duration: number; client: string; listing: string; market: string; agent: string; objection: string; note: string };
type Offer = { id: number; date: string; property: string; client: string; role: string; amountL: number; note: string };

type Tab = "Mandates & match" | "Listing lifecycle" | "Visit & negotiation desk" | "Brokerage ledger" | "Finance & exports";
const tabs: { label: Tab; icon: typeof Sparkles }[] = [
  { label: "Mandates & match", icon: Sparkles }, { label: "Listing lifecycle", icon: Building2 },
  { label: "Visit & negotiation desk", icon: CalendarClock }, { label: "Brokerage ledger", icon: Wallet },
  { label: "Finance & exports", icon: Calculator }
];

const seedListings: Listing[] = [
  { id: "PL-1042", title: "The Verandah · 3 BHK", market: "Bandra West", transaction: "Sale", assetClass: "Residential", askingL: 245, carpetArea: 1180, superArea: 1420, furnishing: "Semi-furnished", parking: 2, possessionMonths: 2, status: "Active", owner: "Anand Mehta", ownerPhone: "+91 98200 31418", exclusiveUntil: "2026-12-27", revisions: [{ amountL: 255, date: "2026-11-18", note: "Initial asking" }, { amountL: 245, date: "2026-12-12", note: "Owner-approved correction" }] },
  { id: "PL-1038", title: "Skyline Residences · 2 BHK", market: "Powai", transaction: "Sale", assetClass: "Residential", askingL: 128, carpetArea: 735, superArea: 890, furnishing: "Fully furnished", parking: 1, possessionMonths: 0, status: "Active", owner: "Shalini Rao", ownerPhone: "+91 98190 77214", exclusiveUntil: "2027-02-14", revisions: [{ amountL: 135, date: "2026-10-04", note: "Initial asking" }, { amountL: 128, date: "2026-12-01", note: "Market adjustment" }] },
  { id: "PL-1021", title: "The Atrium · Office Suite", market: "BKC", transaction: "Sale", assetClass: "Commercial", askingL: 365, carpetArea: 1780, superArea: 2100, furnishing: "Warm shell", parking: 6, possessionMonths: 3, status: "Token_Hold", owner: "Atrium Holdings LLP", ownerPhone: "+91 22 6124 9070", exclusiveUntil: "2027-03-31", revisions: [{ amountL: 390, date: "2026-09-10", note: "Initial asking" }, { amountL: 365, date: "2026-11-25", note: "Approved counter" }] },
  { id: "PL-1014", title: "Crescent Towers · 3 BHK", market: "Worli", transaction: "Sale", assetClass: "Residential", askingL: 480, carpetArea: 1460, superArea: 1760, furnishing: null, parking: 2, possessionMonths: 8, status: "Draft", owner: "Ramesh Khanna", ownerPhone: "+91 98204 58622", exclusiveUntil: "2026-12-22", revisions: [{ amountL: 480, date: "2026-12-15", note: "Owner indicated price" }] },
  { id: "PL-0986", title: "Palm Court · 2 BHK lease", market: "Andheri West", transaction: "Rent", assetClass: "Residential", askingL: 0.95, carpetArea: 840, superArea: 1040, furnishing: "Fully furnished", parking: 1, possessionMonths: 1, status: "Active", owner: "Palm Court Realty", ownerPhone: "+91 22 2638 1010", exclusiveUntil: "2027-01-03", revisions: [{ amountL: 1.1, date: "2026-10-22", note: "Initial monthly rent" }, { amountL: 0.95, date: "2026-12-08", note: "Revised monthly rent" }] }
];
const seedMandates: Mandate[] = [
  { id: "M-204", client: "Aarav Mehta", transaction: "Sale", assetClass: "Residential", markets: ["Bandra West", "Juhu"], areaBasis: "Carpet", areaMin: 1050, areaMax: 1350, budgetMinL: 180, budgetMaxL: 230, furnishing: "Any", parking: 1, possessionMonths: 6, created: "Dec 18" },
  { id: "M-198", client: "Kabir Shah", transaction: "Sale", assetClass: "Residential", markets: ["Powai", "Vikhroli"], areaBasis: "Carpet", areaMin: 680, areaMax: 900, budgetMinL: 85, budgetMaxL: 135, furnishing: "Fully furnished", parking: 1, possessionMonths: 3, created: "Dec 16" },
  { id: "M-193", client: "Ishaan Rao", transaction: "Sale", assetClass: "Commercial", markets: ["BKC", "Lower Parel"], areaBasis: "Carpet", areaMin: 1600, areaMax: 2400, budgetMinL: 300, budgetMaxL: 400, furnishing: "Any", parking: 4, possessionMonths: 6, created: "Dec 12" },
  { id: "M-186", client: "Tara Khanna", transaction: "Rent", assetClass: "Residential", markets: ["Andheri West", "Andheri East"], areaBasis: "Carpet", areaMin: 700, areaMax: 950, budgetMinL: 0.65, budgetMaxL: 1.05, furnishing: "Fully furnished", parking: 1, possessionMonths: 2, created: "Dec 10" }
];
const seedVisits: DeskVisit[] = [
  { id: "V-31", date: "2026-12-20", start: 570, duration: 45, client: "Ishaan Rao", listing: "The Atrium · Office Suite", market: "BKC", agent: "Rohan Mehta", objection: "", note: "" },
  { id: "V-32", date: "2026-12-20", start: 660, duration: 45, client: "Mira Desai", listing: "Palm Court · 2 BHK", market: "Andheri West", agent: "Dev Patel", objection: "", note: "" },
  { id: "V-33", date: "2026-12-20", start: 810, duration: 45, client: "Kabir Shah", listing: "Skyline Residences · 2 BHK", market: "Powai", agent: "Priya Shah", objection: "Society / maintenance", note: "Requested latest maintenance statement" },
  { id: "V-34", date: "2026-12-20", start: 870, duration: 45, client: "Aarav Mehta", listing: "The Verandah · 3 BHK", market: "Bandra West", agent: "Priya Shah", objection: "", note: "" }
];
const seedOffers: Offer[] = [
  { id: 1, date: "Dec 19 · 16:20", property: "The Atrium · Office Suite", client: "Ishaan Rao", role: "Buyer offer", amountL: 342, note: "Subject to 6 parking bays" },
  { id: 2, date: "Dec 19 · 17:05", property: "The Atrium · Office Suite", client: "Atrium Holdings LLP", role: "Owner counter", amountL: 358, note: "Includes 5-year HVAC AMC" },
  { id: 3, date: "Dec 20 · 09:15", property: "The Atrium · Office Suite", client: "Ishaan Rao", role: "Buyer counter", amountL: 350, note: "Awaiting co-investor sign-off" }
];

const weights = { transaction: 15, asset: 12, market: 18, area: 12, budget: 18, furnishing: 7, parking: 8, possession: 10 } as const;
const norm = (value: string) => value.trim().toLowerCase();
const amountLabel = (valueL: number, transaction: Transaction) => transaction === "Rent" ? `₹${valueL.toFixed(2)}L / month` : `₹${valueL >= 100 ? `${(valueL / 100).toFixed(2)} Cr` : `${valueL}L`}`;
const formatINR = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
const dateDaysAway = (date: string) => Math.ceil((new Date(`${date}T00:00:00`).getTime() - new Date("2026-12-20T00:00:00").getTime()) / 86400000);

export function scoreListingAgainstMandate(listing: Listing, mandate: Mandate, tolerancePct: number): MatchResult {
  const checks: MatchCheck[] = [];
  const add = (key: string, label: string, weight: number, matched: boolean | null, reason: string) => checks.push({ key, label, weight, matched, reason });
  add("transaction", "Transaction", weights.transaction, listing.transaction === mandate.transaction, `${listing.transaction} listing ${listing.transaction === mandate.transaction ? "matches" : "does not match"} ${mandate.transaction.toLowerCase()} mandate.`);
  add("asset", "Asset class", weights.asset, listing.assetClass === mandate.assetClass, `${listing.assetClass} asset ${listing.assetClass === mandate.assetClass ? "matches" : "does not match"} ${mandate.assetClass.toLowerCase()} requirement.`);
  const marketHit = mandate.markets.some((market) => norm(market) === norm(listing.market));
  add("market", "Micro-market", weights.market, marketHit, marketHit ? `${listing.market} is a preferred micro-market.` : `${listing.market} is outside ${mandate.markets.join(" / ")}.`);
  const area = mandate.areaBasis === "Carpet" ? listing.carpetArea : listing.superArea;
  const areaBasis = mandate.areaBasis === "Carpet" ? "carpet" : "super built-up";
  const areaHit = area !== null && area >= mandate.areaMin * 0.9 && area <= mandate.areaMax * 1.1;
  add("area", "Area band", weights.area, area === null ? null : areaHit, area === null ? `Listing is missing ${areaBasis} area.` : `${area.toLocaleString("en-IN")} sq.ft. ${areaHit ? `fits the ${mandate.areaMin.toLocaleString("en-IN")}–${mandate.areaMax.toLocaleString("en-IN")} sq.ft. band (±10%).` : `falls outside the ${mandate.areaMin.toLocaleString("en-IN")}–${mandate.areaMax.toLocaleString("en-IN")} sq.ft. band.`}`);
  const low = mandate.budgetMinL * (1 - tolerancePct / 100);
  const high = mandate.budgetMaxL * (1 + tolerancePct / 100);
  const budgetHit = listing.askingL >= low && listing.askingL <= high;
  const budgetNear = listing.askingL <= high * 1.15 && listing.askingL >= low * 0.85;
  add("budget", "Budget band", weights.budget, budgetHit ? true : budgetNear ? false : false, `Ask ${amountLabel(listing.askingL, listing.transaction)}; mandate ${amountLabel(mandate.budgetMinL, mandate.transaction)}–${amountLabel(mandate.budgetMaxL, mandate.transaction)} with ${tolerancePct}% tolerance.`);
  const furnishHit = mandate.furnishing === "Any" || norm(listing.furnishing ?? "") === norm(mandate.furnishing);
  add("furnishing", "Furnishing", weights.furnishing, listing.furnishing === null ? null : furnishHit, listing.furnishing === null ? "Listing furnishing details are missing." : mandate.furnishing === "Any" ? "Mandate accepts any furnishing state." : `${listing.furnishing} ${furnishHit ? "matches" : `does not match ${mandate.furnishing.toLowerCase()}`}.`);
  const parkingHit = listing.parking !== null && listing.parking >= mandate.parking;
  add("parking", "Parking", weights.parking, listing.parking === null ? null : parkingHit, listing.parking === null ? "Listing parking count is missing." : `${listing.parking} parking space${listing.parking === 1 ? "" : "s"}; ${mandate.parking} required.`);
  const possessionHit = listing.possessionMonths !== null && listing.possessionMonths <= mandate.possessionMonths;
  add("possession", "Possession", weights.possession, listing.possessionMonths === null ? null : possessionHit, listing.possessionMonths === null ? "Possession timeline is missing." : `${listing.possessionMonths === 0 ? "Immediate" : `${listing.possessionMonths} months`} possession; client accepts up to ${mandate.possessionMonths} months.`);
  const scored = checks.filter((check) => check.matched !== null);
  const availableWeight = scored.reduce((sum, check) => sum + check.weight, 0) || 1;
  const earned = scored.reduce((sum, check) => sum + (check.matched ? check.weight : check.key === "budget" && budgetNear ? check.weight * 0.5 : 0), 0);
  return {
    score: Math.round(earned / availableWeight * 100), checks,
    missing: checks.filter((check) => check.matched === null).map((check) => check.label),
    reasons: checks.filter((check) => check.matched === true || check.matched === null).map((check) => check.reason)
  };
}

export default function OperationsWorkspace({ onNotify }: { onNotify: (message: string) => void }) {
  const [activeTab, setActiveTab] = useState<Tab>("Mandates & match");
  const [listings, setListings] = useState(seedListings);
  const [mandates, setMandates] = useState(seedMandates);
  const [visits, setVisits] = useState(seedVisits);
  const [offers, setOffers] = useState(seedOffers);
  const [maskedOwners, setMaskedOwners] = useState(true);
  const [tolerance, setTolerance] = useState(10);
  const [matchDirection, setMatchDirection] = useState<"Mandate → inventory" | "Listing → mandates">("Mandate → inventory");
  const [selectedMandateId, setSelectedMandateId] = useState(seedMandates[0].id);
  const [selectedListingId, setSelectedListingId] = useState(seedListings[0].id);

  const selectedMandate = mandates.find((item) => item.id === selectedMandateId) ?? mandates[0];
  const selectedListing = listings.find((item) => item.id === selectedListingId) ?? listings[0];

  return <div className="animate-rise">
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><div className="mb-2 text-[10px] font-semibold uppercase tracking-[1.2px] text-forest">PropLedger · Agency operations</div><h1 className="font-display text-[25px] font-bold text-ink md:text-[28px]">Transactions, end to end</h1><p className="mt-1.5 text-[12px] text-muted">Mandates, listing controls, field execution and brokerage accounting in one desk.</p></div><div className="flex items-center gap-2 rounded-lg border border-[#dfe8e1] bg-[#f0f7f2] px-3 py-2 text-[10px] font-medium text-[#477057]"><ShieldCheck size={14} /> Mumbai workspace · FY 2026–27</div></div>
    <div className="mb-5 overflow-x-auto border-b border-line"><nav className="flex min-w-max gap-1" aria-label="Operations modules">{tabs.map(({ label, icon: Icon }) => <button key={label} onClick={() => setActiveTab(label)} className={`flex h-10 items-center gap-2 border-b-2 px-3 text-[10px] font-semibold transition-colors ${activeTab === label ? "border-forest text-forest" : "border-transparent text-[#78847c] hover:text-ink"}`}><Icon size={14} />{label}</button>)}</nav></div>
    {activeTab === "Mandates & match" && <MatchingView mandates={mandates} setMandates={setMandates} listings={listings} tolerance={tolerance} setTolerance={setTolerance} direction={matchDirection} setDirection={setMatchDirection} selectedMandate={selectedMandate} setSelectedMandateId={setSelectedMandateId} selectedListing={selectedListing} setSelectedListingId={setSelectedListingId} onNotify={onNotify} />}
    {activeTab === "Listing lifecycle" && <LifecycleView listings={listings} setListings={setListings} maskedOwners={maskedOwners} setMaskedOwners={setMaskedOwners} onNotify={onNotify} />}
    {activeTab === "Visit & negotiation desk" && <DealDesk visits={visits} setVisits={setVisits} offers={offers} setOffers={setOffers} onNotify={onNotify} />}
    {activeTab === "Brokerage ledger" && <BrokerageLedger onNotify={onNotify} />}
    {activeTab === "Finance & exports" && <FinanceExports listings={listings} mandates={mandates} onNotify={onNotify} />}
  </div>;
}

function SectionTitle({ title, detail, action }: { title: string; detail: string; action?: React.ReactNode }) {
  return <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><h2 className="font-display text-[14px] font-bold">{title}</h2><p className="mt-1 text-[10px] text-muted">{detail}</p></div>{action}</div>;
}

function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-line bg-white shadow-card ${className}`}>{children}</section>;
}

function MatchingView({ mandates, setMandates, listings, tolerance, setTolerance, direction, setDirection, selectedMandate, setSelectedMandateId, selectedListing, setSelectedListingId, onNotify }: {
  mandates: Mandate[]; setMandates: (mandates: Mandate[]) => void; listings: Listing[]; tolerance: number; setTolerance: (value: number) => void;
  direction: "Mandate → inventory" | "Listing → mandates"; setDirection: (value: "Mandate → inventory" | "Listing → mandates") => void;
  selectedMandate: Mandate; setSelectedMandateId: (id: string) => void; selectedListing: Listing; setSelectedListingId: (id: string) => void; onNotify: (message: string) => void;
}) {
  const [showNew, setShowNew] = useState(false);
  const [newClient, setNewClient] = useState("");
  const [newMarket, setNewMarket] = useState("");
  const [newBudget, setNewBudget] = useState("250");
  const [minimumScore, setMinimumScore] = useState(0);
  const scores = useMemo(() => direction === "Mandate → inventory"
    ? listings.filter((listing) => listing.status === "Active").map((listing) => ({ listing, result: scoreListingAgainstMandate(listing, selectedMandate, tolerance) })).sort((a, b) => b.result.score - a.result.score)
    : mandates.filter((mandate) => !mandate.status || mandate.status === "Active").map((mandate) => ({ mandate, result: scoreListingAgainstMandate(selectedListing, mandate, tolerance) })).sort((a, b) => b.result.score - a.result.score),
  [direction, listings, mandates, selectedMandate, selectedListing, tolerance]);
  const addMandate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const mandate: Mandate = { id: `M-${Date.now().toString().slice(-3)}`, client: newClient.trim(), transaction: "Sale", assetClass: "Residential", markets: [newMarket.trim()], areaBasis: "Carpet", areaMin: 700, areaMax: 1400, budgetMinL: Number(newBudget) * 0.85, budgetMaxL: Number(newBudget), furnishing: "Any", parking: 1, possessionMonths: 6, created: "Today", status: "Active" };
    if (!mandate.client || !mandate.markets[0]) return;
    setMandates([mandate, ...mandates]); setNewClient(""); setNewMarket(""); setShowNew(false); onNotify(`${mandate.client}'s mandate created`);
  };
  const focusMandate = direction === "Mandate → inventory" ? selectedMandate : undefined;
  return <div>
    <SectionTitle title="Weighted matching engine" detail="Property-to-mandate and mandate-to-property scoring with explainable criteria." action={<div className="flex items-center gap-2 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[10px] text-[#617067]"><SlidersHorizontal size={13} /><span>Tolerance</span><input aria-label="Budget tolerance percent" type="range" min={0} max={25} step={1} value={tolerance} onChange={(event) => setTolerance(Number(event.target.value))} className="w-20 accent-[#157a5b]" /><strong className="min-w-7 text-right text-forest">{tolerance}%</strong></div>} />
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(280px,.72fr)_minmax(0,1.65fr)]">
      <Panel className="p-4 md:p-5"><div className="mb-4 flex rounded-lg bg-[#f2f5f2] p-1"><button onClick={() => setDirection("Mandate → inventory")} className={`flex-1 rounded-md py-2 text-[9px] font-semibold ${direction === "Mandate → inventory" ? "bg-white text-forest shadow-sm" : "text-[#78847c]"}`}>Mandate → inventory</button><button onClick={() => setDirection("Listing → mandates")} className={`flex-1 rounded-md py-2 text-[9px] font-semibold ${direction === "Listing → mandates" ? "bg-white text-forest shadow-sm" : "text-[#78847c]"}`}>Listing → mandates</button></div>
        <label className="mb-3 block"><span className="mb-1.5 block text-[9px] font-semibold text-[#738078]">{direction === "Mandate → inventory" ? "Select mandate" : "Select listing"}</span><select value={direction === "Mandate → inventory" ? selectedMandate.id : selectedListing.id} onChange={(event) => direction === "Mandate → inventory" ? setSelectedMandateId(event.target.value) : setSelectedListingId(event.target.value)} className="h-9 w-full rounded-md border border-line bg-white px-2.5 text-[10px] font-medium text-[#38473d] outline-none focus:border-[#9bc5aa]">{direction === "Mandate → inventory" ? mandates.map((mandate) => <option key={mandate.id} value={mandate.id}>{mandate.client} · {mandate.markets[0]}</option>) : listings.map((listing) => <option key={listing.id} value={listing.id}>{listing.title} · {listing.market}</option>)}</select></label>
        {focusMandate && <div className="rounded-lg border border-[#e7ece8] bg-[#fbfcfb] p-3.5"><div className="flex items-start justify-between"><div><div className="text-[11px] font-semibold">{focusMandate.client}</div><div className="mt-1 text-[9px] text-muted">Mandate {focusMandate.id} · added {focusMandate.created}</div></div><span className="rounded-full bg-[#edf6f0] px-2 py-1 text-[9px] font-semibold text-[#28704e]">{focusMandate.transaction}</span></div><div className="mt-3 grid grid-cols-2 gap-y-2 border-t border-[#edf0ed] pt-3 text-[9px]"><span className="text-muted">Preferred markets</span><span className="text-right font-medium">{focusMandate.markets.join(", ")}</span><span className="text-muted">Asset class</span><span className="text-right font-medium">{focusMandate.assetClass}</span><span className="text-muted">Budget band</span><span className="text-right font-medium">{amountLabel(focusMandate.budgetMinL, focusMandate.transaction)} – {amountLabel(focusMandate.budgetMaxL, focusMandate.transaction)}</span><span className="text-muted">Area requirement</span><span className="text-right font-medium">{focusMandate.areaMin}–{focusMandate.areaMax} sq.ft. {focusMandate.areaBasis.toLowerCase()}</span><span className="text-muted">Furniture / parking</span><span className="text-right font-medium">{focusMandate.furnishing} · {focusMandate.parking} car</span></div></div>}
        {!focusMandate && <div className="rounded-lg border border-[#e7ece8] bg-[#fbfcfb] p-3.5"><div className="text-[11px] font-semibold">{selectedListing.title}</div><div className="mt-1 text-[9px] text-muted">{selectedListing.market} · {selectedListing.status.replace("_", " ")}</div><div className="mt-3 grid grid-cols-2 gap-y-2 border-t border-[#edf0ed] pt-3 text-[9px]"><span className="text-muted">Ask</span><span className="text-right font-medium">{amountLabel(selectedListing.askingL, selectedListing.transaction)}</span><span className="text-muted">Asset</span><span className="text-right font-medium">{selectedListing.assetClass}</span><span className="text-muted">Carpet area</span><span className="text-right font-medium">{selectedListing.carpetArea?.toLocaleString("en-IN") ?? "Not provided"} sq.ft.</span><span className="text-muted">Possession</span><span className="text-right font-medium">{selectedListing.possessionMonths ?? "Missing"} months</span></div></div>}
        <div className="mt-3 rounded-lg bg-[#f1f7f3] p-3 text-[9px] leading-5 text-[#65756a]"><span className="font-semibold text-[#376348]">Scoring weights</span><div className="mt-1 grid grid-cols-2 gap-x-3">{[["Transaction",15],["Asset",12],["Market",18],["Area",12],["Budget",18],["Furnishing",7],["Parking",8],["Possession",10]].map(([label, weight]) => <div key={label} className="flex justify-between"><span>{label}</span><span>{weight}%</span></div>)}</div></div>
      </Panel>
      <div>
        <div className="mb-2 flex items-center justify-between"><h3 className="text-[11px] font-semibold">Ranked matches <span className="ml-1 rounded bg-[#eff4f0] px-1.5 py-0.5 text-[9px] text-[#5d7464]">{scores.filter((item) => item.result.score >= minimumScore).length}</span></h3><label className="flex items-center gap-1.5 text-[9px] text-muted"><span>Min score</span><select value={minimumScore} onChange={(event) => setMinimumScore(Number(event.target.value))} className="rounded border border-line bg-white px-1.5 py-1 text-[9px]"><option value={0}>Any</option><option value={50}>50%</option><option value={70}>70%</option><option value={85}>85%</option></select></label></div>
        <div className="space-y-2.5">{scores.filter((item) => item.result.score >= minimumScore).map((item) => {
          const entity = "listing" in item ? item.listing : item.mandate;
          const result = item.result;
          const title = "listing" in item ? item.listing.title : item.mandate.client;
          const subtitle = "listing" in item ? `${item.listing.market} · ${amountLabel(item.listing.askingL, item.listing.transaction)}` : `${item.mandate.markets.join(" / ")} · ${amountLabel(item.mandate.budgetMinL, item.mandate.transaction)}–${amountLabel(item.mandate.budgetMaxL, item.mandate.transaction)}`;
          return <Panel key={"listing" in item ? item.listing.id : item.mandate.id} className="p-3.5"><div className="flex items-start gap-3"><div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${result.score >= 75 ? "bg-[#eaf4ed] text-[#28704e]" : result.score >= 50 ? "bg-[#fff5e3] text-[#a47b34]" : "bg-[#f3f4f3] text-[#78847c]"}`}><span className="font-display text-[13px] font-bold">{result.score}</span></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-1"><div className="truncate text-[11px] font-semibold">{title}</div><span className="text-[9px] font-semibold text-[#768279]">{result.score >= 75 ? "Strong fit" : result.score >= 50 ? "Review fit" : "Low fit"}</span></div><div className="mt-1 text-[9px] text-muted">{subtitle}</div><div className="mt-2 flex flex-wrap gap-1">{result.checks.filter((check) => check.matched !== null).map((check) => <span key={check.key} title={check.reason} className={`rounded px-1.5 py-0.5 text-[8px] font-medium ${check.matched ? "bg-[#edf6f0] text-[#3d7552]" : "bg-[#fbf1e9] text-[#aa7043]"}`}>{check.label} {check.matched ? "✓" : "·"}</span>)}</div>{result.missing.length > 0 && <div className="mt-2 flex items-start gap-1 text-[9px] text-[#a07838]"><AlertTriangle size={11} className="mt-0.5 shrink-0" /><span>Missing criteria: {result.missing.join(", ")}</span></div>}</div><button onClick={() => onNotify(`${title} match shared with the assigned agent`)} aria-label={`Share match for ${title}`} className="rounded-md p-1.5 text-[#758279] hover:bg-[#f4f7f4]"><ArrowRight size={14} /></button></div></Panel>;
        })}</div>
        {scores.length === 0 && <EmptyPanel title="No candidates in this direction" detail="Add active listings or mandates to see matches." />}
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#e8eee9] bg-[#f5f8f5] p-3 text-[9px] leading-5 text-[#65756a]"><BadgeCheck size={13} className="mt-0.5 shrink-0 text-[#578269]" />Score normalizes against available data. Missing listing facts are flagged separately, not silently treated as a mismatch.</div>
      </div>
    </div>
    <Panel className="mt-5 overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3"><div><h3 className="text-[11px] font-semibold">Buyer & tenant mandates</h3><p className="mt-0.5 text-[9px] text-muted">{mandates.filter((mandate) => !mandate.status || mandate.status === "Active").length} active briefs · lifecycle is advisor-managed</p></div><button onClick={() => setShowNew(!showNew)} className="flex h-8 items-center gap-1 rounded-md bg-forest px-2.5 text-[9px] font-semibold text-white"><Plus size={13} /> New mandate</button></div>
      {showNew && <form onSubmit={addMandate} className="grid grid-cols-1 gap-2 border-b border-line bg-[#fbfcfb] p-3 sm:grid-cols-[1fr_1fr_120px_auto]"><input value={newClient} onChange={(event) => setNewClient(event.target.value)} required placeholder="Client name" className="h-8 rounded-md border border-line px-2 text-[10px] outline-none" /><input value={newMarket} onChange={(event) => setNewMarket(event.target.value)} required placeholder="Preferred market" className="h-8 rounded-md border border-line px-2 text-[10px] outline-none" /><input type="number" value={newBudget} onChange={(event) => setNewBudget(event.target.value)} required aria-label="Maximum budget in lakhs" className="h-8 rounded-md border border-line px-2 text-[10px] outline-none" /><button className="h-8 rounded-md bg-[#eaf4ed] px-3 text-[9px] font-semibold text-forest">Save mandate</button></form>}
      <div className="overflow-x-auto"><table className="w-full min-w-[830px] text-left"><thead><tr className="bg-[#fbfcfb] text-[8px] uppercase tracking-[.6px] text-[#929d95]"><th className="px-4 py-2.5">Client</th><th className="px-3 py-2.5">Intent / lifecycle</th><th className="px-3 py-2.5">Markets</th><th className="px-3 py-2.5">Budget</th><th className="px-3 py-2.5">Area</th><th className="px-3 py-2.5">Added</th><th className="px-4 py-2.5"></th></tr></thead><tbody className="divide-y divide-[#eff2ef]">{mandates.map((mandate) => <tr key={mandate.id} className="text-[9px]"><td className="px-4 py-3 font-semibold">{mandate.client}<div className="mt-0.5 font-normal text-muted">{mandate.id}</div></td><td className="px-3 py-3">{mandate.transaction} · {mandate.assetClass}<select aria-label={`Mandate status for ${mandate.client}`} value={mandate.status ?? "Active"} onChange={(event) => setMandates(mandates.map((item) => item.id === mandate.id ? { ...item, status: event.target.value as MandateState } : item))} className="mt-1 block h-6 rounded border border-line bg-white px-1.5 text-[8px] text-[#59665e]"><option>Active</option><option>Paused</option><option>Converted</option><option>Expired</option></select></td><td className="px-3 py-3">{mandate.markets.join(", ")}</td><td className="px-3 py-3">{amountLabel(mandate.budgetMinL, mandate.transaction)}–{amountLabel(mandate.budgetMaxL, mandate.transaction)}</td><td className="px-3 py-3">{mandate.areaMin}–{mandate.areaMax} sq.ft.</td><td className="px-3 py-3 text-muted">{mandate.created}</td><td className="px-4 py-3"><button onClick={() => { setSelectedMandateId(mandate.id); setDirection("Mandate → inventory"); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="text-[9px] font-semibold text-forest">Match listings</button></td></tr>)}</tbody></table></div>
    </Panel>
  </div>;
}

const lifecycleOptions: Record<ListingState, ListingState[]> = {
  Draft: ["Active", "Withdrawn"], Active: ["Token_Hold", "Withdrawn", "Expired"], Token_Hold: ["Agreement", "Active", "Withdrawn"], Agreement: ["Closed", "Withdrawn"], Closed: [], Withdrawn: [], Expired: ["Active", "Withdrawn"]
};

function LifecycleView({ listings, setListings, maskedOwners, setMaskedOwners, onNotify }: { listings: Listing[]; setListings: (listings: Listing[]) => void; maskedOwners: boolean; setMaskedOwners: (value: boolean) => void; onNotify: (message: string) => void }) {
  const [draftPrices, setDraftPrices] = useState<Record<string, string>>({});
  const [expanded, setExpanded] = useState<string | null>(null);
  const updateStatus = (id: string, status: ListingState) => { setListings(listings.map((item) => item.id === id ? { ...item, status } : item)); onNotify(`Listing moved to ${status.replace("_", " ")}`); };
  const revisePrice = (listing: Listing) => {
    const value = Number(draftPrices[listing.id]);
    if (!value || value === listing.askingL) return;
    const revised = { ...listing, askingL: value, revisions: [...listing.revisions, { amountL: value, date: new Date().toISOString().slice(0, 10), note: "Team price revision" }] };
    setListings(listings.map((item) => item.id === listing.id ? revised : item));
    setDraftPrices({ ...draftPrices, [listing.id]: "" }); onNotify(`${listing.title} price revised`);
  };
  const statusClass: Record<ListingState, string> = { Draft: "bg-[#f1f3f1] text-[#6d7971]", Active: "bg-[#eaf5ee] text-[#27724e]", Token_Hold: "bg-[#fff4df] text-[#9c792f]", Agreement: "bg-[#eef0fa] text-[#6267a2]", Closed: "bg-[#e5f2ed] text-[#236c4b]", Withdrawn: "bg-[#f8ecea] text-[#a05d55]", Expired: "bg-[#f5ede3] text-[#987348]" };
  return <div><SectionTitle title="Inventory lifecycle & owner controls" detail="State transitions, revision audit, exclusivity deadlines and role-based owner masking." action={<button onClick={() => setMaskedOwners(!maskedOwners)} className={`flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[9px] font-semibold ${maskedOwners ? "border-[#cfe1d4] bg-[#eff7f1] text-[#397452]" : "border-line bg-white text-[#68746c]"}`}><LockKeyhole size={12} /> Owner details {maskedOwners ? "masked" : "visible"}</button>} />
    <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4"><MiniStat label="Active inventory" value={String(listings.filter((item) => item.status === "Active").length).padStart(2, "0")} icon={Building2} /><MiniStat label="On token hold" value={String(listings.filter((item) => item.status === "Token_Hold").length).padStart(2, "0")} icon={ClipboardCheck} /><MiniStat label="Exclusivity ≤ 7 days" value={String(listings.filter((item) => dateDaysAway(item.exclusiveUntil) <= 7 && dateDaysAway(item.exclusiveUntil) >= 0).length).padStart(2, "0")} icon={Clock3} /><MiniStat label="Missing owner docs" value="02" icon={AlertTriangle} /></div>
    <div className="space-y-3">{listings.map((listing) => {
      const days = dateDaysAway(listing.exclusiveUntil);
      const alert = days <= 7 && days >= 0;
      return <Panel key={listing.id} className="overflow-hidden"><div className="flex flex-col gap-3 p-4 md:flex-row md:items-start md:p-5"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#eff5f0] text-[#4c7558]"><Building2 size={17} /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-[12px] font-semibold">{listing.title}</h3><span className="font-mono text-[8px] text-muted">{listing.id}</span><span className={`rounded-full px-2 py-0.5 text-[8px] font-semibold ${statusClass[listing.status]}`}>{listing.status.replace("_", " ")}</span></div><div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[9px] text-muted"><span className="flex items-center gap-1"><MapPin size={11} />{listing.market}</span><span>{listing.transaction} · {listing.assetClass}</span><span>{amountLabel(listing.askingL, listing.transaction)}</span><span>{listing.carpetArea?.toLocaleString("en-IN") ?? "—"} carpet sq.ft.</span></div><div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[9px]"><span><span className="text-muted">Owner: </span><span className="font-medium">{maskedOwners ? `•••••• ${listing.ownerPhone.slice(-4)}` : `${listing.owner} · ${listing.ownerPhone}`}</span></span><span className={alert ? "flex items-center gap-1 font-semibold text-[#a87531]" : "text-muted"}><Clock3 size={10} />Exclusive until {listing.exclusiveUntil}{alert ? ` · ${days}d left` : ""}</span>{listing.furnishing === null && <span className="flex items-center gap-1 font-semibold text-[#aa7043]"><AlertTriangle size={10} /> Furnishing missing</span>}</div></div><div className="flex items-center gap-2"><select aria-label={`Change lifecycle for ${listing.title}`} value={listing.status} onChange={(event) => updateStatus(listing.id, event.target.value as ListingState)} className="h-8 rounded-md border border-line bg-white px-2 text-[9px] font-medium text-[#556158] outline-none"><option value={listing.status}>{listing.status.replace("_", " ")}</option>{lifecycleOptions[listing.status].map((status) => <option key={status} value={status}>{status.replace("_", " ")}</option>)}</select><button onClick={() => setExpanded(expanded === listing.id ? null : listing.id)} className="h-8 rounded-md border border-line px-2.5 text-[9px] font-semibold text-[#66736a] hover:bg-canvas">History</button></div></div>
        <div className="flex flex-wrap items-center gap-2 border-t border-[#eff2ef] bg-[#fbfcfb] px-4 py-2.5 md:px-5"><span className="text-[9px] text-muted">Price revision</span><input type="number" min="0" step="0.01" value={draftPrices[listing.id] ?? ""} onChange={(event) => setDraftPrices({ ...draftPrices, [listing.id]: event.target.value })} placeholder={listing.askingL.toString()} aria-label={`New asking price for ${listing.title}`} className="h-7 w-28 rounded border border-line bg-white px-2 text-[9px] outline-none focus:border-[#9bc5aa]" /><span className="text-[9px] text-muted">{listing.transaction === "Rent" ? "₹L / month" : "₹L"}</span><button onClick={() => revisePrice(listing)} className="h-7 rounded bg-[#edf6f0] px-2.5 text-[9px] font-semibold text-[#26714c] hover:bg-[#e1f0e6]">Save revision</button><span className="ml-auto text-[9px] text-muted">{listing.revisions.length} price records</span></div>
        {expanded === listing.id && <div className="border-t border-line px-4 py-3 md:px-5"><div className="mb-2 text-[9px] font-semibold text-[#55635a]">Price history</div><div className="flex flex-wrap gap-2">{listing.revisions.map((revision, index) => <div key={`${revision.date}-${index}`} className="rounded-md border border-line px-2.5 py-2"><div className="text-[10px] font-semibold">{amountLabel(revision.amountL, listing.transaction)}</div><div className="mt-0.5 text-[8px] text-muted">{revision.date} · {revision.note}</div></div>)}</div></div>}
      </Panel>;
    })}</div>
    <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#eee8d8] bg-[#fcf8ee] p-3 text-[9px] leading-5 text-[#7b704f]"><AlertTriangle size={13} className="mt-0.5 shrink-0" />Exclusivity alert windows are based on the agreement expiry date. Only admin and assigned senior advisors should reveal owner contact details.</div>
  </div>;
}

function DealDesk({ visits, setVisits, offers, setOffers, onNotify }: { visits: DeskVisit[]; setVisits: (visits: DeskVisit[]) => void; offers: Offer[]; setOffers: (offers: Offer[]) => void; onNotify: (message: string) => void }) {
  const [client, setClient] = useState("");
  const [offerAmount, setOfferAmount] = useState("");
  const [offerNote, setOfferNote] = useState("");
  const [checks, setChecks] = useState<Record<string, boolean>>({ kyc: true, receipt: false, loi: false, funds: false });
  const sortedVisits = [...visits].sort((a, b) => a.start - b.start);
  const conflicts = (visit: DeskVisit) => sortedVisits.filter((other) => other.id !== visit.id && other.agent === visit.agent && other.date === visit.date).map((other) => {
    const gap = Math.max(other.start - (visit.start + visit.duration), visit.start - (other.start + other.duration));
    return { other, gap, overlap: gap < 0 };
  }).filter((item) => item.overlap || item.gap < 45);
  const addOffer = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!client || !Number(offerAmount)) return;
    setOffers([{ id: Date.now(), date: "Dec 20 · now", property: "The Atrium · Office Suite", client, role: "Counter offer", amountL: Number(offerAmount), note: offerNote || "Terms to be confirmed" }, ...offers]);
    setClient(""); setOfferAmount(""); setOfferNote(""); onNotify("Counter-offer added to the negotiation log");
  };
  const updateVisit = (id: string, field: "objection" | "note", value: string) => setVisits(visits.map((visit) => visit.id === id ? { ...visit, [field]: value } : visit));
  const checklist = [{ key: "kyc", label: "Buyer / tenant KYC verified" }, { key: "receipt", label: "Token receipt issued and acknowledged" }, { key: "loi", label: "Signed offer / LOI attached" }, { key: "funds", label: "Source of funds confirmed" }];
  return <div><SectionTitle title="Site-visit & negotiation desk" detail="Daily route sanity, structured objections, counter-offers and token readiness." action={<div className="flex items-center gap-1.5 rounded-lg bg-[#fff5e3] px-2.5 py-1.5 text-[9px] font-semibold text-[#997536]"><AlertTriangle size={12} />{visits.reduce((sum, visit) => sum + conflicts(visit).length, 0)} route warnings</div>} />
    <Panel className="mb-5 overflow-hidden"><div className="flex items-center justify-between border-b border-line px-4 py-3"><div><h3 className="text-[11px] font-semibold">Today’s visit run sheet</h3><p className="mt-0.5 text-[9px] text-muted">Sunday, December 20 · agent time windows and market hops</p></div><button onClick={() => onNotify("Visit planner opened")} className="flex h-7 items-center gap-1 rounded-md border border-line px-2 text-[9px] font-semibold text-[#647168]"><CalendarClock size={12} /> Schedule</button></div><div className="divide-y divide-[#eff2ef]">{sortedVisits.map((visit) => { const flags = conflicts(visit); return <div key={visit.id} className="grid grid-cols-1 gap-3 px-4 py-3 md:grid-cols-[62px_minmax(0,1fr)_180px] md:items-center"><div><div className="font-display text-[12px] font-bold">{formatClock(visit.start)}</div><div className="mt-0.5 text-[8px] text-muted">{visit.duration} min</div></div><div className="min-w-0"><div className="text-[10px] font-semibold">{visit.client}<span className="ml-2 font-normal text-muted">{visit.listing}</span></div><div className="mt-1 flex items-center gap-1 text-[9px] text-muted"><MapPin size={10} />{visit.market}<span className="mx-1 text-[#d0d6d1]">·</span>{visit.agent}</div>{flags.length > 0 && <div className="mt-1.5 flex items-center gap-1 text-[8px] font-semibold text-[#a46f32]"><AlertTriangle size={10} />{flags.some((flag) => flag.overlap) ? "Agent slot overlap" : `Travel buffer ${flags[0].gap} min · ${flags[0].other.market} → ${visit.market}`}</div>}</div><div className="grid grid-cols-1 gap-1.5 sm:grid-cols-[130px_1fr]"><select value={visit.objection} onChange={(event) => updateVisit(visit.id, "objection", event.target.value)} aria-label={`Objection for ${visit.client}`} className="h-7 rounded border border-line bg-white px-2 text-[8px] text-[#59665e]"><option value="">No objection captured</option><option>Price / budget</option><option>Society / maintenance</option><option>Condition / repairs</option><option>Location / commute</option><option>Legal / title</option><option>Possession timing</option><option>Other</option></select><input value={visit.note} onChange={(event) => updateVisit(visit.id, "note", event.target.value)} placeholder="Visit note / next action" className="h-7 min-w-0 rounded border border-line px-2 text-[8px] outline-none focus:border-[#9bc5aa]" /></div></div>; })}</div></Panel>
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(280px,.85fr)]"><Panel className="overflow-hidden"><div className="border-b border-line px-4 py-3"><h3 className="text-[11px] font-semibold">Counter-offer history</h3><p className="mt-0.5 text-[9px] text-muted">The Atrium · immutable negotiation sequence</p></div><div className="divide-y divide-[#eff2ef]">{offers.map((offer) => <div key={offer.id} className="flex gap-3 px-4 py-3"><div className="flex w-7 shrink-0 flex-col items-center"><span className={`mt-1 h-2 w-2 rounded-full ${offer.role === "Owner counter" ? "bg-[#c79a48]" : "bg-[#4b8c68]"}`} /><span className="mt-1 h-full w-px bg-[#e5ebe6]" /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-1"><div className="text-[10px] font-semibold">{offer.role} · {offer.client}</div><div className="font-display text-[11px] font-bold">₹{offer.amountL}L</div></div><div className="mt-1 text-[9px] text-muted">{offer.note}</div><div className="mt-1 text-[8px] text-[#a0a9a2]">{offer.date}</div></div></div>)}</div><form onSubmit={addOffer} className="grid grid-cols-1 gap-2 border-t border-line bg-[#fbfcfb] p-3 sm:grid-cols-[1fr_100px_1fr_auto]"><input value={client} onChange={(event) => setClient(event.target.value)} required placeholder="Party name" className="h-8 rounded border border-line px-2 text-[9px] outline-none" /><input value={offerAmount} onChange={(event) => setOfferAmount(event.target.value)} required type="number" min="0" placeholder="₹L" aria-label="Counter-offer amount in lakhs" className="h-8 rounded border border-line px-2 text-[9px] outline-none" /><input value={offerNote} onChange={(event) => setOfferNote(event.target.value)} placeholder="Terms / conditions" className="h-8 rounded border border-line px-2 text-[9px] outline-none" /><button className="flex h-8 items-center justify-center gap-1 rounded bg-forest px-2.5 text-[9px] font-semibold text-white"><Plus size={12} /> Log</button></form></Panel>
      <Panel className="p-4"><div className="mb-3"><h3 className="text-[11px] font-semibold">Token receipt checklist</h3><p className="mt-0.5 text-[9px] text-muted">Ishaan Rao · The Atrium</p></div><div className="space-y-2">{checklist.map((item) => <label key={item.key} className="flex cursor-pointer items-center gap-2.5 rounded-md border border-[#edf0ed] px-2.5 py-2"><input type="checkbox" checked={!!checks[item.key]} onChange={(event) => setChecks({ ...checks, [item.key]: event.target.checked })} className="h-3.5 w-3.5 accent-[#157a5b]" /><span className={`text-[9px] ${checks[item.key] ? "text-[#587260]" : "text-[#7b8780]"}`}>{item.label}</span></label>)}</div><div className="mt-3 rounded-lg bg-[#f0f7f2] p-3"><div className="flex items-center justify-between text-[9px]"><span className="font-semibold text-[#47684f]">Receipt readiness</span><span className="font-bold text-forest">{checklist.filter((item) => checks[item.key]).length}/{checklist.length}</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#dce9df]"><div className="h-full rounded-full bg-forest transition-all" style={{ width: `${checklist.filter((item) => checks[item.key]).length / checklist.length * 100}%` }} /></div></div><button disabled={checklist.some((item) => !checks[item.key])} onClick={() => onNotify("Token receipt checklist complete")} className="mt-3 flex h-8 w-full items-center justify-center gap-1.5 rounded-md bg-forest text-[9px] font-semibold text-white disabled:cursor-not-allowed disabled:bg-[#d9e2db]"><CheckCircle2 size={12} /> Mark token packet ready</button></Panel></div>
  </div>;
}

function BrokerageLedger({ onNotify }: { onNotify: (message: string) => void }) {
  const [mode, setMode] = useState<"Percentage" | "Flat fee" | "Rent slab">("Percentage");
  const [dealValue, setDealValue] = useState(24500000);
  const [rate, setRate] = useState(2);
  const [flatFee, setFlatFee] = useState(300000);
  const [monthlyRent, setMonthlyRent] = useState(125000);
  const [coBroker, setCoBroker] = useState(25);
  const [sourceSplit, setSourceSplit] = useState(35);
  const [tds, setTds] = useState(10);
  const [gst, setGst] = useState(18);
  const [milestones, setMilestones] = useState<Record<string, boolean>>({ Token: true, Registry: false, Handover: false });
  const gross = mode === "Percentage" ? dealValue * rate / 100 : mode === "Flat fee" ? flatFee : monthlyRent * (monthlyRent <= 50000 ? 1 : monthlyRent <= 100000 ? 1.5 : 2);
  const netPayable = gross - gross * tds / 100 + gross * gst / 100;
  const agencyShare = gross * (1 - coBroker / 100);
  const sourcing = agencyShare * sourceSplit / 100;
  const closing = agencyShare - sourcing;
  const milestoneRows = [{ name: "Token", share: 20 }, { name: "Registry", share: 60 }, { name: "Handover", share: 20 }];
  const payoutRows = milestoneRows.map((item) => ({ ...item, amount: agencyShare * item.share / 100 }));
  const exportStatement = () => {
    const rows = payoutRows.filter((row) => milestones[row.name]).map((row) => `${row.name},${row.share}%,${row.amount.toFixed(2)},Triggered`);
    saveTextFile("prop-ledger-payout-statement.csv", ["milestone,allocation,amount_inr,status", ...rows].join("\r\n"), "text/csv;charset=utf-8");
    onNotify("Triggered milestone statement downloaded");
  };
  return <div><SectionTitle title="Multi-party brokerage ledger" detail="Flexible fee models, co-broking, sourced/closed splits, tax placeholders and milestone statements." action={<button onClick={exportStatement} className="flex h-8 items-center gap-1.5 rounded-md border border-line bg-white px-2.5 text-[9px] font-semibold text-[#5f6e64]"><ArrowDownToLine size={12} /> Payout statement</button>} />
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,.8fr)]"><Panel className="p-4 md:p-5"><div className="mb-4 flex items-center justify-between"><div><h3 className="text-[11px] font-semibold">Fee setup</h3><p className="mt-0.5 text-[9px] text-muted">The Verandah · Aarav Mehta · illustrative values</p></div><CircleDollarSign size={17} className="text-[#61856b]" /></div><div className="mb-3 grid grid-cols-3 gap-1 rounded-lg bg-[#f2f5f2] p-1">{(["Percentage", "Flat fee", "Rent slab"] as const).map((value) => <button key={value} onClick={() => setMode(value)} className={`rounded-md py-2 text-[9px] font-semibold ${mode === value ? "bg-white text-forest shadow-sm" : "text-[#77847b]"}`}>{value}</button>)}</div>
      {mode === "Percentage" && <div className="grid grid-cols-2 gap-3"><NumberField label="Deal value (₹)" value={dealValue} onChange={setDealValue} step={100000} /><NumberField label="Brokerage rate (%)" value={rate} onChange={setRate} step={0.25} /></div>}{mode === "Flat fee" && <NumberField label="Agreed flat fee (₹)" value={flatFee} onChange={setFlatFee} step={10000} />}{mode === "Rent slab" && <div><NumberField label="Monthly rent (₹)" value={monthlyRent} onChange={setMonthlyRent} step={5000} /><div className="mt-2 text-[9px] text-muted">Slab: ≤₹50k = 1 month · ≤₹1L = 1.5 months · above ₹1L = 2 months</div></div>}
      <div className="my-4 grid grid-cols-2 gap-3 border-y border-[#eff2ef] py-4"><NumberField label="Co-broker share (%)" value={coBroker} onChange={setCoBroker} step={5} /><NumberField label="Sourcing agent share (%)" value={sourceSplit} onChange={setSourceSplit} step={5} /><NumberField label="TDS placeholder (%)" value={tds} onChange={setTds} step={1} /><NumberField label="GST placeholder (%)" value={gst} onChange={setGst} step={1} /></div><div className="grid grid-cols-2 gap-2"><SummaryCell label="Gross brokerage" value={formatINR(gross)} /><SummaryCell label="Agency share after co-broke" value={formatINR(agencyShare)} /><SummaryCell label="Sourcing agent" value={formatINR(sourcing)} /><SummaryCell label="Closing agent" value={formatINR(closing)} /><SummaryCell label="TDS withheld" value={`−${formatINR(gross * tds / 100)}`} /><SummaryCell label="GST placeholder" value={`+${formatINR(gross * gst / 100)}`} /></div><div className="mt-3 flex items-center justify-between rounded-lg bg-[#edf6f0] px-3 py-2.5"><span className="text-[9px] font-semibold text-[#4a6b52]">Illustrative invoice total incl. GST, less TDS</span><strong className="font-display text-[13px] text-[#245f3e]">{formatINR(netPayable)}</strong></div><p className="mt-2 text-[8px] leading-4 text-muted">Tax percentages are planning placeholders only; confirm applicability with your accountant.</p></Panel>
      <div className="space-y-4"><Panel className="overflow-hidden"><div className="border-b border-line px-4 py-3"><h3 className="text-[11px] font-semibold">Milestone payout statement</h3><p className="mt-0.5 text-[9px] text-muted">Agency-side commission allocation · {formatINR(agencyShare)}</p></div><div className="divide-y divide-[#eff2ef]">{payoutRows.map((row) => <label key={row.name} className="flex cursor-pointer items-center gap-2.5 px-4 py-3"><input type="checkbox" checked={milestones[row.name]} onChange={(event) => setMilestones({ ...milestones, [row.name]: event.target.checked })} className="h-3.5 w-3.5 accent-[#157a5b]" /><span className="flex-1"><span className="block text-[9px] font-semibold">{row.name} trigger</span><span className="text-[8px] text-muted">{row.share}% of agency share</span></span><span className="text-[10px] font-semibold">{formatINR(row.amount)}</span><span className={`rounded-full px-2 py-0.5 text-[8px] font-semibold ${milestones[row.name] ? "bg-[#eaf5ee] text-[#27724e]" : "bg-[#f1f3f1] text-[#7d8981]"}`}>{milestones[row.name] ? "Triggered" : "Pending"}</span></label>)}</div><div className="border-t border-line bg-[#fbfcfb] px-4 py-2.5 text-[8px] text-muted">Checked milestones can be included in the exported payout statement.</div></Panel><Panel className="p-4"><div className="mb-3 flex items-center gap-2"><Users size={14} className="text-[#63806a]" /><h3 className="text-[10px] font-semibold">Split waterfall</h3></div><div className="space-y-2"><SplitBar label="Co-broker" value={gross * coBroker / 100} total={gross} color="bg-[#c9d8cb]" /><SplitBar label="Agency retained" value={agencyShare} total={gross} color="bg-[#4f8d68]" /><SplitBar label="Sourcing" value={sourcing} total={agencyShare} color="bg-[#80aa8b]" /><SplitBar label="Closing" value={closing} total={agencyShare} color="bg-[#a9c5ae]" /></div></Panel></div></div>
  </div>;
}

function FinanceExports({ listings, mandates, onNotify }: { listings: Listing[]; mandates: Mandate[]; onNotify: (message: string) => void }) {
  const [propertyPrice, setPropertyPrice] = useState(25000000);
  const [downPayment, setDownPayment] = useState(20);
  const [annualRate, setAnnualRate] = useState(8.5);
  const [years, setYears] = useState(20);
  const [monthlyIncome, setMonthlyIncome] = useState(250000);
  const [pitchId, setPitchId] = useState(listings[0].id);
  const loan = propertyPrice * (1 - downPayment / 100);
  const months = years * 12;
  const monthlyRate = annualRate / 1200;
  const emi = loan * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
  const eligibleLoan = monthlyIncome * 0.5 * (Math.pow(1 + monthlyRate, months) - 1) / (monthlyRate * Math.pow(1 + monthlyRate, months));
  const schedule = useMemo(() => {
    let balance = loan;
    return Array.from({ length: Math.min(months, 24) }, (_, index) => {
      const interest = balance * monthlyRate;
      const principal = emi - interest;
      balance = Math.max(0, balance - principal);
      return { month: index + 1, emi, principal, interest, balance };
    });
  }, [emi, loan, monthlyRate, months]);
  const pitchListing = listings.find((item) => item.id === pitchId) ?? listings[0];
  const download = (filename: string, content: string, type: string) => {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click(); URL.revokeObjectURL(url);
  };
  const exportJSON = () => { download("prop-ledger-export.json", JSON.stringify({ exportedAt: new Date().toISOString(), listings, mandates }, null, 2), "application/json"); onNotify("JSON portfolio export downloaded"); };
  const exportCSV = () => {
    const headings = ["id", "title", "market", "transaction", "assetClass", "askingL", "carpetArea", "superArea", "status", "exclusiveUntil"];
    const rows = listings.map((listing) => headings.map((heading) => JSON.stringify(listing[heading as keyof Listing] ?? "")).join(","));
    download("prop-ledger-inventory.csv", [headings.join(","), ...rows].join("\r\n"), "text/csv;charset=utf-8"); onNotify("Inventory CSV downloaded");
  };
  const copyPitch = async () => {
    const pitch = `${pitchListing.title}\n${pitchListing.market} · ${pitchListing.assetClass} ${pitchListing.transaction}\nAsking ${amountLabel(pitchListing.askingL, pitchListing.transaction)}\n${pitchListing.carpetArea?.toLocaleString("en-IN") ?? "Area on request"} sq.ft. carpet · ${pitchListing.furnishing ?? "Furnishing details on request"}\nContact PropLedger to arrange a private viewing.`;
    try { await navigator.clipboard.writeText(pitch); onNotify("Pitch sheet copied to clipboard"); } catch { onNotify(pitch); }
  };
  const eligible = eligibleLoan >= loan;
  return <div><SectionTitle title="Financing utility & exports" detail="Loan affordability, amortization, client-ready pitch sheets and portable portfolio data." />
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(300px,.8fr)]"><Panel className="p-4 md:p-5"><div className="mb-4 flex items-center justify-between"><div><h3 className="text-[11px] font-semibold">Home loan EMI & eligibility</h3><p className="mt-0.5 text-[9px] text-muted">Indicative calculation · monthly reducing balance</p></div><Calculator size={17} className="text-[#62826b]" /></div><div className="grid grid-cols-2 gap-3"><NumberField label="Property price (₹)" value={propertyPrice} onChange={setPropertyPrice} step={100000} /><NumberField label="Down payment (%)" value={downPayment} onChange={setDownPayment} step={1} /><NumberField label="Annual interest (%)" value={annualRate} onChange={setAnnualRate} step={0.1} /><NumberField label="Tenure (years)" value={years} onChange={setYears} step={1} /><NumberField label="Monthly net income (₹)" value={monthlyIncome} onChange={setMonthlyIncome} step={10000} /></div><div className="mt-4 grid grid-cols-2 gap-2"><SummaryCell label="Loan principal" value={formatINR(loan)} /><SummaryCell label="Estimated EMI" value={formatINR(emi)} /><SummaryCell label="Total repayment" value={formatINR(emi * months)} /><SummaryCell label="Total interest" value={formatINR(emi * months - loan)} /></div><div className={`mt-3 flex items-start gap-2 rounded-lg p-3 text-[9px] leading-5 ${eligible ? "bg-[#edf6f0] text-[#456b4e]" : "bg-[#fff4e3] text-[#8d6a30]"}`}><Scale size={13} className="mt-0.5 shrink-0" /><span><strong>{eligible ? "Indicative eligibility fits." : "Affordability gap."}</strong> At a 50% income-to-EMI threshold, estimated borrowing capacity is {formatINR(eligibleLoan)}. Lender assessment and fees are not included.</span></div></Panel>
      <Panel className="overflow-hidden"><div className="border-b border-line px-4 py-3"><h3 className="text-[11px] font-semibold">Amortization schedule</h3><p className="mt-0.5 text-[9px] text-muted">First 24 months · rounded to nearest rupee</p></div><div className="max-h-[370px] overflow-auto"><table className="w-full min-w-[450px] text-left"><thead className="sticky top-0 bg-[#fbfcfb]"><tr className="text-[8px] uppercase tracking-[.5px] text-[#929d95]"><th className="px-3 py-2.5">Month</th><th className="px-3 py-2.5">EMI</th><th className="px-3 py-2.5">Principal</th><th className="px-3 py-2.5">Interest</th><th className="px-3 py-2.5">Balance</th></tr></thead><tbody className="divide-y divide-[#eff2ef]">{schedule.map((row) => <tr key={row.month} className="text-[9px]"><td className="px-3 py-2 font-medium">{row.month}</td><td className="px-3 py-2">{formatINR(row.emi)}</td><td className="px-3 py-2 text-[#31734d]">{formatINR(row.principal)}</td><td className="px-3 py-2 text-[#9b7540]">{formatINR(row.interest)}</td><td className="px-3 py-2">{formatINR(row.balance)}</td></tr>)}</tbody></table></div></Panel></div>
    <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2"><Panel className="p-4 md:p-5"><div className="mb-3 flex items-center gap-2"><FileText size={15} className="text-[#63806a]" /><div><h3 className="text-[11px] font-semibold">Shareable property pitch sheet</h3><p className="mt-0.5 text-[9px] text-muted">Copy a clean client brief with current price and property facts.</p></div></div><div className="flex gap-2"><select value={pitchId} onChange={(event) => setPitchId(event.target.value)} className="h-9 min-w-0 flex-1 rounded-md border border-line bg-white px-2.5 text-[9px] outline-none">{listings.map((listing) => <option value={listing.id} key={listing.id}>{listing.title} · {listing.market}</option>)}</select><button onClick={copyPitch} className="flex h-9 items-center gap-1.5 rounded-md bg-forest px-3 text-[9px] font-semibold text-white"><Check size={13} /> Copy pitch</button></div><div className="mt-3 rounded-lg border border-[#e9ede9] bg-[#fbfcfb] p-3"><div className="text-[10px] font-semibold">{pitchListing.title}</div><div className="mt-1 text-[9px] text-muted">{pitchListing.market} · {pitchListing.transaction} · {pitchListing.assetClass}</div><div className="mt-2 flex flex-wrap gap-3 text-[9px] text-[#55645a]"><span>{amountLabel(pitchListing.askingL, pitchListing.transaction)}</span><span>{pitchListing.carpetArea?.toLocaleString("en-IN") ?? "Area on request"} carpet sq.ft.</span><span>{pitchListing.furnishing ?? "Furnishing on request"}</span></div></div></Panel>
      <Panel className="p-4 md:p-5"><div className="mb-3 flex items-center gap-2"><Download size={15} className="text-[#63806a]" /><div><h3 className="text-[11px] font-semibold">Portfolio exports</h3><p className="mt-0.5 text-[9px] text-muted">Portable inventory and mandate snapshots for reporting.</p></div></div><div className="grid grid-cols-2 gap-2"><button onClick={exportCSV} className="flex h-10 items-center justify-center gap-2 rounded-md border border-line text-[9px] font-semibold text-[#56645a] hover:bg-[#fafbfa]"><Download size={13} /> Inventory CSV</button><button onClick={exportJSON} className="flex h-10 items-center justify-center gap-2 rounded-md border border-line text-[9px] font-semibold text-[#56645a] hover:bg-[#fafbfa]"><FileJson2 size={13} /> Portfolio JSON</button></div><div className="mt-3 flex gap-2 text-[8px] text-muted"><span className="rounded bg-[#f1f4f1] px-2 py-1">{listings.length} listings</span><span className="rounded bg-[#f1f4f1] px-2 py-1">{mandates.length} mandates</span><span className="rounded bg-[#f1f4f1] px-2 py-1">UTF-8 · local download</span></div></Panel></div>
    <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#e8eee9] bg-[#f5f8f5] p-3 text-[9px] leading-5 text-[#65756a]"><AlertTriangle size={12} className="mt-0.5 shrink-0" />EMI and eligibility figures are illustrative estimates, not lender approval or financial advice. Export files are generated in the browser and do not leave this device.</div>
  </div>;
}

function NumberField({ label, value, onChange, step = 1 }: { label: string; value: number; onChange: (value: number) => void; step?: number }) {
  return <label className="block"><span className="mb-1.5 block text-[8px] font-semibold text-[#748078]">{label}</span><input type="number" min="0" step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} className="h-8 w-full rounded-md border border-line px-2.5 text-[10px] font-medium outline-none focus:border-[#9bc5aa] focus:ring-2 focus:ring-[#e7f2eb]" /></label>;
}
function SummaryCell({ label, value }: { label: string; value: string }) { return <div className="rounded-md border border-[#edf0ed] bg-[#fbfcfb] px-2.5 py-2"><div className="text-[8px] text-muted">{label}</div><div className="mt-1 text-[10px] font-bold text-[#3c4c41]">{value}</div></div>; }
function MiniStat({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Building2 }) { return <div className="rounded-lg border border-line bg-white p-3"><div className="flex items-center justify-between text-[9px] text-muted"><span>{label}</span><Icon size={13} className="text-[#709079]" /></div><div className="mt-2 font-display text-[18px] font-bold">{value}</div></div>; }
function SplitBar({ label, value, total, color }: { label: string; value: number; total: number; color: string }) { return <div><div className="mb-1 flex justify-between text-[8px]"><span className="text-[#657168]">{label}</span><span className="font-semibold">{formatINR(value)}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-[#f0f3f0]"><div className={`h-full rounded-full ${color}`} style={{ width: `${total ? Math.min(value / total * 100, 100) : 0}%` }} /></div></div>; }
function EmptyPanel({ title, detail }: { title: string; detail: string }) { return <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#dfe6e0] bg-white py-8 text-center"><Search size={16} className="mb-2 text-[#83948a]" /><div className="text-[10px] font-semibold">{title}</div><div className="mt-1 text-[9px] text-muted">{detail}</div></div>; }
function formatClock(minutes: number) { return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`; }
function saveTextFile(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
