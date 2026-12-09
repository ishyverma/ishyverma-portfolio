const EVENTS = ["pointermove", "pointerdown", "keydown", "scroll"] as const
/** For those who only look. */
const PATIENCE_MS = 5000

/**
 * Runs once the visitor does something, or has been here for a while. Until
 * then decorative scenes hold still on their first frame, and leave the device
 * to loading the page. Returns a function that cancels it.
 */
export function whenActive(start: () => void) {
  const stop = () => {
    clearTimeout(timer)
    EVENTS.forEach((event) => window.removeEventListener(event, run))
  }
  const run = () => {
    stop()
    start()
  }
  const timer = setTimeout(run, PATIENCE_MS)
  EVENTS.forEach((event) =>
    window.addEventListener(event, run, { passive: true })
  )
  return stop
}
