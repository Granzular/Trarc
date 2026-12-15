import { useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown, ExternalLink, Menu, ShieldCheck, Wallet, PieChart, Layers3, Eye } from "lucide-react";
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

function FeatureVisual({ type }: { type: string }) {
  if (type === "holdings") return <div className="lp-visual lp-holdings"><div className="lp-visual-top"><span>PORTFOLIO HOLDINGS</span><span>ARC TESTNET</span></div><div className="lp-visual-lines"><i/><i/><i/><i/></div><div className="lp-visual-foot">Balances · Reference values · Asset details</div></div>;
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
        <Link to="/" className="lp-brand"><span className="lp-mark">T</span>Trarc</Link>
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
          <div className="lp-dashboard-preview" aria-label="Illustrative Trarc portfolio dashboard preview">
            <div className="lp-preview-head"><strong><span className="lp-mark">T</span> trarc.app</strong><span>ARC TESTNET</span><small className="lp-sample-label">SAMPLE</small></div>
            <div className="lp-preview-content lp-preview-dashboard">
              <div className="lp-preview-chart">
                <span className="lp-preview-caption">TOTAL PORTFOLIO VALUE</span>
                <strong>Portfolio overview</strong>
                <div className="lp-chart-area"><svg viewBox="0 0 640 150" role="img" aria-label="Illustrative portfolio value trend"><defs><linearGradient id="lp-chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#1d4ed8" stopOpacity=".22"/><stop offset="100%" stopColor="#1d4ed8" stopOpacity="0"/></linearGradient></defs><path d="M0 118 C45 110 55 92 95 101 S150 75 190 86 S250 62 290 73 S350 45 390 58 S450 28 490 42 S560 16 640 20 L640 150 L0 150Z" fill="url(#lp-chart-fill)"/><path d="M0 118 C45 110 55 92 95 101 S150 75 190 86 S250 62 290 73 S350 45 390 58 S450 28 490 42 S560 16 640 20" fill="none" stroke="#1d4ed8" strokeWidth="3" strokeLinecap="round"/></svg></div>
                <div className="lp-chart-axis"><span>30D AGO</span><span>15D AGO</span><span>NOW</span></div>
              </div>
              <div className="lp-preview-holdings"><span className="lp-preview-caption">SUPPORTED HOLDINGS</span>{ASSETS.slice(0,4).map(asset=><div className="lp-preview-row" key={asset.id}><span><b>{asset.symbol}</b><small>{asset.name}</small></span><small>{asset.balanceType === "native" ? "Native" : "Token"}</small></div>)}</div>
              <p className="lp-preview-note">Illustrative interface preview. Actual balances depend on the selected address.</p>
            </div>
          </div>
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
        <div><Link to="/" className="lp-brand"><span className="lp-mark">T</span>Trarc</Link><p>Onchain portfolio visibility, focused on Arc.</p></div>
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
