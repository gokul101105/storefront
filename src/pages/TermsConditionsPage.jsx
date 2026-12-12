import SupportPageLayout from '../components/support/SupportPageLayout'
import PolicyDocument from '../components/support/PolicyDocument'
import { termsConditions } from '../content/policies'
import { supportConfig } from '../config/support'

export default function TermsConditionsPage() {
  return (
    <SupportPageLayout
      title={termsConditions.title}
      subtitle={termsConditions.subtitle}
      description="The terms and conditions governing orders, customization, payments, returns and your use of The Dripp Store website."
      path="/terms-and-conditions"
      wide
    >
      <PolicyDocument sections={termsConditions.sections} lastUpdated={supportConfig.policyEffectiveDate || 'Pending confirmation'} />
    </SupportPageLayout>
  )
}
