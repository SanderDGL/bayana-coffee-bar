// What this is: the top of every page. A "Skip to main content" link (keyboard users jump past the
// menu straight to the page), the site's name, which always leads home, and the main menu (MainNav).
// It does not stick to the top while scrolling, so it never covers what the user is reading.
//
// What to change for your own site: the little coffee mark (any lucide-react icon:
// https://lucide.dev/icons). The site's name is SITE_NAME in src/content/campus-cycle.ts; the menu's
// links are in MainNav.tsx.
import Link from 'next/link'
import { Coffee } from 'lucide-react'
import { SITE_NAME } from '@/content/campus-cycle'
import { MainNav } from './MainNav'

export function Header() {
  return (
    <>
      {/* Hidden until a keyboard user presses Tab: then it is the first thing they reach. */}
      <a
        href="#main"
        className="sr-only z-10 rounded-control bg-ink font-bold text-canvas no-underline focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:px-4 focus:py-2"
      >
        Skip to main content
      </a>
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-x-8 gap-y-3 px-gutter py-4">
          <Link
            href="/"
            className="flex min-h-11 items-center gap-3 font-heading text-xl font-black text-ink no-underline"
          >
            <span className="framed grid size-10 place-items-center rounded-control bg-yellow-tint [--offset-size:3px]">
              <Coffee aria-hidden="true" className="size-6" strokeWidth={2.25} />
            </span>
            {SITE_NAME}
          </Link>
          <MainNav />
        </div>
      </header>
    </>
  )
}
