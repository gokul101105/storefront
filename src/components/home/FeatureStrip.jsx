import { Layers, ScanLine, ShieldCheck, Truck } from 'lucide-react'

const FEATURES = [
  [Layers, 'Premium Quality Fabric', 'Comfort in every layer.'],
  [ScanLine, 'High-Quality Prints', 'Detail in every graphic.'],
  [ShieldCheck, 'Secure Shopping', 'Explore our demo checkout.'],
  [Truck, 'Delivery Across India', 'Shipping details in our policy.'],
]

export default function FeatureStrip() {
  return (
    <div className="benefits wrap">
      {FEATURES.map(([Icon, title, text]) => (
        <div key={title}>
          <Icon size={26} aria-hidden="true" />
          <strong>{title}</strong>
          <small>{text}</small>
        </div>
      ))}
    </div>
  )
}
