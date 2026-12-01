import { ShieldCheck, Sparkles, Lock, Truck } from 'lucide-react'

const FEATURES = [
  { icon: Sparkles, title: 'Premium Quality Fabric', text: 'Soft, durable, built to last.' },
  { icon: ShieldCheck, title: 'High-Quality Prints', text: 'Prints that do not crack or fade.' },
  { icon: Lock, title: 'Secure Shopping', text: 'Your data stays protected.' },
  { icon: Truck, title: 'Delivery Across India', text: 'We ship to every pincode.' },
]

export default function FeatureStrip() {
  return (
    <section className="content-width px-4 py-16">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
        {FEATURES.map((f) => (
          <div key={f.title} className="text-center">
            <f.icon size={28} strokeWidth={1.5} className="mx-auto mb-3" />
            <p className="text-sm font-bold uppercase mb-1">{f.title}</p>
            <p className="text-xs text-muted">{f.text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
