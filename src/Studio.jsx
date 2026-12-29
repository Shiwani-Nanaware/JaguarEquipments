import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, Pause, Play, SlidersHorizontal } from 'lucide-react'
import { Modal, Photo, useSite, DemoVideo } from './common'
import { PaintSurface, finishes } from './PaintSurface'
import './studio.css'

function useOnStage() {
  const ref = useRef(),
    [active, visible] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el || !window.IntersectionObserver) return
    let seen = true
    const update = () => visible(seen && !document.hidden)
    const observer = new IntersectionObserver(
      ([entry]) => {
        seen = entry.isIntersecting
        update()
      },
      { rootMargin: '10px' },
    )
    observer.observe(el)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
  return [ref, active]
}
export function Studio() {
  const { db, paused } = useSite(),
    [ref, seen] = useOnStage()
  const [tint, select] = useState(0)
  const [watch, showDemo] = useState(false)
  const [still, freeze] = useState(paused)
  const palette = finishes[tint]
  return (
    <section className="studio-wrap wrap" ref={ref} style={{ '--pigment': palette.ink }}>
      <div className="studio-text">
        <div className="laboratory rise">
          <span /> Industrial painting equipment
        </div>
        <h1>
          <span>The science</span>
          <span>
            of <span className="pigment">colour.</span>
          </span>
        </h1>
        <p className="rise">{db.settings.studioIntro}</p>
        <div className="hero-ctas rise">
          <Link to="/products" className="btn">
            Discover Equipment
          </Link>
          <Link to="/product-finder" className="text-link">
            <SlidersHorizontal />
            Product Finder
          </Link>
        </div>
        <button
          type="button"
          aria-haspopup="dialog"
          className="demo-shortcut rise"
          onClick={() => showDemo(true)}
        >
          <span className="demo-cover">
            <img src="/images/spray-preview.webp" alt="" width="92" height="55" />
            <span>
              <Play size={13} fill="currentColor" />
            </span>
          </span>
          <span>
            Watch a sprayer in action<small>10-second demo</small>
          </span>
        </button>
      </div>
      {watch && (
        <Modal title="Airless spray demonstration" wide close={() => showDemo(false)}>
          <DemoVideo start />
        </Modal>
      )}
      <div className="studio-art">
        <PaintSurface tint={tint} paused={still || !seen || watch} />
        <div className="color-controls" role="group" aria-label="Paint colour and animation">
          {finishes.map((p, i) => (
            <button
              key={p.name}
              title={p.name}
              aria-label={p.name}
              aria-pressed={i === tint}
              onClick={() => select(i)}
              style={{ '--swatch': p.swatch }}
            >
              {i === tint && <Check size={15} strokeWidth={3} />}
            </button>
          ))}
          <strong aria-live="polite">{palette.name}</strong>
          <MotionButton name="paint animation" paused={still} toggle={() => freeze(!still)} />
        </div>
      </div>
    </section>
  )
}
export function StudioSteps() {
  const { v } = useSite()
  return (
    <section aria-label="Shop by process" className="studio-process wrap">
      {[
        ['transfer', 'Transfer'],
        ['dispensing', 'Dispense'],
        ['pneumatic', 'Spray'],
      ].map(([id, title], i) => {
        const c = v.categories.find((c) => c.id === id)
        return c ? (
          <Link key={id} to={'/products?category=' + id}>
            <small>0{i + 1}</small>
            <Photo id={c.img} loading="eager" />
            <b>{title}</b>
            <ArrowUpRight />
          </Link>
        ) : null
      })}
    </section>
  )
}

function MotionButton({ paused, name, toggle }) {
  const Icon = paused ? Play : Pause
  const label = (paused ? 'Play ' : 'Pause ') + name
  return (
    <button className="motion-button" type="button" aria-label={label} title={label} onClick={toggle}>
      <Icon size={15} fill="currentColor" strokeWidth={1.5} />
    </button>
  )
}
function ClientList({ items, copy = false }) {
  return (
    <ul aria-hidden={copy || undefined}>
      {items.map(({ id, name, url }) => (
        <li key={id}>
          <img alt="" src={url} width="120" height="96" decoding="async" loading="lazy" />
          <span>{name}</span>
        </li>
      ))}
    </ul>
  )
}
export function Clients() {
  const { v, paused } = useSite()
  const items = v.clients
  const [still, freeze] = useState(paused)
  const [all, show] = useState(false)
  const [ref, seen] = useOnStage()
  const repeat = items.length > 6
  if (!items.length) return null
  return (
    <section ref={ref} className="clients wrap" id="clients" aria-labelledby="client-title">
      <div className="client-intro">
        <h2 id="client-title">Our clients</h2>
        <div className="client-tools">
          {repeat && <MotionButton name="client animation" paused={still} toggle={() => freeze(!still)} />}
          <button type="button" className="all-clients" aria-haspopup="dialog" onClick={() => show(true)}>
            View all
          </button>
        </div>
      </div>
      <div className={repeat ? 'client-window' : 'client-grid'}>
        <div
          className={repeat ? 'client-track' : 'client-group'}
          data-playing={seen && !still && !all}
          style={{ '--scroll-time': items.length * 4.4 + 's' }}
        >
          <ClientList items={items} />
          {repeat && <ClientList items={items} copy />}
        </div>
      </div>
      {all && (
        <Modal title="Our clients" wide close={() => show(false)}>
          <div className="client-grid">
            <ClientList items={items} />
          </div>
        </Modal>
      )}
    </section>
  )
}
