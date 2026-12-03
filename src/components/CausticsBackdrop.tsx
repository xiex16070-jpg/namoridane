/** A printed grid on the paper stock. It does not need a canvas or a render loop. */
export function CausticsBackdrop({ variant = 'hero' }: { variant?: 'hero' | 'about' }) {
  return <div className={`paper-backdrop paper-backdrop--${variant}`} aria-hidden="true" />
}
