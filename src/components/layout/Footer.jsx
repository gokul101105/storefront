import { Link } from 'react-router-dom'

const shopLinks = [
  { to: '/shop', label: 'Shop All' },
  { to: '/categories', label: 'Categories' },
  { to: '/collections', label: 'Collections' },
  { to: '/custom', label: 'Custom T-shirts' },
]

const supportLinks = [
  { to: '/pages/faq', label: 'FAQ' },
  { to: '/pages/shipping', label: 'Shipping' },
  { to: '/pages/returns', label: 'Returns' },
  { to: '/contact', label: 'Contact' },
]

const legalLinks = [
  { to: '/pages/about', label: 'About' },
  { to: '/pages/privacy', label: 'Privacy' },
  { to: '/pages/terms', label: 'Terms' },
]

export default function Footer() {
  return (
    <footer className="bg-footer text-white">
      <div className="content-width grid grid-cols-1 md:grid-cols-4 gap-10 px-4 py-14">
        <div>
          <p className="font-display uppercase text-2xl font-extrabold mb-2">The Dripp Store</p>
          <p className="text-sm text-white/60">Premium streetwear for wherever the day takes you.</p>
        </div>

        <FooterColumn title="Shop" links={shopLinks} />
        <FooterColumn title="Customer Support" links={supportLinks} />

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[2px] mb-4">Social</p>
          <div className="flex flex-col gap-2 text-sm text-white/80">
            <span>Instagram</span>
            <span>Twitter</span>
            <span>YouTube</span>
          </div>
          <div className="flex flex-col gap-2 text-sm text-white/60 mt-6">
            {legalLinks.map((l) => (
              <Link key={l.to} to={l.to}>
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({ title, links }) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[2px] mb-4">{title}</p>
      <div className="flex flex-col gap-2 text-sm text-white/80">
        {links.map((l) => (
          <Link key={l.to} to={l.to}>
            {l.label}
          </Link>
        ))}
      </div>
    </div>
  )
}
