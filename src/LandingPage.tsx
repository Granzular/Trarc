import { useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown, ExternalLink, Menu, ShieldCheck, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import { ASSETS, EXPLORER_URL } from "./config";
import "./landing.css";

const faqs = [
  ["What is Trarc?", "Trarc is a read-only portfolio tracker for a curated set of fungible assets on Arc Testnet. It reads public wallet balances and displays reference values when pricing data is available."],
  ["Do I need to connect my wallet?", "No. Add a public EVM wallet address. Trarc does not request wallet authorization, signatures, private keys or seed phrases."],
  ["Can I make transactions with Trarc?", "No. Trarc is a portfolio tracker, not a wallet. It cannot send, swap or trade assets."],
  ["Which network and assets are supported?", "Trarc currently supports Arc Testnet (chain ID 5042002) and ten configured assets: native USDC, EURC, USDT, WUSDC, USYC, cirBTC, AUDF, MXNB, QCAD and GBPA. It does not scan arbitrary token contracts."],
  ["Where are my saved wallets stored?", "Wallet addresses, labels and the active-wallet selection are stored in this browser. Trarc has no account system or application backend."],
  ["Are all asset prices guaranteed to be available?", "No. Trarc uses reference pricing from configured sources. If a provider cannot return a verified price, that holding remains unpriced rather than being assigned a made-up value."]
];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  return <div className="landing-page">
    <header className="landing-header">
      <div className="landing-nav">
        <Link to="/" className="landing-brand"><span className="landing-mark">T</span>trarc</Link>
        <nav className="landing-links"><a href="#overview">Overview</a><a href="#features">Features</a><a href="#assets">Assets</a><a href="#faq">FAQ</a></nav>
        <div className="landing-actions">
          <Link className="landing-launch" to="/dashboard">Open dashboard <ArrowUpRight size={15}/></Link>
          <button className="landing-menu" type="button" onClick={() => setMenuOpen(value => !value)} aria-label="Toggle navigation" aria-expanded={menuOpen}><Menu size={19}/></button>
        </div>
      </div>
      {menuOpen && <nav className="landing-mobile">
        <a href="#overview" onClick={() => setMenuOpen(false)}>Overview</a>
        <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
        <a href="#assets" onClick={() => setMenuOpen(false)}>Assets</a>
        <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
        <Link to="/dashboard" onClick={() => setMenuOpen(false)}>Open dashboard <ArrowRight size={15}/></Link>
      </nav>}
    </header>

    <main>
      <section className="landing-hero" id="overview">
        <div className="landing-copy">
          <span className="landing-kicker">ARC TESTNET PORTFOLIO TRACKER</span>
          <h1>Your Arc portfolio.<br/><em>One clear view.</em></h1>
          <p>Track supported assets across your Arc Testnet wallets. Add a public address, view balances and portfolio allocation, and check reference market values — without connecting a wallet.</p>
          <div className="landing-hero-actions">
            <Link to="/dashboard" className="landing-primary">Open dashboard <ArrowRight size={17}/></Link>
            <a href={EXPLORER_URL} target="_blank" rel="noreferrer" className="landing-explorer">Arc Testnet explorer <ExternalLink size={14}/></a>
          </div>
          <div className="landing-trust"><ShieldCheck size={16}/> Read-only by design. No signatures or private keys.</div>
        </div>

        <div className="landing-preview">
          <div className="preview-top"><strong><span className="landing-mark">T</span> trarc</strong><span>ARC TESTNET</span></div>
          <div className="preview-body">
            <div className="preview-label">SUPPORTED ASSET CATALOG <small>10 CONFIGURED ASSETS</small></div>
            <div className="preview-catalog">
              {ASSETS.map(asset => <div className="preview-row" key={asset.id}>
                <span><b>{asset.symbol}</b><small>{asset.name}</small></span>
                <strong>{asset.balanceType === "native" ? "Native" : "ERC-20"}</strong>
              </div>)}
            </div>
          </div>
          <div className="preview-disclaimer">Asset catalogue · balances depend on the selected address</div>
        </div>
      </section>

      <section className="landing-proof">
        <span>ARC TESTNET · CHAIN 5042002</span><i/>
        <span>PUBLIC EVM ADDRESSES</span><i/>
        <span>LOCAL WALLET STORAGE</span><i/>
        <span>10 CONFIGURED ASSETS</span>
      </section>

      <section className="landing-features" id="features">
        <div className="landing-heading">
          <span className="landing-kicker">A CLEARER PORTFOLIO VIEW</span>
          <h2>Portfolio information,<br/>without wallet actions.</h2>
          <p>Focused tools for checking supported holdings on Arc Testnet.</p>
        </div>
        <div className="landing-grid">
          <article className="landing-feature feature-large">
            <div className="feature-visual">
              <span>PORTFOLIO OVERVIEW</span>
              <strong>Balances &amp; values</strong>
              <div className="feature-bars"><i/><i/><i/><i/><i/><i/><i/><i/></div>
            </div>
            <div><small>01 / PORTFOLIO</small><h3>Balances at a glance</h3><p>View non-zero supported holdings, token balances, reference prices, USD values and allocation for the active wallet.</p></div>
          </article>
          <article className="landing-feature">
            <div className="feature-visual feature-wallet"><Wallet size={25}/><span>Public EVM address</span><strong>0x…</strong><small>Stored in this browser</small></div>
            <div><small>02 / WALLET MANAGEMENT</small><h3>Manage multiple wallets</h3><p>Save public addresses, assign labels, copy addresses and switch between wallets.</p></div>
          </article>
          <article className="landing-feature">
            <div className="feature-visual feature-allocation"><div className="allocation-ring"/><span>Asset allocation<br/>Based on priced holdings</span></div>
            <div><small>03 / ALLOCATION</small><h3>Understand your mix</h3><p>See the share each priced holding contributes to the portfolio. Unpriced assets are not silently treated as zero-value assets.</p></div>
          </article>
          <article className="landing-feature">
            <div className="feature-visual feature-refresh"><strong>15 sec</strong><span>Balance refresh interval</span></div>
            <div><small>04 / NETWORK DATA</small><h3>Arc Testnet balances</h3><p>Read balances from Arc Testnet using a consistent block snapshot. Automatic refresh pauses while the tab is hidden.</p></div>
          </article>
          <article className="landing-feature">
            <div className="feature-visual feature-security"><ShieldCheck size={40}/><strong>Read-only access</strong><span>No connection. No signing.</span></div>
            <div><small>05 / PRIVACY</small><h3>Your keys stay yours</h3><p>Trarc only needs a public address. Wallet addresses and labels stay in local browser storage; there is no Trarc account or backend.</p></div>
          </article>
        </div>
      </section>

      <section className="landing-features landing-assets" id="assets">
        <div className="landing-heading">
          <span className="landing-kicker">CONFIGURED ASSET REGISTRY</span>
          <h2>Built around Arc Testnet.</h2>
          <p>Trarc checks a curated registry of configured token contracts rather than scanning every token on the network.</p>
        </div>
        <div className="landing-asset-list">
          {ASSETS.map(asset => <div className="landing-asset" key={asset.id}>
            <span><strong>{asset.symbol}</strong><small>{asset.name}</small></span>
            <small>{asset.balanceType === "native" ? "Native asset" : "Verified ERC-20"}</small>
          </div>)}
        </div>
        <p className="landing-asset-note">Reference prices come from configured market and FX sources. Availability can vary; assets without a verified price are shown as unpriced.</p>
      </section>

      <section className="landing-faq" id="faq">
        <div className="landing-heading"><span className="landing-kicker">GOOD TO KNOW</span><h2>Frequently asked questions</h2></div>
        <div className="faq-list">{faqs.map(([question, answer], index) => <article key={question}>
          <button type="button" aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? -1 : index)}>{question}<ChevronDown className={openFaq === index ? "faq-open" : ""} size={18}/></button>
          {openFaq === index && <p>{answer}</p>}
        </article>)}</div>
      </section>

      <section className="landing-cta">
        <span className="landing-kicker">ARC TESTNET · READ-ONLY</span>
        <h2>Take a closer look<br/>at your portfolio.</h2>
        <p>Open the dashboard and add a public EVM wallet address to get started.</p>
        <Link to="/dashboard" className="landing-primary">Open dashboard <ArrowRight size={17}/></Link>
      </section>
    </main>

    <footer className="landing-footer">
      <Link to="/" className="landing-brand"><span className="landing-mark">T</span>trarc</Link>
      <span>Read-only portfolio tracking on Arc Testnet.</span>
      <a href={EXPLORER_URL} target="_blank" rel="noreferrer">Arc Testnet explorer <ExternalLink size={13}/></a>
    </footer>
  </div>;
}
