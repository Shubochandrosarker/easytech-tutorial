import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BookOpen, FlaskConical, Gift, Wrench } from 'lucide-react'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'Free tools and early access | JOLLEY COMMUNITY',
  description: 'Use free WPistic tools and checklists, request a beta invitation, and explore current offers.',
  alternates: { canonical: 'https://community.wpistic.com/early-access' },
}

const tools = [
  {
    name: 'UTM builder',
    url: 'https://www.wordpressistic.com/tools/utm-builder/',
    description: 'Tag campaigns so you can trace visits back to the email, post, or ad that sent them.',
  },
  {
    name: 'Meta tag generator',
    url: 'https://www.wordpressistic.com/tools/meta-tag-generator/',
    description: 'Draft titles and descriptions for pages you plan to publish.',
  },
  {
    name: 'Schema generator',
    url: 'https://www.wordpressistic.com/tools/schema-generator/',
    description: 'Draft structured data for pages and check it against your published content.',
  },
]

const betaEmail = 'mailto:hello@insightistic.com?subject=WPistic%20beta%20request&body=I%20would%20like%20to%20be%20contacted%20about%20beta%20testing.%0D%0AProduct%20I%20want%20to%20test%3A%20%0D%0AWorkflow%20I%20want%20to%20try%3A%20'
const offersEmail = 'mailto:hello@insightistic.com?subject=WPistic%20offer%20updates&body=I%20would%20like%20to%20receive%20email%20updates%20about%20Insightistic%20launches%20and%20community%20offers.'

export default function EarlyAccessPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 md:py-12">
      <header className="glass-card rounded-2xl p-6 md:p-10">
        <h1 className="max-w-3xl text-3xl font-bold tracking-tight md:text-5xl">
          Free tools, beta invites, and community offers
        </h1>
        <p className="mt-4 max-w-2xl text-muted-foreground md:text-lg">
          Use the public toolkit today. Request an invitation to test upcoming releases, or ask to hear about new Insightistic offers.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild size="lg" className="bg-emerald-400 font-semibold text-black hover:bg-emerald-300">
            <a href="#free-tools">Browse free tools <ArrowRight aria-hidden="true" /></a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/register">Create a community account</Link>
          </Button>
        </div>
      </header>

      <section id="free-tools" aria-labelledby="free-tools-heading" className="scroll-mt-24 space-y-4">
        <h2 id="free-tools-heading" className="flex items-center gap-2 text-2xl font-semibold">
          <Wrench className="size-5 text-emerald-400" aria-hidden="true" /> Free tools
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          {tools.map((tool) => (
            <a key={tool.url} href={tool.url} className="glass-card glass-card-hover rounded-xl p-5 focus-visible:outline-2 focus-visible:outline-offset-4">
              <h3 className="flex items-center justify-between gap-3 font-semibold">
                {tool.name} <ArrowRight className="size-4" aria-hidden="true" />
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">{tool.description}</p>
            </a>
          ))}
        </div>
      </section>

      <section aria-labelledby="resources-heading" className="space-y-4">
        <h2 id="resources-heading" className="flex items-center gap-2 text-2xl font-semibold">
          <BookOpen className="size-5 text-emerald-400" aria-hidden="true" /> Free resources
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          <article className="glass-card rounded-xl p-5">
            <h3 className="font-semibold">Check a traffic drop</h3>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
              <li>Compare two complete periods with the same weekdays.</li>
              <li>Find the pages and queries that account for most of the change.</li>
              <li>Record the source, date range, and one action. Review the same metric after the change.</li>
            </ol>
          </article>
          <article className="glass-card rounded-xl p-5">
            <h3 className="font-semibold">Prepare a client report</h3>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
              <li>Name the decision the client needs to make.</li>
              <li>Show what changed and where you verified it. Flag gaps in the data.</li>
              <li>Assign the next action and agree when to review its effect.</li>
            </ol>
          </article>
        </div>
      </section>

      <div className="grid gap-3 md:grid-cols-2">
        <section id="beta" aria-labelledby="beta-heading" className="glass-card scroll-mt-24 space-y-3 rounded-xl p-6">
          <h2 id="beta-heading" className="flex items-center gap-2 text-xl font-semibold">
            <FlaskConical className="size-5 text-emerald-400" aria-hidden="true" /> Beta invitations
          </h2>
          <p className="text-sm text-muted-foreground">
            Tell us which product and workflow you want to test. We contact testers when a matching beta has room.
          </p>
          <Button asChild variant="outline"><a href={betaEmail}>Email a beta request</a></Button>
        </section>
        <section id="offers" aria-labelledby="offers-heading" className="glass-card scroll-mt-24 space-y-3 rounded-xl p-6">
          <h2 id="offers-heading" className="flex items-center gap-2 text-xl font-semibold">
            <Gift className="size-5 text-emerald-400" aria-hidden="true" /> Launch offers
          </h2>
          <p className="text-sm text-muted-foreground">
            Explore the current Insightistic deal or ask us to email you when a community offer is available.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <a href="https://appsumo.com/products/insightistic-ai-business-intelligence/">View the AppSumo deal</a>
            </Button>
            <Button asChild variant="outline"><a href={offersEmail}>Request offer emails</a></Button>
          </div>
        </section>
      </div>
    </div>
  )
}
