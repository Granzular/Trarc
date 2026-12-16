import { useState } from "react";
import { ArrowRight, ArrowUpRight, ArrowDownRight, ChevronDown, ExternalLink, Menu, ShieldCheck, Wallet, PieChart, Layers3, Eye, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { ASSETS, EXPLORER_URL } from "./config";
import "./landing.css";

const faqs = [
  ["What is Trarc?", "Trarc is a portfolio tracker for supported assets on Arc Testnet. Add a public wallet address to view its configured asset balances and portfolio breakdown."],
  ["Do I need to connect my wallet?", "No. You only need a public EVM wallet address. Trarc does not ask you to connect a wallet, approve access, or sign messages."],
  ["Can I send or trade assets with Trarc?", "No. Trarc is designed for portfolio visibility. It does not provide transaction, trading, swap, or transfer functionality."],
  ["Which assets can I track?", "Trarc supports a curated set of configured assets on Arc Testnet. The dashboard shows the supported asset list; it does not scan every token contract on the network."],
  ["Where are my saved wallet addresses stored?", "Saved addresses, labels, and your selected wallet are stored locally in your browser. Trarc does not require an account."],
  ["How are portfolio values calculated?", "Values use available reference market and exchange-rate data. If a reliable price is unavailable for an asset, Trarc leaves it unpriced rather than inventing a value."]
];

const features = [
  {
    number: "01",
    title: "A clear view of your holdings",
    body: "See supported asset balances and their available reference values together, without switching between token pages.",
    icon: Layers3,
    visual: "holdings"
  },
  {
    number: "02",
    title: "Keep multiple wallets organised",
    body: "Save public addresses, give them useful labels, and move between wallets from one dashboard.",
    icon: Wallet,
    visual: "wallet"
  },
  {
    number: "03",
    title: "Understand your allocation",
    body: "See how priced assets contribute to your portfolio and identify the make-up of your holdings.",
    icon: PieChart,
    visual: "allocation"
  },
  {
    number: "04",
    title: "Designed to be read-only",
    body: "Trarc reads public blockchain data. Your wallet stays separate, and your keys remain under your control.",
    icon: ShieldCheck,
    visual: "security"
  },
  {
    number: "05",
    title: "Focused on Arc Testnet",
    body: "A curated Arc Testnet asset registry keeps the experience focused on the network and assets Trarc supports.",
    icon: Eye,
    visual: "network"
  }
];


const snapshotHoldings = [
  { symbol: "USDC", name: "USD Coin", price: "$1.00", balance: "2,450.00", value: "$2,450.00", allocation: "62.8%", change: "+0.02%", tone: "positive", color: 0 },
  { symbol: "EURC", name: "Euro Coin", price: "$1.08", balance: "850.00", value: "$918.00", allocation: "23.5%", change: "-0.14%", tone: "negative", color: 1 },
  { symbol: "USDT", name: "Tether", price: "$1.00", balance: "535.00", value: "$535.00", allocation: "13.7%", change: "+0.01%", tone: "positive", color: 2 }
];

function SnapshotAssetIcon({ symbol }: { symbol: string }) {
  const logo = symbol === "USDC" ? "usd-coin" : symbol === "EURC" ? "euro-coin" : "tether";
  return <div className="token-icon lp-snapshot-token" aria-hidden="true"><img src={`https://coin-logos.simplr.sh/images/${logo}/standard.png`} alt="" /></div>;
}

function SnapshotHoldings({ compact = false }: { compact?: boolean }) {
  return <section className={`holdings-section lp-snapshot-holdings ${compact ? "lp-snapshot-holdings-compact" : ""}`}>
    <div className="section-heading"><div><div className="card-label">PORTFOLIO</div><h2>Your holdings</h2></div><span className="asset-count">3 ASSETS</span></div>
    <div className="holdings-table">
      <div className="holdings-head"><span>ASSET</span><span>PRICE</span><span>BALANCE</span><span>VALUE</span><span>ALLOCATION</span></div>
      {snapshotHoldings.map((holding) => <div className="holding-row" key={holding.symbol}>
        <div className="asset-cell"><SnapshotAssetIcon symbol={holding.symbol}/><div><strong>{holding.name}</strong><div className="asset-meta"><small>{holding.symbol}</small><span className={`asset-change ${holding.tone}`}>{holding.tone === "positive" ? <ArrowUpRight size={13}/> : <ArrowDownRight size={13}/>}{holding.change.replace(/[+-]/, "")}</span></div></div></div>
        <div className="table-price">{holding.price}</div><div className="table-balance">{holding.balance} <span>{holding.symbol}</span></div>
        <div className="table-value">{holding.value}</div><div className="table-allocation">{holding.allocation}</div>
      </div>)}
    </div>
    {!compact && <div className="holdings-footer"><span>Last updated 10:42:18</span></div>}
  </section>;
}

function DashboardSnapshot() {
  return <div className="lp-dashboard-frame lp-dashboard-frame-hero" aria-label="Trarc dashboard snapshot with illustrative portfolio data">
    <div className="dashboard lp-snapshot-dashboard">
      <header className="topbar"><div className="brand-logo brand-logo-dark" aria-hidden="true"><img src={`${import.meta.env.BASE_URL}assets/brand/trarc-mark-dark.svg`} alt="" /><img src={`${import.meta.env.BASE_URL}assets/brand/trarc-wordmark-dark.svg`} alt="" /></div><div className="brand-logo brand-logo-light" aria-hidden="true"><img src={`${import.meta.env.BASE_URL}assets/brand/trarc-mark-light.svg`} alt="" /><img src={`${import.meta.env.BASE_URL}assets/brand/trarc-wordmark-light.svg`} alt="" /></div><div className="topbar-right"><div className="wallet-control"><div className="wallet-trigger"><span className="wallet-avatar"><Wallet size={16}/></span><span className="wallet-trigger-copy"><strong>Primary wallet</strong><small>0x71C…9A42</small></span><ChevronDown size={15}/></div></div><span className="icon-button"><RefreshCw size={17}/></span></div></header>
      <main className="main-content">
        <div className="page-heading"><div><div className="eyebrow">YOUR PORTFOLIO</div><h1>Overview</h1></div></div>
        <section className="overview-grid">
          <div className="value-card"><div className="card-label">TOTAL PORTFOLIO VALUE <span className="value-indicator">USD</span></div><div className="portfolio-value">$3,903.00</div><div className="value-footer"><span>Active wallet</span><strong>0x71C2…9A42</strong></div></div>
          <div className="allocation-card"><div className="card-topline"><div className="card-label">ASSET ALLOCATION</div></div><div className="chart-wrap"><div className="donut lp-snapshot-donut"><div className="donut-hole"><strong>3</strong><span>ASSETS</span></div></div></div><div className="allocation-legend"><div><span className="legend-dot color-0"/>USDC<strong>62.8%</strong></div><div><span className="legend-dot color-1"/>EURC<strong>23.5%</strong></div><div><span className="legend-dot color-2"/>USDT<strong>13.7%</strong></div></div></div>
        </section>
        <SnapshotHoldings/>
        <div className="lp-snapshot-disclaimer">Illustrative portfolio data · Interface snapshot</div>
      </main>
    </div>
  </div>;
}

function FeatureVisual({ type }: { type: string }) {
  if (type === "holdings") return <div className="lp-visual lp-holdings lp-holdings-snapshot"><div className="lp-dashboard-frame lp-dashboard-frame-holdings"><div className="dashboard lp-snapshot-dashboard"><main className="main-content"><SnapshotHoldings compact/></main></div></div><span className="lp-holdings-disclaimer">Illustrative holdings</span></div>;
  if (type === "wallet") return <div className="lp-visual lp-wallet"><Wallet size={25}/><strong>Wallet overview</strong><span>Public address</span><code>0x••••••••••••••••</code><small>Saved in this browser</small></div>;
  if (type === "allocation") return <div className="lp-visual lp-allocation"><div className="lp-ring"/><span>Portfolio allocation<br/><small>Based on priced holdings</small></span></div>;
  if (type === "security") return <div className="lp-visual lp-security"><ShieldCheck size={38}/><strong>Read-only by design</strong><span>No approvals. No signing.</span></div>;
  return <div className="lp-visual lp-network"><span className="lp-network-mark">ARC</span><strong>Arc Testnet</strong><small>One focused network</small></div>;
}

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  return <div className="landing-page">
    <header className="lp-header">
      <div className="lp-nav">
        <Link to="/" className="lp-brand lp-brand-lockup" aria-label="Trarc home"><img className="lp-brand-mark" src={`${import.meta.env.BASE_URL}assets/brand/trarc-mark-dark.svg`} alt="" /><img className="lp-brand-wordmark" src={`${import.meta.env.BASE_URL}assets/brand/trarc-wordmark-dark.svg`} alt="" /></Link>
        <nav className="lp-links" aria-label="Primary navigation">
          <a href="#overview">Overview</a><a href="#features">Features</a><a href="#faq">FAQ</a>
        </nav>
        <div className="lp-actions">
          <Link className="lp-launch" to="/dashboard">Launch App <ArrowUpRight size={15}/></Link>
          <button className="lp-menu" type="button" onClick={() => setMenuOpen(v => !v)} aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen}><Menu size={19}/></button>
        </div>
      </div>
      {menuOpen && <nav className="lp-mobile" aria-label="Mobile navigation">
        <a href="#overview" onClick={() => setMenuOpen(false)}>Overview</a>
        <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
        <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
        <Link to="/dashboard" onClick={() => setMenuOpen(false)}>Launch App <ArrowRight size={15}/></Link>
      </nav>}
    </header>

    <main>
      <section className="lp-hero" id="overview">
        <div className="lp-hero-card">
          <div className="lp-hero-glow"/>
          <div className="lp-hero-copy">
            <span className="lp-eyebrow">BUILT FOR ARC TESTNET</span>
            <h1>Real-Time Onchain<br/><em>Portfolio Tracking on Arc.</em></h1>
            <p>Keep an eye on your Arc Testnet portfolio with a clear view of supported asset balances, market values, and allocation. Add a public wallet address to start monitoring your holdings.</p>
            <div className="lp-hero-actions">
              <Link to="/dashboard" className="lp-primary">Launch App <ArrowRight size={17}/></Link>
              <a href={EXPLORER_URL} target="_blank" rel="noreferrer" className="lp-secondary">Explore Arc Testnet <ExternalLink size={14}/></a>
            </div>
            <div className="lp-trust"><ShieldCheck size={16}/> Public address only. Your wallet stays yours.</div>
          </div>
          <div className="lp-dashboard-preview"><div className="lp-preview-head"><strong><img className="lp-preview-mark" src={`${import.meta.env.BASE_URL}assets/brand/trarc-mark-light.svg`} alt="" /> trarc.app</strong><span>ARC TESTNET</span><small className="lp-sample-label">SAMPLE</small></div><DashboardSnapshot/></div>
        </div>
      </section>

      <section className="lp-network-strip" aria-label="Trarc at a glance">
        <p>Portfolio visibility for your Arc Testnet assets, without handing over control of your wallet.</p>
        <div className="lp-facts"><div><strong>Arc Testnet</strong><span>One focused network</span></div><div><strong>Public addresses</strong><span>No wallet connection required</span></div><div><strong>Read-only</strong><span>No transaction permissions</span></div></div>
      </section>

      <section className="lp-feature-band" id="features">
        <div className="lp-section-heading lp-on-dark">
          <span className="lp-eyebrow">A BETTER PORTFOLIO OVERVIEW</span>
          <h2>Everything you need to<br/>see your portfolio clearly.</h2>
          <p>Useful portfolio context, without unnecessary wallet actions.</p>
        </div>
        <div className="lp-feature-grid">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const spans = ["lp-feature-5", "lp-feature-4", "lp-feature-3", "lp-feature-7", "lp-feature-5b"];
            return <article className={`lp-feature ${spans[index]}`} key={feature.number}>
              <FeatureVisual type={feature.visual}/>
              <div className="lp-feature-copy"><small>{feature.number} / TRARC</small><h3>{feature.title}</h3><p>{feature.body}</p></div>
              <Icon className="lp-feature-icon" size={18}/>
            </article>;
          })}
        </div>
      </section>

      <section className="lp-assets">
        <div className="lp-section-heading">
          <span className="lp-eyebrow">SUPPORTED ASSETS</span>
          <h2>A focused set of Arc assets.</h2>
          <p>Trarc tracks configured assets rather than attempting to index every token on the network.</p>
        </div>
        <div className="lp-asset-grid">
          {ASSETS.map(asset => <div className="lp-asset" key={asset.id}><span className="lp-asset-symbol">{asset.symbol.slice(0, 1)}</span><span className="lp-asset-name"><strong>{asset.symbol}</strong><small>{asset.name}</small></span><small className="lp-asset-type">{asset.balanceType === "native" ? "Native" : "Token"}</small></div>)}
        </div>
      </section>

      <section className="lp-faq" id="faq">
        <div className="lp-section-heading"><span className="lp-eyebrow">GOOD TO KNOW</span><h2>Frequently asked questions</h2></div>
        <div className="lp-faq-list">{faqs.map(([question, answer], index) => <article key={question}>
          <h3><button type="button" aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? -1 : index)}>{question}<ChevronDown className={openFaq === index ? "lp-faq-open" : ""} size={19}/></button></h3>
          {openFaq === index && <p>{answer}</p>}
        </article>)}</div>
      </section>

      <section className="lp-cta">
        <span className="lp-eyebrow">YOUR ARC PORTFOLIO, AT A GLANCE</span>
        <h2>Start with a clearer<br/>view of your assets.</h2>
        <p>Add a public wallet address and explore your supported holdings.</p>
        <Link to="/dashboard" className="lp-primary">Launch App <ArrowRight size={17}/></Link>
      </section>
    </main>

    <footer className="lp-footer">
      <div className="lp-footer-brand">
        <div><Link to="/" className="lp-brand lp-brand-lockup" aria-label="Trarc home"><img className="lp-brand-mark" src={`${import.meta.env.BASE_URL}assets/brand/trarc-mark-light.svg`} alt="" /><img className="lp-brand-wordmark" src={`${import.meta.env.BASE_URL}assets/brand/trarc-wordmark-light.svg`} alt="" /></Link><p>Onchain portfolio visibility, focused on Arc.</p></div>
        <div className="lp-social"><a href="https://github.com/Granzular/Trarc" target="_blank" rel="noreferrer" aria-label="Trarc on GitHub">GitHub</a></div>
      </div>
      <div className="lp-footer-links-panel">
        <div className="lp-footer-links">
          <section><strong>Product</strong><a href="#features">Features</a><a href="#faq">FAQ</a><Link to="/dashboard">Launch App</Link></section>
          <section><strong>Network</strong><a href="https://docs.arc.io" target="_blank" rel="noreferrer">Arc documentation <ExternalLink size={13}/></a><a href={EXPLORER_URL} target="_blank" rel="noreferrer">Arc Testnet explorer <ExternalLink size={13}/></a></section>
          <section><strong>Project</strong><a href="https://github.com/Granzular/Trarc" target="_blank" rel="noreferrer">GitHub <ExternalLink size={13}/></a></section>
        </div>
        <p className="lp-copyright">© 2026 Trarc. Built for Arc Testnet. All figures shown in the interface preview are illustrative.</p>
        <span className="lp-footer-watermark" aria-hidden="true">Trarc</span>
      </div>
    </footer>
  </div>;
}
