import { Facebook, Instagram, Linkedin, Mail, MapPin, Whatsapp } from 'iconoir-react'
import { footerConfig } from '@/config/footer'

// Nota: no usar el elemento <footer>. El CSS del paquete Wara trae una regla
// global para `footer` (padding, borde, flex) que le gana a Tailwind.

type FooterLink = {
  label: string
  href: string
  Icon: typeof Mail
}

function buildLinks(): FooterLink[] {
  const cfg = footerConfig
  const links: (FooterLink | null)[] = [
    cfg.instagram ? { label: 'Instagram de WARA GPS', href: cfg.instagram, Icon: Instagram } : null,
    cfg.linkedin ? { label: 'LinkedIn de WARA GPS', href: cfg.linkedin, Icon: Linkedin } : null,
    cfg.facebook ? { label: 'Facebook de WARA GPS', href: cfg.facebook, Icon: Facebook } : null,
    cfg.email ? { label: `Escribir a ${cfg.email}`, href: `mailto:${cfg.email}`, Icon: Mail } : null,
    cfg.whatsapp
      ? { label: 'WhatsApp de WARA GPS', href: `https://wa.me/${cfg.whatsapp}`, Icon: Whatsapp }
      : null,
    cfg.maps.url && cfg.maps.label
      ? { label: cfg.maps.label, href: cfg.maps.url, Icon: MapPin }
      : null,
  ]
  return links.filter((l): l is FooterLink => l !== null)
}

export function Footer({ className = '' }: { className?: string }) {
  const links = buildLinks()
  const year = new Date().getFullYear()

  return (
    <div
      role="contentinfo"
      className={`border-t border-[var(--border-default)] ${className}`}
    >
      <div className="mx-auto flex min-h-11 max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2 md:px-10">
        <p className="body-md m-0 text-[var(--text-secondary)]">
          © {year} {footerConfig.copyright}
        </p>
        {links.length > 0 && (
          <div className="flex items-center gap-1">
            {links.map(({ label, href, Icon }) => {
              const isMail = href.startsWith('mailto:')
              return (
                <a
                  key={label}
                  href={href}
                  {...(!isMail && { target: '_blank', rel: 'noopener noreferrer' })}
                  aria-label={label}
                  title={label}
                  className="aw-link flex h-9 w-9 items-center justify-center !text-[var(--icon-muted)] hover:!text-[var(--text-primary)]"
                >
                  <Icon width={16} height={16} aria-hidden="true" />
                </a>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
