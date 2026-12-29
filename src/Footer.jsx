import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Mail,
  Phone,
  Check,
  Navigation,
  MapPin,
  Linkedin,
  Youtube,
  Instagram,
  Facebook,
} from 'lucide-react'
import { useSite, Photo, DownloadCatalogue } from './common'
import { officeMap } from './office'
import './footer.css'

const social = [
  [Linkedin, 'LinkedIn', 'www.linkedin.com/company/jaguarequipments/'],
  [Youtube, 'YouTube', 'www.youtube.com/@jaguarequipments'],
  [Instagram, 'Instagram', 'www.instagram.com/jaguarequipments/'],
  [Facebook, 'Facebook', 'www.facebook.com/jaguarequipment/'],
]

function Office() {
  const {
    db: { settings },
  } = useSite()
  const { embed, directions, visit } = officeMap(settings.address)
  return (
    <section className="office" id="location" aria-labelledby="office-title">
      <div className="wrap office-layout">
        <div className="office-copy">
          <div className="eyebrow">Corporate office</div>
          <h2 id="office-title">{visit}</h2>
          <address>
            <div>
              <MapPin />
              {settings.address}
            </div>
            <a href={'tel:' + settings.phone.replace(/[^0-9+]/g, '')}>
              <Phone />
              {settings.phone}
            </a>
            <a href={'mailto:' + settings.email}>
              <Mail />
              {settings.email}
            </a>
          </address>
          <a className="btn dark" href={directions} target="_blank" rel="noreferrer">
            <Navigation />
            Get directions
          </a>
        </div>
        <div className="office-map">
          <iframe
            loading="lazy"
            src={embed}
            title="Google Maps · Jaguar Equipments corporate office"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  )
}

function Newsletter() {
  const { db, addEnquiry } = useSite()
  const [email, set] = useState('')
  const [status, report] = useState('')
  function signup(e) {
    e.preventDefault()
    const address = email.trim()
    if (
      db.enquiries.some((q) => q.channel === 'Newsletter' && q.email?.toLowerCase() === address.toLowerCase())
    ) {
      report('This address is already saved on this device.')
      return
    }
    if (
      addEnquiry({ name: 'Newsletter signup', email: address, product: 'Newsletter', channel: 'Newsletter' })
    ) {
      report('Signup saved on this device. No email was sent.')
      set('')
    }
  }
  return (
    <section className="updates" id="newsletter" aria-labelledby="updates-title">
      <div>
        <h2 id="updates-title">Product updates</h2>
        <p>New equipment, coating guides and maintenance tips.</p>
      </div>
      <form onSubmit={signup} aria-label="Product updates signup">
        <div className="signup-row">
          <label>
            <Mail size={20} />
            <input
              type="email"
              required
              placeholder="Your email address"
              aria-label="Email address for product updates"
              aria-describedby="signup-note"
              value={email}
              autoComplete="off"
              onChange={(e) => {
                set(e.target.value)
                report('')
              }}
            />
          </label>
          <button type="submit">
            {status && <Check size={16} />}
            {status ? 'Saved' : 'Subscribe'}
          </button>
        </div>
        <small id="signup-note" role="status">
          {status || 'Demo only. Use a sample address. No email will be sent.'}
        </small>
      </form>
    </section>
  )
}

export default function Footer({ nav, children }) {
  const { v } = useSite()
  const el = useRef(null)
  const [docked, dock] = useState(false)
  useEffect(() => {
    if (!window.IntersectionObserver) return
    const observer = new IntersectionObserver(([entry]) => dock(entry.isIntersecting), {
      rootMargin: '0px 0px -35px',
    })
    observer.observe(el.current)
    return () => observer.disconnect()
  }, [])
  return (
    <footer ref={el} data-docked={docked}>
      <Office />
      <div className="site-end">
        <div className="wrap">
          <Newsletter />
          <div className="footer-columns">
            <div className="footer-brand">
              <Link to="/" className="footer-home">
                <Photo className="foot-logo" id="logo" />
              </Link>
              <div className="socials">
                {social.map(([Icon, site, url]) => (
                  <a aria-label={site} key={site} href={'https://' + url} target="_blank" rel="noreferrer">
                    <Icon size={18} />
                  </a>
                ))}
              </div>
              <DownloadCatalogue className="btn outline-white small" />
            </div>
            <nav aria-label="Quick links">
              <h3>Quick links</h3>
              <div className="footer-list">
                {nav.slice(1).map(([path, n]) => (
                  <Link key={path} to={path}>
                    {n}
                  </Link>
                ))}
                <Link to="/product-finder">Product Finder</Link>
                <Link to="/compare">Compare Products</Link>
              </div>
            </nav>
            <nav aria-label="Footer equipment">
              <h3>Equipment</h3>
              <div className="footer-list equipment-list">
                {v.categories.map((c) => (
                  <Link key={c.id} to={'/products?category=' + c.id}>
                    {c.name}
                  </Link>
                ))}
              </div>
            </nav>
          </div>
          <div className="footer-legal">
            <span>© {new Date().getFullYear()} Jaguar Equipments Private Limited</span>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms &amp; Conditions</Link>
            <Link to="/admin">
              <LayoutDashboard size={16} />
              CMS Admin
            </Link>
            <div className="footer-tools">{children}</div>
          </div>
        </div>
      </div>
    </footer>
  )
}
