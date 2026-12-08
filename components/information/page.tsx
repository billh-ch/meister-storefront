import { getTranslator } from '@/lib/i18n/server'
import Link from '@/components/i18n/localized-link'
import Navbar from '@/components/navbar'
import Footer from '@/components/footer'
import type { InformationPage } from '@/lib/agents/content'
import { LEGAL_LINKS } from '@/lib/legal/pages'

const MONO = { fontFamily: 'var(--font-space-mono), monospace' } as const

export default async function InformationContent({ page }: { page: InformationPage }) {
  const t = await getTranslator()

  const links = page.audience === 'customer'
    ? [{ href: '/about', label: 'About Meister' }, { href: '/contact', label: 'Contact' }, ...LEGAL_LINKS]
    : ['/about','/contact','/privacy','/docs','/docs/agents','/docs/mcp','/docs/auth','/llms.txt','/sitemap.xml'].map(href => ({ href, label: href }))
  return <main style={{ backgroundColor: '#1B1B18' }}>
    <Navbar />
    <article className="mx-auto max-w-4xl px-6 py-16 text-white md:px-10">
      <h1 className="mb-10 text-3xl md:text-5xl" style={{ fontFamily: 'var(--font-dela-gothic), sans-serif' }}>{t(page.title)}</h1>
      {page.sections.map(section => <section key={section.heading} id={section.id} className={`mb-10 scroll-mt-24 ${section.boxed ? 'border border-white/40 p-5 md:p-8' : ''}`}>
        <h2 className="mb-4 text-xl md:text-2xl">{t(section.heading)}</h2>
        {section.paragraphs.map(paragraph => <p key={paragraph} className="mb-4 text-sm leading-7" style={MONO}>{t(paragraph)}</p>)}
        {section.items?.length ? <ul className={`mb-4 flex flex-col gap-2 text-sm leading-7 ${section.boxed ? '' : 'list-disc pl-6'}`} style={MONO}>
          {section.items.map(item => <li key={item} className={section.boxed ? 'border-b border-dashed border-white/30 pb-3' : ''}>{t(item)}</li>)}
        </ul> : null}
        {section.table ? <div className="mb-4">
          {/* Phones: one card per row, each value labelled with its column. */}
          <div className="flex flex-col gap-3 md:hidden" style={MONO}>
            {section.table.rows.map(row => <dl key={row.join('|')} className="border border-white/20 p-4 text-sm leading-6">
              <dt className="sr-only">{t(section.table!.head[0])}</dt>
              <dd className="mb-2 font-bold">{t(row[0])}</dd>
              {row.slice(1).map((cell, index) => <div key={index} className="mb-1">
                <dt className="text-xs" style={{ color: '#FFD700' }}>{t(section.table!.head[index + 1])}</dt>
                <dd>{t(cell)}</dd>
              </div>)}
            </dl>)}
          </div>
          <table className="hidden w-full border-collapse text-left text-sm leading-6 md:table" style={MONO}>
            <thead><tr>{section.table.head.map(cell => <th key={cell} scope="col" className="border-b border-white/40 px-3 py-2 align-bottom font-bold" style={{ color: '#FFD700' }}>{t(cell)}</th>)}</tr></thead>
            <tbody>{section.table.rows.map(row => <tr key={row.join('|')}>{row.map((cell, index) => index === 0
              ? <th key={index} scope="row" className="border-b border-white/15 px-3 py-2 align-top font-normal">{t(cell)}</th>
              : <td key={index} className="border-b border-white/15 px-3 py-2 align-top">{t(cell)}</td>)}</tr>)}</tbody>
          </table>
        </div> : null}
        {section.notes?.map(note => <p key={note} className="mb-4 text-sm leading-7" style={MONO}>{t(note)}</p>)}
      </section>)}
      <nav aria-label={t("Store information")} className="flex flex-wrap gap-5 text-sm underline">
        {links.map(({ href, label }) => <Link key={href} href={href}>{t(label)}</Link>)}
      </nav>
    </article>
    <Footer />
  </main>
}
