import SupportPageLayout from '../components/support/SupportPageLayout'
import PolicyDocument from '../components/support/PolicyDocument'
import { returnRefundPolicy } from '../content/policies'

export default function ReturnRefundPolicyPage() {
  return (
    <SupportPageLayout
      title={returnRefundPolicy.title}
      subtitle={returnRefundPolicy.subtitle}
      description="Our return, exchange, cancellation and refund policy for regular and customized products at The Dripp Store, including how to request a return."
      path="/return-and-refund-policy"
      wide
    >
      <PolicyDocument sections={returnRefundPolicy.sections} />
    </SupportPageLayout>
  )
}
