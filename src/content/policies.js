// Static content for the four long-form policy pages. Each section has a
// stable `id` used both as the in-page anchor and the table-of-contents
// entry. `body` is an ordered list of blocks: a plain string is a paragraph,
// `{ list: [...] }` renders as a bullet list, `{ ordered: [...] }` as a
// numbered list.
import { supportConfig } from '../config/support.js'

const contactSection = (lines) => lines.filter(Boolean)

export const shippingPolicy = {
  title: 'Shipping Policy',
  subtitle: 'From our store to your doorstep.',
  sections: [
    {
      id: 'overview',
      heading: 'Overview',
      body: [
        'At The Dripp Store, every order is carefully prepared, quality-checked and packed before dispatch. We aim to provide a reliable and convenient delivery experience for all our customers.',
      ],
    },
    {
      id: 'order-processing',
      heading: 'Order Processing',
      body: [
        'Regular products are generally processed within 1–2 business days.',
        'Customized products are generally processed within 3–5 business days, depending on artwork requirements, garment availability, printing complexity and order quantity.',
        'Processing times may vary during sales, festivals, public holidays or periods of high demand.',
      ],
    },
    {
      id: 'delivery-locations',
      heading: 'Delivery Locations',
      body: [
        'We ship to serviceable PIN codes across India.',
        'Delivery availability depends on the destination and our shipping partners.',
      ],
    },
    {
      id: 'estimated-timelines',
      heading: 'Estimated Delivery Timelines',
      body: [
        {
          list: [
            'Regular order processing: 1–2 business days.',
            'Custom order processing: 3–5 business days.',
            'Estimated transit time: 3–7 business days after dispatch.',
          ],
        },
        'These are estimated timelines and may vary depending on the delivery location and operational circumstances.',
      ],
    },
    {
      id: 'shipping-charges',
      heading: 'Shipping Charges',
      body: [
        'Applicable shipping charges will be displayed during checkout before you confirm your order.',
        'Any free shipping offers are subject to the conditions of the applicable promotion.',
      ],
    },
    {
      id: 'custom-orders',
      heading: 'Custom Orders',
      body: [
        'Customized products are made according to your selected artwork, garment, colour, size and printing requirements.',
        'Production begins after the required payment and order confirmation.',
        'Complex designs and bulk orders may require additional production time.',
      ],
    },
    {
      id: 'order-tracking',
      heading: 'Order Tracking',
      body: [
        'Once your order has been dispatched, available tracking information can be viewed in the My Orders section.',
        'For tracking assistance, contact our support team with your Order ID.',
      ],
    },
    {
      id: 'local-self-delivery',
      heading: 'Local and Self-Delivery',
      body: [
        'Local or self-delivery may be arranged for eligible orders and locations, subject to confirmation from our team.',
        'Courier tracking numbers may not be available for orders delivered directly by The Dripp Store.',
      ],
    },
    {
      id: 'incorrect-shipping-information',
      heading: 'Incorrect Shipping Information',
      body: [
        'Customers should provide an accurate shipping address, PIN code and contact number when placing an order.',
        'If you notice an error in your delivery information, contact our support team as soon as possible.',
        'Address changes may not be possible after dispatch.',
      ],
    },
    {
      id: 'delivery-delays',
      heading: 'Delivery Delays',
      body: [
        'Delivery may occasionally be affected by weather conditions, public holidays, transportation disruptions or other unforeseen circumstances.',
        'If your order is delayed beyond the communicated delivery schedule, contact us for assistance and available remedies.',
      ],
    },
    {
      id: 'undelivered-orders',
      heading: 'Undelivered Orders',
      body: [
        'If a delivery attempt is unsuccessful, our shipping partner may attempt redelivery or return the shipment.',
        'Our team will assist you with the available resolution based on the circumstances and applicable consumer rights.',
      ],
    },
    {
      id: 'need-assistance',
      heading: 'Need Assistance?',
      body: ['For shipping or delivery-related questions, contact our customer support team with your Order ID.'],
    },
  ],
}

