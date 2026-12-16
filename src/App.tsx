import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import LandingPage from "./LandingPage";
import { Coins, AlertCircle, ArrowDownLeft, ArrowDownRight, ArrowUpRight, Check, ChevronDown, Copy, ExternalLink, Plus, RefreshCw, ShieldCheck, Trash2, Wallet as WalletIcon, X } from "lucide-react";
import { isAddress } from "viem";
import { ASSETS, EXPLORER_URL } from "./config";
import type { Portfolio, Wallet } from "./types";
import { createWallet, loadActiveWalletId, loadWallets, normalizeAddress, saveActiveWalletId, saveWallets } from "./lib/wallets";
import { fetchBalances, verifyAssets, verifyNetwork, type ContractCheck } from "./services/arc";
import { getMarketChanges, getPrices } from "./services/prices";
import { calculatePortfolio } from "./services/portfolio";
import { usdDisplay } from "./lib/decimal";
import { getAssetPriceHistory, type AssetPricePoint } from "./services/prices";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

function useWallets() {
  const [wallets, setWallets] = useState<Wallet[]>(() => loadWallets());
  const [activeId, setActiveId] = useState<string | null>(() => loadActiveWalletId());
  const activeWallet = wallets.find(wallet => wallet.id === activeId) ?? wallets[0] ?? null;

  useEffect(() => {
    if (wallets.length && (!activeId || !wallets.some(wallet => wallet.id === activeId))) {
      setActiveId(wallets[0].id);
      saveActiveWalletId(wallets[0].id);
    }
    if (!wallets.length && activeId) {
      setActiveId(null);
      saveActiveWalletId(null);
    }
  }, [wallets, activeId]);

  const update = (next: Wallet[], nextActive: string | null) => {
    saveWallets(next);
    saveActiveWalletId(nextActive);
    setWallets(next);
    setActiveId(nextActive);
  };
  return { wallets, activeId: activeWallet?.id ?? null, activeWallet, update };
}

function RouteMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    const isPrivateRoute = pathname === "/dashboard" || pathname === "/add-wallet";
    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const title = isPrivateRoute ? "Trarc — Portfolio tracker" : "Trarc — Your Arc portfolio, one clear view";

    document.title = title;
    if (robots) robots.content = isPrivateRoute ? "noindex, follow" : "index, follow, max-image-preview:large";

    return () => {
      if (robots) robots.content = "index, follow, max-image-preview:large";
    };
  }, [pathname]);

  return null;
}

function AppShell({ children }: { children: ReactNode }) {
  return <div className="app-shell">{children}</div>;
}

