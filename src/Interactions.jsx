import { officeMap } from './office'
import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Search,
  MessageCircle,
  Send,
  X,
  Copy,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  Headset,
  Download,
} from 'lucide-react'
import {
  useSite,
  Photo,
  Modal,
  Text,
  Select,
  Intro,
  Label,
  nameOf,
  urlFor,
  matches,
  Empty,
  Quote,
} from './common'
export function Enquiry({ initial = {}, close }) {
  const { v, addEnquiry, notify } = useSite(),
    [form, set] = useState({
      name: 'Demo buyer',
      email: 'buyer@example.com',
      company: 'Sample Industries',
      message: '',
      ...initial,
    }),
    [step, change] = useState(0),
    [ticket, created] = useState('')
  const product = v.products.find((p) => p.id === form.product),
    whatsapp = form.channel === 'WhatsApp'
  const field = (k) => ({
    value: form[k] || '',
    onChange: (value) =>
      set({
        ...form,
        [k]: value,
        ...(k === 'product'
          ? { application: v.products.find((p) => p.id === value)?.applications[0] || form.application }
          : {}),
      }),
  })
  const data = {
    ...form,
    product: product?.name || 'General consultation',
    industry: nameOf(v.industries, form.industry),
    application: nameOf(v.applications, form.application),
    channel: form.channel || 'Website',
    category: nameOf(v.categories, product?.category),
  }
  const summary = Object.entries({
    Request: data.product,
    Category: data.category,
    Industry: data.industry,
    Application: data.application,
    Company: data.company,
    Contact: data.name,
    Email: data.email,
    Requirements: data.message,
  })
    .filter(([, val]) => val)
    .map(([key, val]) => key + ' — ' + val)
    .join('\n')
  const submit = (e) => {
    e.preventDefault()
    if (!step) {
      change(1)
      return
    }
    const id = addEnquiry({ ...data, summary })
    if (id) {
      created(id)
      change(2)
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(summary)
      notify('Summary copied')
    } catch {
      notify('Select the summary text to copy it.')
    }
  }
  return (
    <form className="enquiry" onSubmit={submit}>
      <div className="notice">Private demo · Use sample details. Nothing is sent to Jaguar or WhatsApp.</div>
      {step === 0 ? (
        <>
          <div className="form-grid">
            <div className="full">
              <Select
                label="Product / model"
                items={v.products}
                first="General consultation"
                {...field('product')}
              />
            </div>
            <Select label="Industry" items={v.industries} first="Select industry" {...field('industry')} />
            <Select
              label="Application"
              items={v.applications}
              first="Select application"
              {...field('application')}
            />
            <Text required label="Name" {...field('name')} />
            <Text required type="email" label="Email" {...field('email')} />
            <div className="full">
              <Text label="Company" {...field('company')} />
            </div>
            <div className="full">
              <Text
                area
                label="Project requirements"
                rows="3"
                placeholder="Coating, surface, production volume…"
                {...field('message')}
              />
            </div>
          </div>
          <button className="btn mt-6">{whatsapp ? 'Preview WhatsApp Message' : 'Review Request'}</button>
        </>
      ) : (
        <>
          {step === 2 ? (
            <>
              <CheckCircle2 className="text-green-700 my-4" size={38} />
              <h3>Demo enquiry saved</h3>
              <p>Reference {ticket} is available in CMS Enquiries on this device.</p>
            </>
          ) : (
            <h3>{whatsapp ? 'WhatsApp message preview' : 'Quotation request summary'}</h3>
          )}
          <div className="summary">{summary}</div>
          <div className="flex flex-wrap items-center gap-4">
            {step === 1 ? (
              <>
                <button className="btn">{whatsapp ? 'Save Demo Enquiry' : 'Submit Demo Request'}</button>
                <button type="button" className="text-link" onClick={() => change(0)}>
                  Edit details
                </button>
              </>
            ) : (
              <button type="button" className="btn dark" onClick={() => (close ? close() : change(0))}>
                {close ? 'Done' : 'New Enquiry'}
              </button>
            )}
            <button type="button" className="text-link" onClick={copy}>
              <Copy />
              Copy summary
            </button>
          </div>
        </>
      )}
    </form>
  )
}
export function Contact() {
  const {
    db: { settings: s },
  } = useSite()
  return (
    <>
      <Intro
        title="Contact Us"
        desc="Discuss a coating application, request a quotation or find service support."
      />
      <section className="wrap section split contact">
        <div>
          <Label>Jaguar Equipments Private Limited</Label>
          <h2>Talk to our team</h2>
          {[
            [MapPin, 'Corporate office', s.address],
            [Phone, 'General enquiries', s.phone],
            [Mail, 'Sales', s.email + ' · +91 94235 06457'],
            [Headset, 'Service', 'service@jaguarequipments.com · +91 94235 06458'],
          ].map(([I, t, d]) => (
            <div className="why-line" key={t}>
              <I />
              <div>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            </div>
          ))}
          <a target="_blank" rel="noreferrer" className="text-link" href={officeMap(s.address).map}>
            View Location on Google Maps
          </a>
        </div>
        <div className="form-panel">
          <h2>Request a Quote</h2>
          <Enquiry />
        </div>
      </section>
    </>
  )
}
export function InstantSearch({ close }) {
  const { v } = useSite(),
    [q, query] = useState(''),
    nav = useNavigate(),
    s = q.trim().toLowerCase(),
    filter = (i) => (i.name + ' ' + i.description).toLowerCase().includes(s)
  const products = v.products.filter((p) => matches(p, v, s)).slice(0, 4),
    categories = v.categories.filter(filter).slice(0, 4),
    faqs = v.faqs.filter(filter).slice(0, 3)
  return (
    <Modal close={close} title="Search Jaguar Equipments">
      <form
        className="searchbox"
        onSubmit={(e) => {
          e.preventDefault()
          nav('/products?q=' + encodeURIComponent(q))
          close()
        }}
      >
        <Search />
        <input
          type="search"
          autoFocus
          value={q}
          placeholder="Search models, categories or questions"
          onChange={(e) => query(e.target.value)}
        />
      </form>
      <div
        className="search-results"
        onClick={(e) => {
          if (e.target.closest('a')) close()
        }}
      >
        {products.length > 0 && (
          <>
            <h3>{q ? 'Products' : 'Featured products'}</h3>
            {products.map((p) => (
              <Link key={p.id} to={urlFor(p)}>
                <Photo id={p.img} />
                {p.name}
              </Link>
            ))}
          </>
        )}
        {categories.length > 0 && (
          <>
            <h3>Categories</h3>
            {categories.map((c) => (
              <Link key={c.id} to={'/products?category=' + c.id}>
                {c.name}
              </Link>
            ))}
          </>
        )}
        {faqs.length > 0 && (
          <>
            <h3>Questions</h3>
            {faqs.map((f) => (
              <Link key={f.id} to={'/resources?faq=' + f.id + '#faqs'}>
                {f.name}
              </Link>
            ))}
          </>
        )}
        {!products.length && !categories.length && !faqs.length && (
          <Empty>
            <p>Try “airless”, “C301” or “putty”.</p>
          </Empty>
        )}
        <Link className="text-link mt-4" to="/product-finder">
          Smart Product Finder
        </Link>
      </div>
    </Modal>
  )
}
export function Assistant() {
  const { v, quote, db } = useSite(),
    [open, set] = useState(false),
    [input, write] = useState(''),
    [chat, add] = useState([]),
    end = useRef()
  useEffect(() => {
    if (end.current) end.current.scrollTop = end.current.scrollHeight
  }, [chat, open])
  const send = (text) => {
    const s = text.toLowerCase().trim()
    if (!s) return
    let p = v.products.find(
      (p) => s.includes(p.name.toLowerCase().split(' ')[0]) && p.name.split(' ')[0].length > 2,
    )
    const key = Object.entries({
      putty: /putty|texture/,
      road: /kerb|road|line marking/,
      automatic: /pipe|automatic|barrel/,
      plural: /two.component|plural|2k/,
      dispensing: /sealant|adhesive/,
      electric: /wall|electric|wood/,
      pneumatic: /steel|bridge|pneumatic|airless/,
      transfer: /transfer|circulat/,
      guns: /gun|accessor/,
    }).find(([, reg]) => reg.test(s))?.[0]
    p = p || v.products.find((i) => i.category === key)
    const faq = v.faqs.find(
      (f) =>
        s === f.name.toLowerCase() ||
        (s.startsWith('how does') && f.id === 'faq1') ||
        (s.includes('difference') && f.id === 'faq2') ||
        (s.startsWith('what is') && s.includes('airless') && f.id === 'faq0'),
    )
    let answer =
      faq?.description ||
      (/service|repair|support|spare/.test(s)
        ? 'For parts and service, use service@jaguarequipments.com or +91 94235 06458. Include the model and a short description of the issue.'
        : /contact|call/.test(s)
          ? db.settings.email + ' · ' + db.settings.phone
          : p
            ? 'Consider ' +
              nameOf(v.categories, p.category) +
              '. ' +
              p.description +
              ' Please confirm suitability with engineering.'
            : /price|quot/.test(s)
              ? 'Pricing depends on the model and configuration. You can prepare a demo quote request here.'
              : 'What surface and coating are you working with? Try “steel”, “wall paint” or “putty”, or use the product finder for a full shortlist.')
    add([...chat, { text, answer, p }])
    write('')
  }
  return (
    <>
      {open && (
        <aside className="chat" aria-label="Product assistant">
          <div className="chat-head">
            <div>
              <b>Jaguar Product Assistant</b>
              <small>Rule-based demo</small>
            </div>
            <button aria-label="Close assistant" onClick={() => set(false)}>
              <X />
            </button>
          </div>
          <div ref={end} className="chat-log" aria-live="polite">
            <p>What would you like to coat? I can suggest equipment or help with a service enquiry.</p>
            {chat.map(({ text, answer, p }, i) => (
              <React.Fragment key={i}>
                <div>{text}</div>
                <p>
                  {answer}
                  {p && (
                    <Link className="text-link mt-2 block" onClick={() => set(false)} to={urlFor(p)}>
                      View {p.name}
                    </Link>
                  )}
                </p>
              </React.Fragment>
            ))}
          </div>
          <div className="chat-actions">
            {['Wall paint', 'Service'].map((s) => (
              <button key={s} onClick={() => send(s)}>
                {s}
              </button>
            ))}
            <Link to="/product-finder" onClick={() => set(false)}>
              Product finder
            </Link>
            <button
              onClick={() => {
                const p = chat.at(-1)?.p
                quote({
                  product: p?.id,
                  application: p?.applications[0],
                  message: chat.map((c) => c.text).join('\n'),
                })
                set(false)
              }}
            >
              Request quote
            </button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
          >
            <input
              aria-label="Message"
              placeholder="Ask a product question"
              value={input}
              onChange={(e) => write(e.target.value)}
            />
            <button aria-label="Send message">
              <Send />
            </button>
          </form>
        </aside>
      )}
      <button
        aria-label={open ? 'Hide product assistant' : 'Open product assistant'}
        className="bubble"
        onClick={() => set(!open)}
      >
        {open ? <X /> : <MessageCircle />}
      </button>
    </>
  )
}
