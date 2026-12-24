// What this is: the title at the top of an ordinary page (About, Contact, the workshop list...), in a
// light coloured panel, with an optional sentence below it that says what the page is for and an
// optional picture on the right (below the text on phones). Every page has exactly one <h1>: this
// one (the home page uses Hero instead).
//
// What to change for your own site: the panel's colour with `tone`; the sizes and colours come from
// the tokens in globals.css.
import Image from 'next/image'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const TONES = { sage: 'bg-sage-wash', oat: 'bg-oat', forest: 'bg-forest-wash', sand: 'bg-sand-wash' }

type PageTitleProps = {
  title: string
  intro?: string | null
  tone?: keyof typeof TONES
  image?: { src: string; alt: string } | null
  // The colour of the picture's offset: terracotta or forest.
  imageAccent?: 'terracotta' | 'forest'
  // Optional small things under the intro, for example badges.
  children?: ReactNode
  // For example a smaller top margin when a "Workshops ›" line (ParentLink) sits above the title.
  className?: string
}

export function PageTitle({ title, intro, tone = 'oat', image, imageAccent = 'terracotta', children, className }: PageTitleProps) {
  return (
    <header
      className={cn(
        'mt-6 mb-block grid items-center gap-8 rounded-panel p-6 sm:mt-10 sm:p-10 lg:px-14',
        image && 'md:grid-cols-[1.4fr_1fr]',
        TONES[tone],
        className,
      )}
    >
      <div className="grid gap-4">
        <h1 className="max-w-[22ch] text-3xl text-forest">{title}</h1>
        {intro && <p className="max-w-(--container-reading) text-lg text-forest">{intro}</p>}
        {children}
      </div>
      {image && (
        <div
          className={cn(
            'framed relative aspect-[3/2] overflow-hidden [--offset-size:8px]',
            imageAccent === 'forest' ? 'offset-forest' : 'offset-terracotta',
          )}
        >
          <Image src={image.src} alt={image.alt} fill sizes="(min-width: 768px) 24rem, 100vw" className="object-cover" />
        </div>
      )}
    </header>
  )
}
