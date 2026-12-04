import { Gift } from 'lucide-react'
import { getEcosystemPlugins, getWordPressisticFeed } from '@/lib/ecosystem'
import { PluginArsenal } from '@/components/resources/plugin-arsenal'
import { BlogSection } from '@/components/resources/blog-section'
import { ResourcesBrowser } from '@/components/resources/resources-browser'

// Server component: the WordPressistic blog feed is fetched server-side with
// a 1h revalidate window (lib/ecosystem.ts); the Resource list itself is
// still fetched client-side from /api/resources inside <ResourcesBrowser />,
// exactly like before, so premium/lock behaviour is unchanged.
export default async function ResourcesPage() {
  const plugins = getEcosystemPlugins()
  const feed = await getWordPressisticFeed()

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-12">
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--jc-line-strong)] bg-[var(--jc-accent-soft)]">
          <Gift className="h-6 w-6 text-[var(--jc-accent-bright)]" />
        </span>
        <div>
          <h1 className="jc-gradient-text text-3xl font-bold sm:text-4xl">
            Free Resources
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--jc-muted)]">
            Every free plugin in the WPistic ecosystem, the latest from the WordPressistic blog,
            and the community library — tips, guides, articles and videos, free for every member.
          </p>
        </div>
      </div>

      <PluginArsenal plugins={plugins} />

      <BlogSection items={feed.items} />

      <ResourcesBrowser feedItems={feed.items} />
    </div>
  )
}
