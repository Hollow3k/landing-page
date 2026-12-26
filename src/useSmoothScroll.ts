import Lenis from 'lenis'
import { useEffect } from 'react'

/** Eases mouse wheel scrolling and links within the page. Touch screens keep
    their own scrolling, and visitors who prefer reduced motion get none of this. */
export function useSmoothScroll() {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let lenis: Lenis | undefined

    const update = () => {
      lenis?.destroy()
      lenis = reducedMotion.matches ? undefined : new Lenis({ autoRaf: true, lerp: 0.12 })
    }

    // Handled here rather than by Lenis, which lets the browser jump to the
    // section for a moment before gliding there.
    const onClick = (event: MouseEvent) => {
      if (!lenis || event.defaultPrevented || event.button !== 0) return
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      const link = event.target instanceof Element && event.target.closest('a[href^="#"]')
      const hash = link && link.getAttribute('href')
      const section = hash && document.getElementById(hash.slice(1))
      if (!section) return

      event.preventDefault()
      if (window.location.hash !== hash) window.history.pushState(null, '', hash)
      lenis.scrollTo(section)
      // Keyboard users carry on from the section they went to.
      section.tabIndex = -1
      section.focus({ preventScroll: true })
    }

    update()
    reducedMotion.addEventListener('change', update)
    document.addEventListener('click', onClick)
    return () => {
      reducedMotion.removeEventListener('change', update)
      document.removeEventListener('click', onClick)
      lenis?.destroy()
    }
  }, [])
}
