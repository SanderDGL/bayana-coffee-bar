// What this is: the top of every page. A "Skip to main content" link (keyboard users jump past the
// menu straight to the page), the site's name, which always leads home, and the main menu (MainNav).
// It does not stick to the top while scrolling, so it never covers what the user is reading.
//
// What to change for your own site: the logo (bayana-logo.png, next to this file). Its alt text is the
// site's name, SITE_NAME in src/content/campus-cycle.ts; the menu's links are in MainNav.tsx.
//
// The next line tells TypeScript that a picture can be imported. CI checks the types before Next.js
// has made its own file for that.
/// <reference types="next/image-types/global" />
import Image from 'next/image'
import Link from 'next/link'
import { SITE_NAME } from '@/content/campus-cycle'
import logo from './bayana-logo.png'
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
            className="flex min-h-11 items-center"
          >
            <Image src={logo} alt={SITE_NAME} priority className="h-7 w-auto" />
          </Link>
          <MainNav />
        </div>
      </header>
    </>
  )
}