export const returnRefundPolicy = {
  title: 'Return and Refund Policy',
  subtitle: 'Your satisfaction matters to us.',
  sections: [
    {
      id: 'overview',
      heading: 'Overview',
      body: [
        'At The Dripp Store, we are committed to delivering quality apparel and a reliable shopping experience.',
        'If you experience an issue with your purchase, our team will assist you according to the following policy and your applicable consumer rights.',
      ],
    },
    {
      id: 'regular-returns',
      heading: 'Regular Product Returns',
      body: [
        'Eligible regular products may be requested for voluntary return or exchange within 7 days of delivery.',
        'For voluntary returns:',
        {
          list: [
            'The product must be unused and unwashed.',
            'The original tags should remain attached.',
            'The product should be in its original condition.',
            'Original packaging should be retained where possible.',
            'Proof of purchase or Order ID must be provided.',
          ],
        },
        'Exchanges are subject to product and size availability.',
      ],
    },
    {
      id: 'custom-returns',
      heading: 'Customized Product Returns',
      body: [
        'Customized products are specially produced according to your selected garment, artwork, colour, size and printing instructions.',
        'Therefore, customized products are not eligible for voluntary returns or exchanges due solely to:',
        {
          list: [
            'Change of mind.',
            'Incorrect size selected by the customer.',
            'Incorrect colour selected by the customer.',
            'Artwork or design selected incorrectly by the customer.',
            'Personal preference after production.',
          ],
        },
        'This restriction does not exclude remedies for defective, damaged, incorrect, misrepresented or materially misprinted products.',
      ],
    },
    {
      id: 'damaged-defective-incorrect',
      heading: 'Damaged, Defective or Incorrect Products',
      body: [
        'Please contact our support team if:',
        {
          list: [
            'You receive a damaged product.',
            'You receive a defective product.',
            'You receive an incorrect product, size or colour compared with your confirmed order.',
            'The printed artwork materially differs from the agreed design.',
            'The product does not match its advertised or agreed specifications.',
            'Your order is delivered late and an applicable remedy is available under consumer law.',
          ],
        },
        'We encourage customers to report visible issues promptly after delivery.',
        'Reporting an issue outside a suggested reporting period does not automatically remove applicable statutory consumer rights.',
      ],
    },
    {
      id: 'how-to-request',
      heading: 'How to Request a Return',
      body: [
        'Contact our customer support team and provide:',
        {
          ordered: [
            'Your Order ID.',
            'A description of the issue.',
            'Relevant product photographs, where available.',
            'Details of the requested resolution.',
          ],
        },
        'Our team will review the request and provide instructions regarding return, replacement, exchange or refund.',
      ],
    },
    {
      id: 'refund-processing',
      heading: 'Refund Processing',
      body: [
        'Once a refund is approved, we aim to initiate it within 5–7 business days, subject to applicable legal requirements.',
        'Refunds are generally issued through the original payment method or another agreed method.',
        'The time taken for the refund to reflect in your account may depend on your bank or payment provider.',
      ],
    },
    {
      id: 'order-cancellation',
      heading: 'Order Cancellation',
      body: [
        'Regular orders may be eligible for cancellation before dispatch, depending on their current status.',
        'Customized orders may be eligible for voluntary cancellation before production begins.',
        'Once customization production has started, voluntary cancellation may no longer be available.',
        'Contact our support team as early as possible to request cancellation.',
      ],
    },
    {
      id: 'return-shipping-charges',
      heading: 'Return Shipping Charges',
      body: [
        'Return shipping arrangements and any applicable charges will be communicated during the return process.',
        'Customers will not be charged for correcting errors attributable to The Dripp Store where required by applicable law.',
      ],
    },
    {
      id: 'consumer-rights',
      heading: 'Consumer Rights',
      body: [
        'Nothing in this policy limits or excludes any mandatory rights, remedies or protections available to customers under applicable Indian consumer protection laws.',
      ],
    },
    {
      id: 'contact-support',
      heading: 'Contact Support',
      body: ['For assistance with returns, replacements, cancellations or refunds, contact our customer support team with your Order ID.'],
    },
  ],
}

