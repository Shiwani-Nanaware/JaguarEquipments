import React, { useState, useEffect } from 'react'
import { Link, useParams, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Factory,
  Globe2,
  Headset,
  SlidersHorizontal,
  FileText,
  Layers3,
  Settings2,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  BookOpen,
  Download,
  Compass,
} from 'lucide-react'
import { base } from './data'
import {
  useSite,
  Photo,
  Meta,
  Quote,
  SectionTitle,
  Label,
  ProductGrid,
  FAQ,
  Reveal,
  Intro,
  DemoVideo,
  Credit,
  DocumentLink,
  DownloadCatalogue,
  Crumbs,
  Empty,
} from './common'
import { Studio, StudioSteps, Clients } from './Studio'
function Trust() {
  return (
    <div className="trust">
      <div className="wrap">
        {[
          [ShieldCheck, 'ISO 9001:2015', 'Certified quality management'],
          [Factory, 'Made in India', 'Pune & Shrirampur'],
          [Globe2, 'Global Reach', 'International exports'],
          [Headset, 'Technical Support', 'Sales and after-sales service'],
        ].map(([Icon, name, sub]) => (
          <div key={name}>
            <Icon />
            <div>
              <b>{name}</b>
              <span>{sub}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
function Categories() {
  const { v, paused } = useSite(),
    [offset, change] = useState(0)
  const [count, set] = useState(innerWidth < 630 ? 1 : innerWidth < 980 ? 2 : 4)
  useEffect(() => {
    const handle = () => set(innerWidth < 630 ? 1 : innerWidth < 980 ? 2 : 4)
    window.addEventListener('resize', handle)
    return () => window.removeEventListener('resize', handle)
  }, [])
  const all = v.categories,
    n = all.length
  function shift(i) {
    change((o) => (o + i + n) % n)
  }
  return (
    <section className="wrap section product-range">
      <SectionTitle label="Our products" title="Equipment collection">
        <div className="flex items-center gap-3">
          <Link className="text-link mr-3" to="/products">
            View All Products
          </Link>
          {n > count && (
            <>
              <button className="circle" aria-label="Previous categories" onClick={() => shift(-1)}>
                <ChevronLeft />
              </button>
              <button className="circle" aria-label="Next categories" onClick={() => shift(1)}>
                <ChevronRight />
              </button>
            </>
          )}
        </div>
      </SectionTitle>
      <div className="category-grid" style={{ '--cols': count }}>
        {Array.from({ length: Math.min(n, count) }, (_, i) => all[(i + offset) % n]).map((c) => (
          <motion.article
            key={c.id}
            layout={paused ? false : 'position'}
            initial={paused ? false : { opacity: 0.4, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: paused ? 0 : 0.44, ease: [0.2, 0.7, 0.25, 1] }}
            className="category"
          >
            <Link to={'/products?category=' + c.id}>
              <div className="stage">
                <Photo id={c.img} alt={c.name} />
              </div>
              <h3>{c.name}</h3>
              <p>{c.description}</p>
              <span className="text-link">Explore Products</span>
            </Link>
          </motion.article>
        ))}
      </div>
      <div className="finder-strip">
        <svg
          className="coating-lines"
          viewBox="0 0 620 170"
          aria-hidden="true"
          preserveAspectRatio="xMidYMid slice"
        >
          {Array.from({ length: 22 }, (_, i) => (
            <path
              key={i}
              d={`M ${i * 8 - 40} 206 C ${160 + i * 4} ${145 - i * 4}, ${248 + i * 12} ${225 - i * 10}, ${350 + i * 9} -42`}
            />
          ))}
        </svg>
        <Compass />
        <div>
          <h3>Which machine fits your application?</h3>
          <p>Choose your surface and coating to see matching machines.</p>
        </div>
        <Link className="btn dark" to="/product-finder">
          Find my equipment
        </Link>
      </div>
    </section>
  )
}
export function SectorExplorer({ type = 'industries', home = false }) {
  const { v } = useSite(),
    list = v[type],
    [active, set] = useState(list[0]?.id),
    item = list.find((i) => i.id === active) || list[0]
  if (!item) return <Empty title="No published entries" />
  const group = type === 'industries' ? 'industry' : 'application',
    items = v.products.filter((p) => p[type].includes(item.id))
  return (
    <>
      <div className="sectors">
        <div role="group" aria-label={'Select ' + group} className="sector-menu">
          {list.map((i) => (
            <button key={i.id} aria-pressed={i.id === item.id} onClick={() => set(i.id)}>
              {i.name}
              <ChevronRight />
            </button>
          ))}
        </div>
        <motion.div
          className="sector-image"
          key={item.id}
          initial={{ opacity: 0.65 }}
          animate={{ opacity: 1 }}
        >
          <Photo id={item.img} />
          <Credit id={item.img} />
          <div>
            <h2>{item.name}</h2>
            <p>{item.description}</p>
            <Link className="btn" to={'/products?' + group + '=' + item.id}>
              Explore Equipment
            </Link>
          </div>
        </motion.div>
      </div>
      {!home && (
        <div className="mt-12">
          <h2>Suggested equipment</h2>
          <p className="mb-6 mt-2">
            Preliminary matches for {item.name.toLowerCase()}. Confirm material and site compatibility with an
            engineer.
          </p>
          {items.length ? (
            <ProductGrid items={items.slice(0, 3)} />
          ) : (
            <Quote info={{ [group]: item.id }}>Discuss This Application</Quote>
          )}
        </div>
      )}
    </>
  )
}
export function SectorsPage({ type }) {
  const industry = type === 'industries'
  return (
    <>
      <Intro
        title={industry ? 'Industries served' : 'Painting and fluid applications'}
        desc={
          industry
            ? 'Select an industry to explore coating processes and possible equipment.'
            : 'Select a process to find related machines and discuss your project.'
        }
      >
        <Link className="btn" to="/product-finder">
          <SlidersHorizontal />
          Product Finder
        </Link>
      </Intro>
      <section className="wrap section">
        <SectorExplorer type={type} />
      </section>
    </>
  )
}
function Why() {
  return (
    <section className="split wrap section">
      <div className="portrait">
        <Photo id="workshop" />
        <Credit id="workshop" />
      </div>
      <div>
        <Label>Why Jaguar Equipments?</Label>
        <h2>Engineering from the pump to the spray tip</h2>
        <p>
          Jaguar designs and manufactures equipment that moves, meters and applies coatings. Its range spans
          individual spray guns, airless pumps and automated painting systems.
        </p>
        {[
          [
            Settings2,
            'Application-specific engineering',
            'Configure drum, barrel and pipe coating systems around the workpiece.',
          ],
          [
            Layers3,
            'Specialised manufacturing',
            'Dedicated facilities for pneumatic, electric and automation equipment.',
          ],
          [Headset, 'After-sales support', 'A dedicated service team for equipment and parts enquiries.'],
        ].map(([Icon, t, d]) => (
          <div className="why-line" key={t}>
            <Icon />
            <div>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          </div>
        ))}
        <Link className="text-link" to="/about">
          About Jaguar Equipments
        </Link>
      </div>
    </section>
  )
}
function Engineering() {
  return (
    <section className="navy">
      <div className="wrap split section">
        <div>
          <Label>Manufacturing & engineering</Label>
          <h2>From the factory to the job site</h2>
          <p>
            In Bhosari, Pune, Jaguar manufactures pneumatic sprayers and develops automation projects. Its
            Shrirampur facilities focus on electric sprayers and special processes.
          </p>
          <div className="flex gap-4 flex-wrap mt-7">
            <Link className="btn outline-white" to="/about#facilities">
              Explore Facilities
            </Link>
            <Link to="/contact" className="btn">
              Contact Us
            </Link>
          </div>
        </div>
        <DemoVideo />
      </div>
    </section>
  )
}
function Posts() {
  const { v } = useSite()
  return (
    <div className="cards cols3">
      {v.blogs.map((b) => (
        <Link key={b.id} to={'/resources/' + b.slug} className="post">
          <div>
            <Photo id={b.img} alt={b.alt} />
            <Credit id={b.img} />
          </div>
          <small>{b.topic}</small>
          <h3>{b.name}</h3>
          <p>{b.description}</p>
          <span className="text-link">Read Guide</span>
        </Link>
      ))}
    </div>
  )
}
export function Home() {
  const { v } = useSite()
  return (
    <>
      <Meta
        title="Industrial Painting Machines & Coating Systems"
        desc="Explore Jaguar airless spray painting machines, automatic coating systems and industrial fluid handling equipment made in Maharashtra, India."
        faqs={v.faqs.slice(0, 4)}
      />
      <Studio />
      <StudioSteps />
      <Clients />
      <Categories />
      <Trust />
      <section className="pale">
        <Reveal className="wrap section">
          <SectionTitle label="Equipment spotlight" title="Featured Products">
            <Link className="btn light" to="/compare">
              <Layers3 />
              Compare Products
            </Link>
          </SectionTitle>
          <ProductGrid items={v.products.slice(0, 3)} />
        </Reveal>
      </section>
      <section className="wrap section">
        <SectionTitle label="Industrial applications" title="Industries Served">
          <Link to="/applications" className="text-link">
            View Applications
          </Link>
        </SectionTitle>
        <SectorExplorer home />
      </section>
      <div className="pale">
        <Why />
      </div>
      <Engineering />
      <Reveal className="wrap section">
        <SectionTitle label="Resources" title="Equipment Guides">
          <Link to="/resources" className="text-link">
            All Resources
          </Link>
        </SectionTitle>
        <Posts />
      </Reveal>
      <section className="pale">
        <div className="wrap section faq-section">
          <div>
            <Label>Quick answers</Label>
            <h2>Frequently Asked Questions</h2>
            <Link to="/resources#faqs" className="text-link mt-5">
              View All FAQs
            </Link>
          </div>
          <FAQ items={v.faqs.slice(0, 4)} />
        </div>
      </section>
    </>
  )
}
export function About() {
  const { v } = useSite()
  return (
    <>
      <Intro
        title="About Jaguar Equipments"
        desc="An Indian manufacturer of airless painting machines, automated coating systems and fluid handling equipment."
      />
      <Why />
      <Trust />
      <section className="section wrap" id="facilities">
        <SectionTitle label="Our facilities" title="Pune & Shrirampur" />
        <div className="cards cols2">
          {[
            ['Pneumatic sprayers', 'Plot 21, Sector 10, PCNTDA, MIDC Bhosari, Pune'],
            ['Automation and projects', 'W 51, T-Block, MIDC Bhosari, Pune'],
            ['Electrical sprayers', 'Plot C-38, MIDC Shrirampur, Ahilyanagar'],
            ['Special processes', 'Plot A-22, MIDC Shrirampur, Ahilyanagar'],
          ].map(([t, d]) => (
            <div className="facility" key={t}>
              <Factory />
              <div>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            </div>
          ))}
        </div>
        <a target="_blank" rel="noreferrer" className="text-link mt-6" href={base + 'contact/'}>
          Company locations and contacts
        </a>
      </section>
      {v.testimonials.length > 0 && (
        <section className="wrap section">
          <h2>Customer stories</h2>
          {v.testimonials.map((t) => (
            <blockquote key={t.id}>
              <p>{t.description}</p>
              <b>{t.name}</b> · Demo content
            </blockquote>
          ))}
        </section>
      )}
      <Engineering />
    </>
  )
}
export function Resources() {
  const { v } = useSite(),
    loc = useLocation(),
    opened = new URLSearchParams(loc.search).get('faq')
  return (
    <>
      <Intro
        title="Resources"
        desc="Product guides, technical documents and answers to equipment selection questions."
        faqs={v.faqs}
      >
        <DownloadCatalogue />
      </Intro>
      <section className="wrap section">
        <SectionTitle label="Knowledge centre" title="Articles & Guides" />
        <Posts />
      </section>
      <section className="pale" id="documents">
        <div className="wrap section">
          <SectionTitle label="Technical library" title="Product Brochures" />
          <div className="cards cols2">
            {v.catalogue.map((doc) => (
              <div className="docrow" key={doc.id}>
                <DocumentLink doc={doc} />
                <a
                  className="icon"
                  aria-label={'Download ' + doc.name}
                  href={doc.url}
                  download={doc.name + '.pdf'}
                >
                  <Download />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="faqs" className="wrap section faq-section">
        <h2>Frequently Asked Questions</h2>
        <FAQ key={opened} open={opened} items={v.faqs} />
      </section>
    </>
  )
}
export function Article() {
  const { slug } = useParams(),
    { v } = useSite(),
    b = v.blogs.find((x) => x.slug === slug)
  if (!b) return <Missing />
  return (
    <>
      <Intro
        title={b.name}
        item={b}
        parents={[['Resources', '/resources']]}
        kind="Article"
        desc={b.description}
      />
      <article className="wrap prose section">
        <div className="relative">
          <Photo id={b.img} alt={b.alt} />
          <Credit id={b.img} />
        </div>
        <Label>{b.topic}</Label>
        {b.body
          .split('\n')
          .filter(Boolean)
          .map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        <Link className="btn dark" to="/product-finder">
          Find Equipment
        </Link>
      </article>
    </>
  )
}
export function Policy({ privacy }) {
  return (
    <>
      <Intro title={privacy ? 'Privacy policy' : 'Terms and conditions'} />
      <article className="wrap prose section">
        <Label>Private demonstration</Label>
        <h2>{privacy ? 'Information on this device' : 'Using this prototype'}</h2>
        {privacy ? (
          <>
            <p>
              The website stores demo enquiries, newsletter entries, product comparisons and CMS changes in
              this browser. Use fictitious details only. No form entries are sent to Jaguar.
            </p>
            <p>
              Clear site data in your browser to remove stored records. The office map loads from Google Maps
              when you approach the footer. Google receives standard connection information, such as your IP
              address, when the map loads.
            </p>
          </>
        ) : (
          <>
            <p>
              This private presentation demonstrates the proposed website. It does not provide an offer, a
              confirmed quotation or a contract. Verify all ratings, configurations and coating compatibility
              with Jaguar Equipments before selection.
            </p>
            <p>
              Product images and brochures are from Jaguar Equipments. Labelled reference scenes are
              AI-generated illustrations. They do not depict Jaguar installations or employees.
            </p>
          </>
        )}
        <Link to="/contact" className="text-link">
          Contact Us
        </Link>
      </article>
    </>
  )
}
export function Missing() {
  return (
    <section className="wrap section">
      <Meta title="Page unavailable" />
      <h1>Page unavailable</h1>
      <p className="my-6">This item may be a draft or may have moved.</p>
      <Link to="/" className="btn">
        Home
      </Link>
    </section>
  )
}
