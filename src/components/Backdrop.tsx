import DustCanvas from './DustCanvas'

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

/** Film tone, grain, dust and cinematic bars. Shared by every scene. */
export default function Backdrop() {
  return (
    <>
      <div
        className="fixed inset-0 pointer-events-none z-[1]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 40%, rgba(196, 96, 122, 0.16) 0%, rgba(30, 12, 20, 0.5) 45%, #0b0709 85%)',
        }}
      />
      <div
        className="fixed inset-0 pointer-events-none z-[2] mix-blend-soft-light opacity-60"
        style={{
          background:
            'linear-gradient(180deg, rgba(255, 200, 190, 0.08) 0%, rgba(140, 90, 110, 0.06) 100%)',
        }}
      />
      <div
        className="fixed inset-0 pointer-events-none z-[3] opacity-[0.055] mix-blend-overlay"
        style={{ backgroundImage: GRAIN }}
      />
      <DustCanvas />
      <div className="letterbox letterbox-top" />
      <div className="letterbox letterbox-bottom" />
    </>
  )
}
