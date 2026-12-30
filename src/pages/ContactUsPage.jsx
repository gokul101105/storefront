import { Handshake, Mail, MessageCircle, AtSign, Clock, Package, Ruler, RotateCcw, Shirt, Boxes } from 'lucide-react'
import SupportPageLayout from '../components/support/SupportPageLayout'
import SupportContactCard from '../components/support/SupportContactCard'
import { supportConfig, whatsappLink, mailtoLink, telLink } from '../config/support'
import { useStoreSettings } from '../lib/useStoreSettings'

const enquiryTopics = [
  { icon: Package, title: 'Order and delivery enquiries' },
  { icon: Shirt, title: 'Custom T-shirt printing' },
  { icon: Ruler, title: 'Product and sizing assistance' },
  { icon: RotateCcw, title: 'Returns and refunds' },
  { icon: Boxes, title: 'Bulk orders' },
  { icon: Handshake, title: 'Collaborations and partnerships' },
]

export default function ContactUsPage() {
  const waLink = whatsappLink('Hi! I’d like some help with The Dripp Store.')
  const bulkWaLink = whatsappLink('Hi! I’d like to enquire about a bulk/custom order.')
  const storeSettings = useStoreSettings()
  const supportEmail = storeSettings.email || supportConfig.supportEmail
  const supportPhone = storeSettings.phone || supportConfig.supportPhone
  const emailLink = mailtoLink(supportEmail)
  const phoneLink = telLink(supportPhone)
  const grievancePhoneLink = telLink(supportConfig.grievancePhone)

  return (
    <SupportPageLayout
      title="We’re Here to Help"
      subtitle="Have a question? Let’s talk."
      description="Get in touch with The Dripp Store over WhatsApp, email or Instagram for order help, custom T-shirt printing, bulk orders and more."
      path="/contact-us"
    >
      <section className="support-section">
        <h2>Get in Touch</h2>
        <p>
          At The Dripp Store, we believe great customer service is just as important as great clothing. Whether you need
          help with an order, want to create a customized T-shirt, or have questions about our collections, our team is
          here to assist you.
        </p>
      </section>

      <section className="support-section">
        <h2>Contact Information</h2>
        <div className="support-card-grid">
          <SupportContactCard
            icon={MessageCircle}
            title="WhatsApp Support"
            action={
              waLink ? (
                <a className="button" href={waLink} target="_blank" rel="noreferrer">
                  Chat on WhatsApp
                </a>
              ) : (
                <p className="muted">WhatsApp support is coming soon.</p>
              )
            }
          >
            Need assistance? Connect with us on WhatsApp for order enquiries, customization requests, product information
            and general support.
          </SupportContactCard>

          <SupportContactCard
            icon={Mail}
            title="Email Support"
            action={
              emailLink ? (
                <a className="button secondary" href={emailLink}>
                  Send an Email
                </a>
              ) : (
                <p className="muted">Email support is coming soon.</p>
              )
            }
          >
            For detailed enquiries, returns, refunds, collaborations and other assistance, reach out to our customer
            support team.
            {supportEmail && (
              <>
                <br />
                <a href={emailLink}>{supportEmail}</a>
              </>
            )}
          </SupportContactCard>

          <SupportContactCard
            icon={AtSign}
            title="Instagram"
            action={
              supportConfig.instagramUrl ? (
                <a className="button secondary" href={supportConfig.instagramUrl} target="_blank" rel="noreferrer">
                  Follow Us
                </a>
              ) : (
                <p className="muted">Follow link coming soon.</p>
              )
            }
          >
            Stay connected with The Dripp Store. Discover our latest collections, product launches, exclusive updates
            and streetwear inspiration.
            {supportConfig.instagramHandle && <> {supportConfig.instagramHandle}</>}
          </SupportContactCard>

          <SupportContactCard icon={Clock} title="Business Hours">
            {supportConfig.businessHours || 'Hours to be confirmed.'}
            <br />
            Messages received outside our working hours will be attended to as soon as possible.
          </SupportContactCard>
        </div>
      </section>

      <section className="support-section">
        <h2>How Can We Help You?</h2>
        <div className="support-card-grid support-card-grid-compact">
          {enquiryTopics.map(({ icon, title }) => (
            <SupportContactCard key={title} icon={icon} title={title} />
          ))}
        </div>
      </section>

      <section className="support-section">
        <h2>Bulk Orders &amp; Collaborations</h2>
        <p>Looking for customized T-shirts for your college, team, company, event or community?</p>
        <p>We offer personalized apparel solutions based on your design and quantity requirements.</p>
        <p>Contact us to discuss your ideas, printing requirements and bulk order pricing.</p>
        {bulkWaLink && (
          <a className="button" href={bulkWaLink} target="_blank" rel="noreferrer">
            Enquire on WhatsApp
          </a>
        )}
      </section>

      <section className="support-section">
        <h2>Order-Related Assistance</h2>
        <p>For faster assistance, please keep your Order ID and relevant order details ready when contacting our support team.</p>
      </section>

      <section className="support-section">
        <h2>Business &amp; Grievance Information</h2>
        <ul className="support-business-info">
          <li>Legal business name: {supportConfig.legalBusinessName || 'Pending confirmation'}</li>
          <li>Business address: {storeSettings.address || supportConfig.businessAddress || 'Pending confirmation'}</li>
          <li>
            Customer support number:{' '}
            {phoneLink ? <a href={phoneLink}>{supportPhone}</a> : 'Pending confirmation'}
          </li>
          <li>Grievance Officer: {supportConfig.grievanceOfficerName || 'Pending confirmation'}</li>
          <li>
            Grievance email and phone:{' '}
            {supportConfig.grievanceEmail || grievancePhoneLink ? (
              <>
                {supportConfig.grievanceEmail && <a href={mailtoLink(supportConfig.grievanceEmail)}>{supportConfig.grievanceEmail}</a>}
                {supportConfig.grievanceEmail && supportConfig.grievancePhone && ' · '}
                {grievancePhoneLink && <a href={grievancePhoneLink}>{supportConfig.grievancePhone}</a>}
              </>
            ) : (
              'Pending confirmation'
            )}
          </li>
        </ul>
        <p>
          We acknowledge consumer complaints within 48 hours, provide a copy of the recorded complaint and aim to resolve
          complaints within one month of receipt in accordance with applicable requirements.
        </p>
      </section>
    </SupportPageLayout>
  )
}