export const privacyPolicy = {
  title: 'Privacy Policy',
  subtitle: 'Your privacy. Our responsibility.',
  sections: [
    {
      id: 'introduction',
      heading: 'Introduction',
      body: [
        'The Dripp Store respects your privacy and is committed to handling your personal information responsibly.',
        'This Privacy Policy explains how personal information is collected, used, stored and shared when you visit our website, create an account or purchase our products.',
      ],
    },
    {
      id: 'information-we-collect',
      heading: 'Information We Collect',
      body: [
        'Depending on the services you use, we may collect:',
        {
          list: [
            'Full name.',
            'Mobile number.',
            'Email address.',
            'Shipping and billing address.',
            'Account and authentication information.',
            'Order history.',
            'Payment references and transaction information.',
            'Uploaded custom artwork.',
            'Product preferences.',
            'Customer support communications.',
            'Device, browser and website usage information.',
          ],
        },
      ],
    },
    {
      id: 'how-we-use-information',
      heading: 'How We Use Your Information',
      body: [
        'We use personal information for purposes such as:',
        {
          list: [
            'Creating and managing customer accounts.',
            'Authenticating customers.',
            'Processing orders and payments.',
            'Preparing customized products.',
            'Managing shipping and delivery.',
            'Providing customer support.',
            'Processing cancellations, returns and refunds.',
            'Maintaining website security.',
            'Preventing fraudulent activities.',
            'Improving website performance and user experience.',
            'Meeting applicable legal and accounting obligations.',
          ],
        },
        'Promotional communications will be sent only where permitted by applicable law.',
      ],
    },
    {
      id: 'account-authentication',
      heading: 'Account Authentication',
      body: [
        'Our website may support mobile number verification and Google account sign-in.',
        'When you use a third-party authentication provider, we receive the information necessary to authenticate and manage your account, according to the permissions granted.',
        'We do not request access to unrelated information in your Google account.',
      ],
    },
    {
      id: 'payment-information',
      heading: 'Payment Information',
      body: [
        'Payments may be processed through authorized third-party payment service providers.',
        'Payment providers handle payment credentials according to their respective security and privacy practices.',
        'We may retain transaction references, payment status and order-related financial information for fulfilment, accounting and refund purposes.',
      ],
    },
    {
      id: 'customer-uploaded-artwork',
      heading: 'Customer-Uploaded Artwork',
      body: [
        'Artwork uploaded for customization is used for purposes related to processing your request, preparing your garment, fulfilling your order and providing customer support.',
        'We will not use customer-uploaded artwork for unrelated promotional or commercial purposes without appropriate permission, unless otherwise permitted or required by law.',
      ],
    },
    {
      id: 'cookies',
      heading: 'Cookies and Similar Technologies',
      body: [
        'Our website may use cookies, browser storage and similar technologies to:',
        {
          list: [
            'Maintain login sessions.',
            'Remember shopping cart items.',
            'Save website preferences.',
            'Support website functionality.',
            'Improve performance and security.',
            'Analyse website usage, where applicable.',
          ],
        },
        'Customers may manage certain cookie preferences through their browser settings.',
        'Disabling essential browser storage may affect website functionality.',
      ],
    },
    {
      id: 'information-sharing',
      heading: 'Information Sharing',
      body: [
        'We may share necessary personal information with:',
        {
          list: [
            'Payment service providers.',
            'Shipping and delivery partners.',
            'Authentication providers.',
            'Website hosting and technology providers.',
            'Printing and fulfilment partners, where applicable.',
            'Government or regulatory authorities when legally required.',
          ],
        },
        'Information is shared only for relevant operational, contractual or lawful purposes.',
      ],
    },
    {
      id: 'data-security',
      heading: 'Data Security',
      body: [
        'We take reasonable technical and organizational measures to protect personal information against unauthorized access, loss, misuse, alteration or disclosure.',
        'No method of electronic storage or transmission can be guaranteed to be completely secure.',
      ],
    },
    {
      id: 'data-retention',
      heading: 'Data Retention',
      body: [
        'Personal information is retained for as long as reasonably necessary to provide our services, manage customer orders, resolve disputes and comply with applicable legal requirements.',
      ],
    },
    {
      id: 'your-privacy-rights',
      heading: 'Your Privacy Rights',
      body: [
        'Subject to applicable law, customers may request:',
        {
          list: [
            'Access to personal information.',
            'Correction of inaccurate information.',
            'Deletion of eligible personal information.',
            'Withdrawal of applicable consent.',
            'Grievance redressal.',
          ],
        },
        'To exercise these rights, contact our designated privacy support or grievance contact.',
        'Certain information may need to be retained to satisfy legal, accounting or contractual obligations.',
      ],
    },
    {
      id: 'childrens-privacy',
      heading: 'Children’s Privacy',
      body: [
        'Our website is not intended for independent purchases by children.',
        'Where services are used by minors, appropriate parental or guardian involvement and applicable legal requirements must be followed.',
      ],
    },
    {
      id: 'third-party-services',
      heading: 'Third-Party Services',
      body: [
        'Our website may contain links to external services, including WhatsApp, Instagram, payment platforms and authentication providers.',
        'These services are governed by their own privacy policies and terms.',
      ],
    },
    {
      id: 'changes-to-policy',
      heading: 'Changes to This Policy',
      body: [
        'We may update this Privacy Policy to reflect changes in our services, operational practices or applicable legal requirements.',
        'The updated version will be available on this page.',
      ],
    },
    {
      id: 'contact-information',
      heading: 'Contact Information',
      body: [
        'For privacy-related questions, requests or complaints:',
        {
          list: contactSection([
            'Business: The Dripp Store',
            supportConfig.legalBusinessName && `Legal business name: ${supportConfig.legalBusinessName}`,
            supportConfig.supportEmail ? `Email: ${supportConfig.supportEmail}` : 'Email: [Pending confirmation]',
            supportConfig.grievanceOfficerName
              ? `Grievance Officer: ${supportConfig.grievanceOfficerName}`
              : 'Grievance Officer: [Pending confirmation]',
            supportConfig.grievancePhone ? `Contact number: ${supportConfig.grievancePhone}` : 'Contact number: [Pending confirmation]',
            supportConfig.businessAddress ? `Business address: ${supportConfig.businessAddress}` : 'Business address: [Pending confirmation]',
          ]),
        },
      ],
    },
  ],
}

