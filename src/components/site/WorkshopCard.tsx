// What this is: one workshop in a list: its photo (left on wide screens, on top on phones), its title
// as the link to its page, its level, its length, its price, its one-line summary and its topics.
// Every value comes from the workshop's own record, so a change in /admin shows here at once.
//
// What to change for your own site: which facts the card shows (the <dl> below), and the colour
// (accent): forest means workshops and articles on this site.
import type { Workshop } from '@/payload-types'
import { Badge } from '@/components/ui/badge'
import { formatPrice, imageFrom, levelLabel } from '@/lib/format'
import { FramedCard } from './FramedCard'
import { TopicList } from './TopicList'

// A card crops its photo around the middle. A workshop whose subject sits higher or lower in the photo
// gets its own position here, by slug: the second number is how far down to look (50% is the middle).
const PHOTO_POSITION: Record<string, string> = {
  'world-of-drip-coffee': 'object-[50%_70%]',
}

type WorkshopCardProps = {
  workshop: Workshop
  // The end of the address the list was opened with ("?topic=…&level=…"). The link to the workshop
  // carries it, so the workshop's page can link back to the same filtered list.
  query?: string
  headingLevel?: 'h2' | 'h3'
  // true: a shorter card for the home page, with a low picture on top and without the topics.
  compact?: boolean
}

export function WorkshopCard({ workshop, query = '', headingLevel = 'h3', compact = false }: WorkshopCardProps) {
  return (
    <FramedCard
      title={workshop.title}
      href={`/workshops/${workshop.slug}${query}`}
      image={imageFrom(workshop.image)}
      imagePosition={PHOTO_POSITION[workshop.slug]}
      accent="forest"
      headingLevel={headingLevel}
      compact={compact}
    >
      <Badge tone={workshop.level === 'beginner' ? 'sage' : 'sand'}>{levelLabel(workshop.level)}</Badge>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1">
        <dt className="text-ink-soft">Length</dt>
        <dd className="font-semibold">{workshop.duration}</dd>
        <dt className="text-ink-soft">Price</dt>
        <dd className="font-semibold">{formatPrice(workshop.price)}</dd>
      </dl>
      <p>{workshop.summary}</p>
      {!compact && <TopicList topics={workshop.topics} />}
    </FramedCard>
  )
}
