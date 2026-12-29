import React, { useState, useEffect, useMemo, useRef, lazy, Suspense } from 'react'
import { Routes, Route, Link, NavLink, useLocation } from 'react-router-dom'
import { motion, MotionConfig, useReducedMotion } from 'framer-motion'
import { Search, ChevronDown, ChevronUp, Menu, X, Scale, Download, Compass } from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import './style.css'
import Footer from './Footer'
import { seed, live } from './data'
import { Store, useSite, Photo, Quote, Modal } from './common'
import { Home, About, Resources, Article, Policy, Missing, SectorsPage } from './Home'
import { Products, Details, Comparison, Finder } from './Products'
import { Enquiry, Assistant, Contact, InstantSearch } from './Interactions'
const Admin = lazy(() => import('./Admin'))
const nav = [
  ['/', 'Home'],
  ['/about', 'About Us'],
  ['/products', 'Products'],
  ['/industries', 'Industries'],
  ['/applications', 'Applications'],
  ['/resources', 'Resources'],
  ['/contact', 'Contact Us'],
]
function Header() {
  const { v, compare } = useSite(),
    [search, show] = useState(false),
    [mega, drop] = useState(false),
    [mobile, open] = useState(false),
    ref = useRef()
  function close() {
    drop(false)
    open(false)
  }
  const loc = useLocation()
  useEffect(() => {
    close()
  }, [loc])
  useEffect(() => {
    function click(e) {
      if (!ref.current?.contains(e.target)) close()
    }
    function esc(e) {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('pointerdown', click)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', click)
      document.removeEventListener('keydown', esc)
    }
  }, [])
  return (
    <header className="main-head" ref={ref}>
      <div className="wrap head-inner">
        <Link to="/" onClick={close} className="brand">
          <Photo id="logo" loading="eager" />
        </Link>
        <nav aria-label="Main navigation" className={mobile ? 'opened' : ''}>
          {nav.map(([path, title]) => (
            <div className="nav-item" key={path}>
              <NavLink end={path === '/'} to={path} onClick={close}>
                {title}
              </NavLink>
              {path === '/products' && (
                <button
                  className="nav-drop"
                  onClick={() => drop(!mega)}
                  aria-label="Product categories"
                  aria-expanded={mega}
                >
                  <ChevronDown />
                </button>
              )}
            </div>
          ))}
          {mega && (
            <div className="mega">
              <div className="mega-grid">
                {v.categories.map((c) => (
                  <Link key={c.id} to={'/products?category=' + c.id}>
                    <Photo id={c.img} />
                    {c.name}
                  </Link>
                ))}
              </div>
              <div className="mega-tools">
                <Link to="/products">All Products</Link>
                <Link to="/product-finder">
                  <Compass />
                  Product Finder
                </Link>
                <Link to="/compare">
                  <Scale />
                  Compare ({compare.length})
                </Link>
              </div>
            </div>
          )}
          <Link className="mobile-link" to="/product-finder">
            Smart Product Finder
          </Link>
          <Link className="mobile-link" to="/compare">
            Compare Products
          </Link>
        </nav>
        <div className="head-tools">
          <button
            aria-label="Search"
            onClick={() => {
              close()
              show(true)
            }}
            className="icon"
          >
            <Search />
          </button>
          <Quote />
          <button
            aria-label="Toggle menu"
            aria-expanded={mobile}
            onClick={() => {
              open(!mobile)
              drop(false)
            }}
            className="icon menu-toggle"
          >
            {mobile ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {search && <InstantSearch close={() => show(false)} />}
    </header>
  )
}
const key = 'jepl-motion-v1'
function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (!saved) return seed
    // Retain existing product and enquiry edits as new CMS sections are introduced.
    return {
      ...seed,
      ...saved,
      settings: Object.fromEntries(
        Object.entries(seed.settings).map(([k, initial]) => [k, saved.settings?.[k] ?? initial]),
      ),
    }
  } catch {
    return seed
  }
}
export default function App() {
  const paused = !!useReducedMotion()
  const [db, update] = useState(read),
    [message, toast] = useState(''),
    [request, quote] = useState(null),
    [doc, previewDoc] = useState(null),
    [up, back] = useState(false)
  const loc = useLocation(),
    path = loc.pathname,
    admin = path.startsWith('/admin'),
    timer = useRef()
  const [selection, select] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('jepl-motion-compare')) || []
    } catch {
      return []
    }
  })
  const v = useMemo(() => {
    const data = Object.fromEntries(
      Object.entries(db)
        .filter(([, val]) => Array.isArray(val))
        .map(([k, val]) => [k, val.filter(live)]),
    )
    data.clients.sort((a, b) => a.order - b.order)
    data.products = data.products.filter((p) => data.categories.some((c) => c.id === p.category))
    data.catalogue = data.catalogue.filter((d) => data.products.some((p) => p.id === d.product))
    return data
  }, [db])
  const compare = selection.filter((id) => v.products.some((p) => p.id === id))
  function notify(msg) {
    clearTimeout(timer.current)
    toast(msg)
    timer.current = setTimeout(() => toast(''), 3500)
  }
  function save(next, msg) {
    try {
      localStorage.setItem(key, JSON.stringify(next))
      update(next)
      if (msg) notify(msg)
      return true
    } catch {
      notify('Browser storage is full or disabled. Try a smaller file.')
      return false
    }
  }
  function addEnquiry(entry) {
    const id = 'JE-' + Date.now().toString().slice(-7)
    return (
      save({
        ...db,
        enquiries: [
          { ...entry, id, date: new Date().toLocaleDateString('sv-SE'), status: 'New' },
          ...db.enquiries,
        ],
      }) && id
    )
  }
  function choose(ids) {
    select(ids)
    try {
      localStorage.setItem('jepl-motion-compare', JSON.stringify(ids))
    } catch {}
  }
  function toggle(id) {
    if (compare.includes(id)) choose(compare.filter((x) => x !== id))
    else if (compare.length === 3) notify('Remove a product to compare another.')
    else choose([...compare, id])
  }
  useEffect(() => {
    const scroll = () => back(window.scrollY > 700),
      sync = (e) => {
        if (e.key === key) update(read())
      }
    window.addEventListener('scroll', scroll)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('storage', sync)
    }
  }, [])
  useEffect(() => {
    quote(null)
    previewDoc(null)
    if (!loc.hash) window.scrollTo(0, 0)
  }, [path])
  useEffect(() => {
    if (loc.hash) requestAnimationFrame(() => document.getElementById(loc.hash.slice(1))?.scrollIntoView())
  }, [loc])
  const clear = () => choose([])
  return (
    <Store.Provider
      value={{ paused, v, db, save, notify, compare, toggle, clear, quote, previewDoc, addEnquiry }}
    >
      <MotionConfig reducedMotion={paused ? 'always' : 'user'}>
        {admin ? (
          <Suspense
            fallback={
              <div className="skeleton" role="status">
                Loading CMS…
              </div>
            }
          >
            <Admin />
          </Suspense>
        ) : (
          <>
            <a className="skip" href="#main">
              Skip to content
            </a>
            <Header />
            <motion.main
              id="main"
              key={path}
              className={path === '/' ? 'concept-home' : 'inner-page'}
              initial={{ opacity: 0.9 }}
              animate={{ opacity: 1 }}
              transition={{ duration: paused ? 0 : 0.2 }}
            >
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/products" element={<Products />} />
                <Route path="/products/:slug" element={<Details />} />
                <Route path="/product-finder" element={<Finder />} />
                <Route path="/compare" element={<Comparison />} />
                <Route path="/resources" element={<Resources />} />
                <Route path="/resources/:slug" element={<Article />} />
                <Route path="/industries" element={<SectorsPage type="industries" />} />
                <Route path="/applications" element={<SectorsPage type="applications" />} />
                <Route path="/privacy" element={<Policy privacy />} />
                <Route path="/terms" element={<Policy />} />
                <Route path="*" element={<Missing />} />
              </Routes>
            </motion.main>
            <Footer nav={nav}>
              <Assistant />
              {up && (
                <button
                  aria-label="Back to top"
                  className="backtop"
                  onClick={() =>
                    scrollTo({
                      top: 0,
                      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
                    })
                  }
                >
                  <ChevronUp />
                </button>
              )}
              {compare.length > 0 && path !== '/compare' && (
                <motion.div initial={{ y: 25 }} animate={{ y: 0 }} className="compare-bar">
                  <Link to="/compare">
                    <Scale size={18} /> Compare ({compare.length}/3)
                  </Link>
                  <button aria-label="Clear comparison" onClick={clear}>
                    <X size={18} />
                  </button>
                </motion.div>
              )}
            </Footer>
          </>
        )}
      </MotionConfig>
      {request && (
        <Modal
          title={request.channel === 'WhatsApp' ? 'WhatsApp Enquiry' : 'Request a Quote'}
          close={() => quote(null)}
        >
          <Enquiry initial={request} close={() => quote(null)} />
        </Modal>
      )}
      {doc && (
        <Modal title={doc.name} wide close={() => previewDoc(null)}>
          <a href={doc.url} download={doc.name + '.pdf'} className="btn dark small mb-5">
            <Download />
            Download PDF
          </a>
          <iframe title={doc.name} className="pdf" src={doc.url} />
        </Modal>
      )}
      {message && (
        <div role="status" className="toast">
          {message}
        </div>
      )}
    </Store.Provider>
  )
}
