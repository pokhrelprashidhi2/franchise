
import { useEffect, useState } from 'react';
import './Home.css';

const API = 'http://127.0.0.1:8000/api/franchises/';

function Home() {
  const [franchises, setFranchises] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(API)
      .then(res => {
        if (!res.ok) throw new Error('Unable to load franchises');
        return res.json();
      })
      .then(data => setFranchises(Array.isArray(data) ? data : data.results || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="premium-home">
      <header className="premium-nav">
        <a href="/" className="premium-logo">FRANCHISE<span>NEPAL</span><i>.</i></a>

        <nav>
          <a href="#home">Home</a>
          <a href="#opportunities">Opportunities</a>
          <a href="#about">About us</a>
          <a href="#how">How it works</a>
        </nav>

        <div className="premium-nav-actions">
          <a href="/login" className="nav-login">Sign in</a>
          <a href="/register" className="nav-join">Get started <span>↗</span></a>
        </div>
      </header>

      <main>
        <section className="premium-hero" id="home">
          <div className="hero-copy">
            <div className="premium-kicker"><span /> THE FUTURE OF BUSINESS OWNERSHIP</div>
            <h1>Big ambitions.<br /><em>Real opportunities.</em></h1>
            <p>
              Discover promising franchise opportunities across Nepal.
              Find the right brand, explore investment possibilities and
              take your first step towards business ownership.
            </p>
            <div className="premium-hero-actions">
              <a href="#opportunities" className="gold-button">Explore franchises <span>↗</span></a>
              <a href="/register" className="simple-link">Become a member <span>→</span></a>
            </div>
            <div className="hero-caption">
              <span>01</span>
              <div />
              <span>DISCOVER YOUR NEXT CHAPTER</span>
            </div>
          </div>

          <div className="premium-hero-image">
            <div className="hero-image-label">
              <span>BUSINESS STARTS HERE</span>
              <strong>Make your<br />next move count.</strong>
            </div>
            <div className="hero-image-index">NEPAL · 2026</div>
          </div>
        </section>

        <section className="premium-intro" id="about">
          <div className="intro-number">01 / OUR PURPOSE</div>
          <h2>A better way to find<br />your <em>business opportunity.</em></h2>
          <p>
            Franchise Nepal brings entrepreneurs and established brands
            together. Explore opportunities, compare investment options
            and connect with businesses through one platform.
          </p>
        </section>

        <section className="premium-opportunities" id="opportunities">
          <div className="premium-section-top">
            <div>
              <div className="premium-kicker"><span /> FIND YOUR OPPORTUNITY</div>
              <h2>Explore the <em>possibilities.</em></h2>
            </div>
            <a href="/register" className="outline-link">Explore with us ↗</a>
          </div>

          {loading ? (
            <p className="loading-message">Discovering opportunities...</p>
          ) : franchises.length ? (
            <div className="premium-franchise-grid">
              {franchises.slice(0, 6).map((item, index) => (
                <article className="premium-franchise-card" key={item.id}>
                  <div className="premium-card-image">
                    {item.image ? (
                      <img src={item.image} alt={item.name} />
                    ) : (
                      <div className="premium-image-placeholder">FN.</div>
                    )}
                    <span className="card-number">0{index + 1}</span>
                  </div>
                  <div className="premium-card-content">
                    <span className="premium-category">{item.category || 'FRANCHISE OPPORTUNITY'}</span>
                    <h3>{item.name}</h3>
                    <p>{item.location || 'Nepal'}</p>
                    <div className="premium-card-bottom">
                      <span>{item.investment ? `Investment: ${item.investment}` : 'Investment details available'}</span>
                      <a href={`/apply?id=${item.id}`}>Discover ↗</a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="premium-empty">
              <h3>New opportunities are on the way.</h3>
              <p>Our franchise listings will appear here when available.</p>
            </div>
          )}
        </section>

        <section className="premium-how" id="how">
          <div className="premium-kicker"><span /> A SIMPLE JOURNEY</div>
          <h2>From discovery<br />to <em>possibility.</em></h2>
          <div className="premium-steps">
            <article>
              <span>01</span>
              <h3>Discover</h3>
              <p>Explore franchise brands and opportunities across Nepal.</p>
            </article>
            <article>
              <span>02</span>
              <h3>Explore</h3>
              <p>Review business information and understand investment options.</p>
            </article>
            <article>
              <span>03</span>
              <h3>Connect</h3>
              <p>Submit your application and connect with the opportunity.</p>
            </article>
          </div>
        </section>

        <section className="premium-cta">
          <div className="premium-kicker"><span /> YOUR NEXT CHAPTER</div>
          <h2>Opportunity doesn't<br />wait. <em>Neither should you.</em></h2>
          <a href="/register" className="gold-button">Start your journey ↗</a>
        </section>
      </main>

      <footer className="premium-footer">
        <div>
          <a href="/" className="premium-logo footer-logo">FRANCHISE<span>NEPAL</span><i>.</i></a>
          <p>Connecting ambition with business opportunity.</p>
        </div>
        <div className="footer-links">
          <a href="#home">Home</a>
          <a href="#opportunities">Opportunities</a>
          <a href="/login">Sign in</a>
          <a href="/register">Register</a>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Franchise Nepal</span>
          <span>BUILT FOR AMBITION. MADE FOR NEPAL.</span>
        </div>
      </footer>
    </div>
  );
}

export default Home;
