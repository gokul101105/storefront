import SupportPageLayout from '../components/support/SupportPageLayout'
import PolicyDocument from '../components/support/PolicyDocument'
import { privacyPolicy } from '../content/policies'
import { supportConfig } from '../config/support'

export default function PrivacyPolicyPage() {
  return (
    <SupportPageLayout
      title={privacyPolicy.title}
      subtitle={privacyPolicy.subtitle}
      description="How The Dripp Store collects, uses, stores and shares your personal information when you shop with us."
      path="/privacy-policy"
      wide
    >
      <PolicyDocument sections={privacyPolicy.sections} lastUpdated={supportConfig.policyEffectiveDate || 'Pending confirmation'} />
    </SupportPageLayout>
  )
}
