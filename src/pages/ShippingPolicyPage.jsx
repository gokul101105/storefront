import SupportPageLayout from '../components/support/SupportPageLayout'
import PolicyDocument from '../components/support/PolicyDocument'
import { shippingPolicy } from '../content/policies'

export default function ShippingPolicyPage() {
  return (
    <SupportPageLayout
      title={shippingPolicy.title}
      subtitle={shippingPolicy.subtitle}
      description="How The Dripp Store processes, ships and delivers regular and customized orders across India, including timelines, charges and tracking."
      path="/shipping-policy"
      wide
    >
      <PolicyDocument sections={shippingPolicy.sections} />
    </SupportPageLayout>
  )
}