export const termsConditions = {
  title: 'Terms and Conditions',
  subtitle: 'Everything you should know before shopping with us.',
  sections: [
    {
      id: 'introduction',
      heading: 'Introduction',
      body: [
        'Welcome to The Dripp Store.',
        'These Terms and Conditions govern your use of our website, products and customization services.',
        'By accessing our website or placing an order, you agree to these terms, subject to your rights under applicable law.',
      ],
    },
    {
      id: 'eligibility',
      heading: 'Eligibility',
      body: [
        'Customers must have the legal capacity to enter into a purchase transaction.',
        'Minors should use our services with appropriate parental or guardian involvement.',
        'Customers agree to provide accurate information during account registration, checkout and order placement.',
      ],
    },
    {
      id: 'products-availability',
      heading: 'Products and Availability',
      body: [
        'All products are subject to availability.',
        'We aim to provide accurate product descriptions, photographs, pricing, colours and size information.',
        'Minor variations in garment colour and appearance may occur due to lighting, screen settings and manufacturing processes.',
      ],
    },
    {
      id: 'pricing-payments',
      heading: 'Pricing and Payments',
      body: [
        'All product prices are displayed in Indian Rupees (INR).',
        'Applicable taxes, shipping charges, customization charges and discounts will be reflected in the order details before confirmation.',
        'Customers must complete the required payment using an available payment method.',
        'Customized orders require advance payment.',
        'We may update product prices and promotional offers for future purchases. Confirmed orders will be handled according to their agreed terms and applicable law.',
      ],
    },
    {
      id: 'order-acceptance',
      heading: 'Order Acceptance',
      body: [
        'An order is subject to confirmation, product availability and successful payment where required.',
        'If an order cannot be fulfilled, we will inform the customer and provide an appropriate resolution, including applicable refunds.',
      ],
    },
    {
      id: 'customized-products',
      heading: 'Customized Products',
      body: [
        'Customers are responsible for reviewing their customization selections before confirming an order. These include:',
        {
          list: ['Garment category.', 'Colour.', 'Size.', 'Quantity.', 'Uploaded artwork.', 'Print position.', 'Customization instructions.'],
        },
        'Customized products will be prepared according to the agreed order specifications.',
        'Minor production variations may occur without materially changing the agreed design or product specifications.',
      ],
    },
    {
      id: 'customer-artwork',
      heading: 'Customer-Uploaded Artwork',
      body: [
        'By uploading artwork, customers confirm that they own the relevant artwork or have the necessary rights and permissions to reproduce it.',
        'Customers grant The Dripp Store limited permission to reproduce and process the artwork for the purpose of fulfilling their customized order.',
        'We reserve the right to decline designs that are unlawful or infringe third-party intellectual property rights.',
        'We do not acquire ownership of customer-uploaded artwork merely because it is uploaded to our website.',
      ],
    },
    {
      id: 'shipping-delivery',
      heading: 'Shipping and Delivery',
      body: [
        'Shipping arrangements, estimated delivery timelines and charges are governed by our Shipping Policy.',
        'Customers are responsible for providing accurate delivery information.',
      ],
    },
    {
      id: 'returns-refunds-cancellations',
      heading: 'Returns, Refunds and Cancellations',
      body: [
        'Return, refund, replacement and cancellation requests are governed by our Return and Refund Policy and applicable consumer protection laws.',
        'Customized products are generally not eligible for voluntary change-of-mind returns.',
        'Applicable remedies remain available for defective, damaged, incorrect or materially non-conforming products.',
      ],
    },
    {
      id: 'intellectual-property',
      heading: 'Intellectual Property',
      body: [
        'The Dripp Store’s original branding, logos, website content and original designs are protected by applicable intellectual property laws.',
        'Unauthorized copying, reproduction or commercial distribution of materials owned by The Dripp Store is prohibited.',
        'Third-party intellectual property remains the property of its respective owners.',
      ],
    },
    {
      id: 'account-responsibility',
      heading: 'Customer Account Responsibility',
      body: [
        'Customers are responsible for maintaining the confidentiality and security of their account access.',
        'Customers should notify us if they believe their account has been accessed without authorization.',
      ],
    },
    {
      id: 'prohibited-activities',
      heading: 'Prohibited Activities',
      body: [
        'Users must not:',
        {
          list: [
            'Engage in fraudulent transactions.',
            'Provide intentionally misleading information.',
            'Misuse promotional offers.',
            'Upload malicious or unlawful content.',
            'Infringe intellectual property rights.',
            'Attempt to gain unauthorized access to website systems.',
            'Interfere with website functionality or other customer accounts.',
          ],
        },
      ],
    },
    {
      id: 'promotions-offers',
      heading: 'Promotions and Offers',
      body: [
        'Discounts, coupons and promotional offers are subject to their respective conditions, eligibility requirements and validity periods.',
        'Applicable offer conditions will be communicated before purchase.',
      ],
    },
    {
      id: 'limitation-of-liability',
      heading: 'Limitation of Liability',
      body: [
        'To the extent permitted by applicable law, The Dripp Store is not responsible for indirect losses arising from circumstances outside its reasonable control.',
        'Nothing in these terms excludes liability or consumer remedies that cannot lawfully be excluded.',
      ],
    },
    {
      id: 'privacy',
      heading: 'Privacy',
      body: ['The collection and handling of personal information is governed by our Privacy Policy.'],
    },
    {
      id: 'changes-to-terms',
      heading: 'Changes to Terms',
      body: [
        'We may update these Terms and Conditions periodically to reflect changes in our services, business practices or applicable laws.',
        'Updated terms will be published on this page and applied in accordance with applicable law.',
      ],
    },
    {
      id: 'governing-law',
      heading: 'Governing Law',
      body: [
        'These Terms and Conditions are governed by the applicable laws of India.',
        'Nothing in these terms restricts customers from exercising their statutory consumer rights or approaching an appropriate consumer dispute redressal authority.',
      ],
    },
    {
      id: 'contact-us',
      heading: 'Contact Us',
      body: [
        'For questions regarding these Terms and Conditions:',
        {
          list: contactSection([
            'Brand: The Dripp Store',
            supportConfig.legalBusinessName && `Legal business name: ${supportConfig.legalBusinessName}`,
            supportConfig.supportEmail ? `Email: ${supportConfig.supportEmail}` : 'Email: [Pending confirmation]',
            supportConfig.supportPhone ? `Phone: ${supportConfig.supportPhone}` : 'Phone: [Pending confirmation]',
            supportConfig.businessAddress ? `Business address: ${supportConfig.businessAddress}` : 'Business address: [Pending confirmation]',
          ]),
        },
      ],
    },
  ],
}