function AddWalletPage({ onAdd, wallets }: { onAdd: (wallet: Wallet) => void; wallets: Wallet[] }) {
  const [address, setAddress] = useState("");
  const [label, setLabel] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function pasteAddress() {
    try {
      const value = await navigator.clipboard.readText();
      if (!value.trim()) {
        setError("Clipboard is empty.");
        return;
      }
      setAddress(value.trim());
      setError("");
    } catch {
      setError("Clipboard access is unavailable. Paste the address into the field.");
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const candidate = address.trim();
    if (!isAddress(candidate)) {
      setError("Enter a valid EVM wallet address.");
      return;
    }
    if (wallets.some(wallet => normalizeAddress(wallet.address) === normalizeAddress(candidate))) {
      setError("This wallet is already saved. Select it from your wallet list.");
      return;
    }
    setBusy(true);
    try {
      onAdd(createWallet(candidate, label.trim() || undefined));
      navigate("/dashboard", { replace: true });
    } catch {
      setError("The wallet could not be saved. Check browser storage permissions.");
      setBusy(false);
    }
  }

  return <AppShell><main className="entry-layout">
    <div className="entry-brand"><img src={`${import.meta.env.BASE_URL}assets/brand/trarc-mark-light.svg`} alt="Trarc" /></div>
    <section className="entry-card">
      <h1>Track your<br /><span>Arc portfolio.</span></h1>
      <p className="entry-copy">Add a public wallet address to see its supported assets and balances.</p>
      <form onSubmit={submit} className="wallet-form">
        <label htmlFor="wallet-address">Wallet address</label>
        <div className="input-wrap"><WalletIcon size={18} /><input id="wallet-address" autoComplete="off" spellCheck={false} placeholder="0x..." value={address} onChange={event => setAddress(event.target.value)} /><button className="input-action" type="button" onClick={() => void pasteAddress()} aria-label="Paste wallet address">Paste</button></div>
        <label htmlFor="wallet-label">Wallet name <span className="optional">(optional)</span></label>
        <div className="input-wrap"><input id="wallet-label" maxLength={32} placeholder="My wallet" value={label} onChange={event => setLabel(event.target.value)} /></div>
        {error && <div className="form-error"><AlertCircle size={15} />{error}</div>}
        <button className="button button-primary button-wide" type="submit" disabled={busy || !address.trim()}>{busy ? "Adding wallet…" : "Add wallet"}<ArrowDownLeft size={17} /></button>
      </form>
      <div className="entry-foot"><ShieldCheck size={15} /><span>No connection, signature or private key required.</span></div>
      {wallets.length > 0 && <button className="entry-back" type="button" onClick={() => navigate("/dashboard")}>Back to portfolio</button>}
    </section>
    <div className="entry-bottom"><a href={EXPLORER_URL} target="_blank" rel="noreferrer">BLOCK EXPLORER <ExternalLink size={11} /></a></div>
  </main></AppShell>;
}

function App() {
  const { wallets, activeWallet, activeId, update } = useWallets();
  const navigate = useNavigate();
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshError, setRefreshError] = useState("");
  const [contractChecks, setContractChecks] = useState<ContractCheck[]>([]);
  const [walletMenu, setWalletMenu] = useState(false);
  const [management, setManagement] = useState(false);
  const [renameValue, setRenameValue] = useState("");
  const [marketChanges, setMarketChanges] = useState<Record<string, number | null>>({});
  const [assetLogos, setAssetLogos] = useState<Record<string, string>>({});
  const [expandedAssetId, setExpandedAssetId] = useState<string | null>(null);
  const [copiedWalletId, setCopiedWalletId] = useState<string | null>(null);
  const [renameTarget, setRenameTarget] = useState<string | null>(null);
  const [walletToRemove, setWalletToRemove] = useState<Wallet | null>(null);
  const requestId = useRef(0);
  const inFlight = useRef<{ walletId: string; request: number } | null>(null);
  const activeWalletRef = useRef(activeWallet);
  activeWalletRef.current = activeWallet;
  const contractChecksRef = useRef(contractChecks);
  contractChecksRef.current = contractChecks;
  const lastWalletId = useRef<string | null>(null);

  const refresh = useCallback(async (force = false) => {
    const wallet = activeWalletRef.current;
    if (!wallet) return;
    const walletId = wallet.id;
    if (inFlight.current?.walletId === walletId) return;
    const request = ++requestId.current;
    inFlight.current = { walletId, request };
    setLoading(true);
    setRefreshError("");
    try {
      await verifyNetwork();
      let checks = contractChecksRef.current;
      if (checks.length === 0 || force) {
        checks = await verifyAssets();
        if (request !== requestId.current) return;
        contractChecksRef.current = checks;
        setContractChecks(checks);
      }
      const [balanceResult, priceResult, marketResult] = await Promise.all([
        fetchBalances(wallet.address, checks),
        getPrices(),
        getMarketChanges(),
      ]);
      if (request !== requestId.current || walletId !== activeId) return;
      setMarketChanges(marketResult);
      setAssetLogos(priceResult.assetLogos);
      const calculated = calculatePortfolio(balanceResult.holdings, priceResult.eurUsd, priceResult.assetPrices);
      const errors = [...balanceResult.errors, ...(priceResult.error ? [`EURC price unavailable: ${priceResult.error}`] : [])];
      setPortfolio({
        ...calculated,
        hasUnpricedAssets: calculated.hasUnpricedAssets,
        hasIncompleteData: calculated.hasUnpricedAssets || errors.length > 0,
        errors,
        updatedAt: Date.now(),
      });
      if (!balanceResult.holdings.length) setRefreshError("No asset balances could be retrieved.");
    } catch (error) {
      if (request !== requestId.current) return;
      setRefreshError(error instanceof Error ? error.message : "Unable to load this portfolio.");
    } finally {
      if (inFlight.current?.request === request) inFlight.current = null;
      if (request === requestId.current) {
        setLoading(false);
      }
    }
  }, [activeId]);

  useEffect(() => {
    if (!activeWallet) {
      requestId.current++;
      inFlight.current = null;
      setPortfolio(null);
      setLoading(false);
      return;
    }
    if (lastWalletId.current !== activeWallet.id) {
      lastWalletId.current = activeWallet.id;
      setPortfolio(null);
    }
    void refresh();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 15_000);
    const onVisibility = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      requestId.current++;
    };
  }, [activeWallet?.id, refresh]);

  const nonZeroHoldings = useMemo(() => portfolio?.holdings.filter(holding => holding.rawBalance > 0n) ?? [], [portfolio]);
  const expandedAsset = expandedAssetId ? ASSETS.find(asset => asset.id === expandedAssetId) ?? null : null;

  async function copyWalletAddress(wallet: Wallet) {
    try {
      await navigator.clipboard.writeText(wallet.address);
      setCopiedWalletId(wallet.id);
      window.setTimeout(() => setCopiedWalletId(current => current === wallet.id ? null : current), 1600);
    } catch {
      setCopiedWalletId(null);
    }
  }

  function toggleAssetHistory(assetId: string) {
    setExpandedAssetId(current => current === assetId ? null : assetId);
  }

  function addWallet(wallet: Wallet) {
    update([...wallets, wallet], wallet.id);
  }

  function switchWallet(wallet: Wallet) {
    requestId.current++;
    inFlight.current = null;
    setPortfolio(null);
    update(wallets, wallet.id);
    setWalletMenu(false);
    setManagement(false);
  }

  function removeWallet(wallet: Wallet) {
    requestId.current++;
    inFlight.current = null;
    setPortfolio(null);
    const remaining = wallets.filter(item => item.id !== wallet.id);
    const nextActive = wallet.id === activeId ? remaining[0]?.id ?? null : activeId;
    update(remaining, nextActive);
    setManagement(false);
    setWalletMenu(false);
    if (!remaining.length) navigate("/add-wallet");
  }

  function renameWallet(wallet: Wallet) {
    const label = renameValue.trim();
    if (!label) return;
    update(wallets.map(item => item.id === wallet.id ? { ...item, label } : item), activeId);
    setRenameValue("");
  }


  if (!wallets.length) return <><RouteMetadata /><Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/dashboard" element={<Navigate to="/add-wallet" replace />} />
    <Route path="/add-wallet" element={<AddWalletPage wallets={wallets} onAdd={addWallet} />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></>;

  return <><RouteMetadata /><Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/add-wallet" element={<AddWalletPage wallets={wallets} onAdd={addWallet} />} />
    <Route path="/dashboard" element={<AppShell><div className="dashboard">
      <header className="topbar">
        <Link to="/" className="wordmark" aria-label="Trarc home">
          <span className="brand-logo brand-logo-dark" aria-hidden="true">
            <img src={`${import.meta.env.BASE_URL}assets/brand/trarc-mark-dark.svg`} alt="" />
            <img src={`${import.meta.env.BASE_URL}assets/brand/trarc-wordmark-dark.svg`} alt="" />
          </span>
          <span className="brand-logo brand-logo-light" aria-hidden="true">
            <img src={`${import.meta.env.BASE_URL}assets/brand/trarc-mark-light.svg`} alt="" />
            <img src={`${import.meta.env.BASE_URL}assets/brand/trarc-wordmark-light.svg`} alt="" />
          </span>
        </Link>
        <div className="topbar-right">
          
          <div className="wallet-control">
            <button className="wallet-trigger" onClick={() => setWalletMenu(value => !value)} aria-expanded={walletMenu}><span className="wallet-avatar"><WalletIcon size={16} /></span><span className="wallet-trigger-copy"><strong>{activeWallet?.label}</strong><small>{shortAddress(activeWallet?.address || "")}</small></span><ChevronDown size={15} /></button>
            {walletMenu && <div className="wallet-menu">
              <div className="menu-heading">YOUR WALLETS</div>
              {wallets.map(wallet => <button key={wallet.id} className={wallet.id === activeId ? "wallet-option active" : "wallet-option"} onClick={() => switchWallet(wallet)}><span className="wallet-option-main"><strong>{wallet.label}</strong><small>{shortAddress(wallet.address)}</small></span>{wallet.id === activeId && <Check size={16} />}</button>)}
              <div className="menu-divider" />
              <button className="menu-action" onClick={() => { setWalletMenu(false); navigate("/add-wallet"); }}><Plus size={16} />Add wallet</button>
              <button className="menu-action" onClick={() => { setWalletMenu(false); setManagement(true); }}><WalletIcon size={16} />Manage wallets</button>
            </div>}
          </div>
          <button className="icon-button refresh-button" onClick={() => void refresh(true)} disabled={loading} aria-label="Refresh portfolio"><RefreshCw size={17} className={loading ? "spin" : ""} /></button>
        </div>
      </header>

      <main className="main-content">
        <div className="page-heading"><div><div className="eyebrow">YOUR PORTFOLIO</div><h1>Overview</h1></div></div>

        {refreshError && <div className="notice notice-error"><AlertCircle size={17} /><span>{refreshError}</span><button onClick={() => void refresh(true)}>Retry</button></div>}

        <section className="overview-grid">
          <div className="value-card">
            <div className="card-label">TOTAL PORTFOLIO VALUE <span className="value-indicator">USD</span></div>
            {loading && !portfolio ? <div className="skeleton value-skeleton" /> : <div className="portfolio-value">{portfolio ? usdDisplay(portfolio.totalUsd) : "—"}</div>}
            <div className="value-footer"><span>Active wallet</span><strong>{shortAddress(activeWallet?.address || "")}</strong></div>
          </div>
          <div className="allocation-card">
            <div className="card-topline"><div><div className="card-label">ASSET ALLOCATION</div></div></div>
            {loading && !portfolio ? <div className="skeleton chart-skeleton" /> : <AllocationChart holdings={nonZeroHoldings} />}
            <div className="allocation-legend">{nonZeroHoldings.filter(item => item.valueUsd !== null).map((holding, index) => <div key={holding.asset.id}><span className={`legend-dot color-${index % 4}`} />{holding.asset.symbol}<strong>{holding.allocation?.toFixed(1) ?? "0.0"}%</strong></div>)}</div>
          </div>
        </section>

        <section className="holdings-section">
          <div className="section-heading"><div><div className="card-label">PORTFOLIO</div><h2>Your holdings</h2></div><span className="asset-count">{nonZeroHoldings.length} {nonZeroHoldings.length === 1 ? "ASSET" : "ASSETS"}</span></div>
          {expandedAsset && <AssetHistoryPanel asset={expandedAsset} onClose={() => setExpandedAssetId(null)} />}
          <div className="holdings-table">
            <div className="holdings-head"><span>ASSET</span><span>PRICE</span><span>BALANCE</span><span>VALUE</span><span>ALLOCATION</span></div>
            {loading && !portfolio ? <div className="loading-rows"><div className="skeleton" /><div className="skeleton" /></div> : nonZeroHoldings.length ? nonZeroHoldings.map(holding => <div className={expandedAssetId === holding.asset.id ? "holding-row selected" : "holding-row"} key={holding.asset.id} role="button" tabIndex={0} aria-expanded={expandedAssetId === holding.asset.id} aria-label={`${holding.asset.name} price history`} onClick={() => toggleAssetHistory(holding.asset.id)} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggleAssetHistory(holding.asset.id); } }}>
              <div className="asset-cell"><AssetIcon symbol={holding.asset.symbol} logoUrl={assetLogos[holding.asset.id]} /><div><strong>{holding.asset.name}</strong><div className="asset-meta"><small>{holding.asset.symbol}</small><AssetChange change={marketChanges[holding.asset.id]} /></div></div></div>
              <div className="table-price">{holding.priceUsd ? usdDisplay(holding.priceUsd) : "Unavailable"}</div>
              <div className="table-balance">{holding.balance} <span>{holding.asset.symbol}</span></div>
              <div className="table-value">{holding.valueUsd ? usdDisplay(holding.valueUsd) : "—"}</div>
              <div className="table-allocation">{holding.allocation === null ? "—" : `${holding.allocation.toFixed(1)}%`} <ChevronDown size={13} className={expandedAssetId === holding.asset.id ? "holding-chevron open" : "holding-chevron"} /></div>
            </div>) : <div className="empty-state"><div className="empty-icon"><WalletIcon size={21} /></div><strong>{loading ? "Loading holdings" : "No supported assets found"}</strong></div>}
          </div>
          {portfolio?.errors.map(error => <div className="subtle-error" key={error}><AlertCircle size={13} />{error}</div>)}
          <div className="holdings-footer"><span>Last updated {portfolio ? formatTime(portfolio.updatedAt) : "—"}</span></div>
        </section>

        <section className="holdings-section all-assets-section">
          <div className="section-heading"><div><div className="card-label">ASSET CATALOG</div><h2>All assets</h2></div><span className="asset-count">{ASSETS.length} ASSETS</span></div>
          <div className="holdings-table">
            <div className="holdings-head all-assets-head"><span>ASSET</span><span>PRICE</span><span>BALANCE</span><span>VALUE</span></div>
            {!portfolio ? <div className="loading-rows"><div className="skeleton" /><div className="skeleton" /></div> : ASSETS.map(asset => {
              const holding = portfolio.holdings.find(item => item.asset.id === asset.id);
              const unavailable = !holding;
              const price = holding?.priceUsd ?? (asset.referencePrice === "usd-one" ? "1.00000000" : null);
              return <div className="holding-row all-assets-row" key={asset.id}>
                <div className="asset-cell"><AssetIcon symbol={asset.symbol} logoUrl={assetLogos[asset.id]} /><div><strong>{asset.name}</strong><div className="asset-meta"><small>{asset.symbol}</small><AssetChange change={marketChanges[asset.id]} /></div></div></div>
                <div className="table-price">{price ? usdDisplay(price) : "Unavailable"}</div>
                <div className="table-balance">{unavailable ? "Unavailable" : holding.balance} {!unavailable && <span>{asset.symbol}</span>}</div>
                <div className="table-value">{unavailable || !holding.valueUsd ? "—" : usdDisplay(holding.valueUsd)}</div>
              </div>;
            })}
          </div>
        </section>
        <footer className="dashboard-footer"><img className="dashboard-footer-logo" src={`${import.meta.env.BASE_URL}assets/brand/trarc-wordmark-light.svg`} alt="Trarc" /><a href="https://coinpaprika.com/" target="_blank" rel="noreferrer">Powered by CoinPaprika</a><a href={EXPLORER_URL} target="_blank" rel="noreferrer">View explorer <ExternalLink size={12} /></a></footer>
      </main>

      {management && activeWallet && <div className="modal-backdrop" onClick={() => setManagement(false)}><section className="manage-modal" onClick={event => event.stopPropagation()}>
        <div className="modal-heading"><div><div className="card-label">WALLET MANAGEMENT</div><h2>Manage wallets</h2></div><button className="icon-button" onClick={() => setManagement(false)} aria-label="Close"><X size={18} /></button></div>
        {wallets.map(wallet => <div className="manage-wallet" key={wallet.id}><div className="manage-wallet-info"><strong>{wallet.label}{wallet.id === activeId && <span className="active-tag">ACTIVE</span>}</strong><small>{shortAddress(wallet.address)}</small></div><div className="manage-actions"><button className="copy-address-action" onClick={() => void copyWalletAddress(wallet)} aria-label={`Copy ${wallet.label} address`} title={copiedWalletId === wallet.id ? "Copied" : "Copy address"}>{copiedWalletId === wallet.id ? <Check size={15} /> : <Copy size={15} />}</button><button className="text-action" onClick={() => { setRenameValue(wallet.label); setRenameTarget(wallet.id); }}>Rename</button><button className="danger-action" onClick={() => setWalletToRemove(wallet)} aria-label={`Remove ${wallet.label}`}><Trash2 size={15} /></button></div></div>)}
        {renameTarget && <form className="rename-form" onSubmit={event => { event.preventDefault(); const target = wallets.find(wallet => wallet.id === renameTarget); if (target) renameWallet(target); setRenameTarget(null); }}><input value={renameValue} onChange={event => setRenameValue(event.target.value)} maxLength={32} aria-label="Wallet label" /><button className="button button-primary" type="submit">Save label</button><button className="text-action" type="button" onClick={() => setRenameTarget(null)}>Cancel</button></form>}
        <button className="button button-secondary button-wide" onClick={() => { setManagement(false); navigate("/add-wallet"); }}><Plus size={16} />Add another wallet</button>
      </section></div>}
      {walletToRemove && <div className="modal-backdrop" onClick={() => setWalletToRemove(null)}>
        <section className="confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="remove-wallet-title" aria-describedby="remove-wallet-description" onClick={event => event.stopPropagation()}>
          <div className="confirm-icon"><Trash2 size={19} /></div>
          <h2 id="remove-wallet-title">Remove wallet?</h2>
          <p id="remove-wallet-description">Remove <strong>{walletToRemove.label}</strong> from Trarc? This only removes the saved address from this browser. It does not affect the wallet itself.</p>
          <div className="confirm-actions">
            <button className="button button-secondary" onClick={() => setWalletToRemove(null)}>Cancel</button>
            <button className="button button-danger" onClick={() => { const wallet = walletToRemove; setWalletToRemove(null); removeWallet(wallet); }}>Remove wallet</button>
          </div>
        </section>
      </div>}
    </div></AppShell>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></>;
}


function AssetIcon({ symbol, logoUrl }: { symbol: string; logoUrl?: string }) {
  const [failed, setFailed] = useState(false);
  const coinIds: Record<string, string> = { USDC: "usd-coin", WUSDC: "usd-coin", USDT: "tether", EURC: "euro-coin" };
  const legacyCoinId = coinIds[symbol];
  const src = logoUrl || (legacyCoinId ? `https://coin-logos.simplr.sh/images/${legacyCoinId}/standard.png` : null);
  return <div className="token-icon" role="img" aria-label={`${symbol} token logo`}>
    {src && !failed ? <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} /> : <Coins size={18} aria-hidden="true" />}
  </div>;
}

function AssetChange({ change }: { change: number | null | undefined }) {
  if (change === null || change === undefined || !Number.isFinite(change)) {
    return <span className="asset-change unavailable">—</span>;
  }
  const positive = change > 0;
  const negative = change < 0;
  return <span className={`asset-change ${positive ? "positive" : negative ? "negative" : "neutral"}`}>
    {positive ? <ArrowUpRight size={13} /> : negative ? <ArrowDownRight size={13} /> : null}
    {`${Math.abs(change).toFixed(2)}%`}
  </span>;
}

function AssetHistoryPanel({ asset, onClose }: { asset: (typeof ASSETS)[number]; onClose: () => void }) {
  const [points, setPoints] = useState<AssetPricePoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setLoading(true); setError(""); setPoints([]);
    getAssetPriceHistory(asset.id).then(data => { if (active) setPoints(data); }).catch(reason => { if (active) setError(reason instanceof Error ? reason.message : "Unable to load historical prices."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [asset.id]);
  const first = points[0]?.price; const last = points[points.length - 1]?.price;
  const change = first && last ? ((last - first) / first) * 100 : null;
  const money = (value: number) => new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: value < 1 ? 6 : 2 }).format(value);
  return <section className="asset-history-panel" aria-label={`${asset.name} seven-day market price`}>
    <div className="asset-history-heading"><div><div className="card-label">7-DAY MARKET PRICE</div><h3>{asset.name} <span>{asset.symbol}</span></h3></div><div className="asset-history-summary">{last !== undefined && <><strong>{money(last)}</strong><span className={change === null ? "" : change >= 0 ? "positive" : "negative"}>{change === null ? "" : `${change >= 0 ? "+" : ""}${change.toFixed(2)}% over 7 days`}</span></>}<button type="button" className="history-close" onClick={onClose} aria-label="Collapse price chart"><X size={16} /></button></div></div>
    {loading ? <div className="history-state">Loading market history…</div> : error ? <div className="history-state history-error">{error}</div> : <div className="asset-history-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={points} margin={{ top: 12, right: 12, bottom: 0, left: 8 }}><CartesianGrid stroke="#263443" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="timestamp" tickFormatter={value => new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" })} tick={{ fill: "#8192a4", fontSize: 10 }} axisLine={false} tickLine={false} minTickGap={24} /><YAxis domain={["auto", "auto"]} tickFormatter={value => money(Number(value))} tick={{ fill: "#8192a4", fontSize: 10 }} axisLine={false} tickLine={false} width={78} /><Tooltip content={({ active, payload, label }) => active && payload?.length ? <div className="history-tooltip"><strong>{money(Number(payload[0].value))}</strong><span>{new Date(String(label)).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}</span></div> : null} /><Line type="linear" dataKey="price" stroke="#4b9fe8" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: "#8bc8ff", stroke: "#121a24", strokeWidth: 2 }} /></LineChart></ResponsiveContainer></div>}
    <div className="history-footnote">Market-wide USD price · CoinPaprika · Daily observations</div>
  </section>;
}

function AllocationChart({ holdings }: { holdings: Portfolio["holdings"] }) {
  const values = holdings.filter(item => item.allocation !== null && item.allocation > 0);
  if (!values.length) return <div className="chart-empty">Allocation appears when priced assets are available.</div>;
  let cursor = 0;
  const stops = values.map((item, index) => {
    const start = cursor;
    cursor += item.allocation ?? 0;
    return `var(--token-${index % 4}) ${start}% ${cursor}%`;
  });
  return <div className="chart-wrap"><div className="donut" style={{ background: `conic-gradient(${stops.join(", ")})` }}><div className="donut-hole"><strong>{values.length}</strong><span>ASSETS</span></div></div></div>;
}

function shortAddress(address: string) {
  return address ? `${address.slice(0, 6)}…${address.slice(-4)}` : "";
}
function formatTime(timestamp: number) {
  return new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(timestamp);
}

export default App;
