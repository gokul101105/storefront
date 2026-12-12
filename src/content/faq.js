// Static FAQ content for the /faq page. Grouped by category so the page can
// offer both a search field and category filters without fetching anything.
export const faqCategories = [
  {
    id: 'orders',
    label: 'Orders & Shopping',
    items: [
      {
        question: 'How do I place an order?',
        answer:
          'Browse our collections, select your preferred product, colour and size, add the item to your cart and proceed to checkout. Complete the required details and choose an available payment method to place your order.',
      },
      {
        question: 'Do I need an account to place an order?',
        answer:
          'Eligible regular products may be purchased using guest checkout. Customized orders require a customer account so that your artwork and order details can be managed securely.',
      },
      {
        question: 'How can I check my order status?',
        answer: 'Sign in to your account and visit the My Orders section to view your order details and current status.',
      },
      {
        question: 'Can I modify my order after placing it?',
        answer:
          'Please contact our support team immediately. Changes may be possible before processing or production begins, depending on the current order status.',
      },
      {
        question: 'Can I cancel my order?',
        answer:
          'Cancellation eligibility depends on the order status. Contact us as soon as possible to request cancellation before production or dispatch.',
      },
    ],
  },
  {
    id: 'custom',
    label: 'Custom T-Shirts & Printing',
    items: [
      {
        question: 'Can I create my own customized T-shirt?',
        answer:
          'Yes! Visit our Customize section, select your preferred garment, colour and size, upload your artwork and provide your printing requirements.',
      },
      {
        question: 'Can I print designs on both the front and back?',
        answer:
          'Front and back printing is available for eligible customizable garments. Available print positions will be displayed during customization.',
      },
      {
        question: 'What artwork should I upload?',
        answer:
          'For the best printing results, upload a clear, high-resolution artwork file in one of the formats accepted by our customization tool. Transparent-background artwork is recommended where appropriate.',
      },
      {
        question: 'Can I upload my own logo or illustration?',
        answer:
          'Yes. You may upload your own logo, illustration, typography or artwork, provided you own the design or have permission to reproduce it.',
      },
      {
        question: 'Will the printed design look exactly like my uploaded image?',
        answer:
          'We aim to reproduce your artwork as accurately as possible. Minor differences in colour and appearance may occur due to screen settings, fabric colour and printing processes.',
      },
      {
        question: 'Do you accept bulk custom orders?',
        answer:
          'Yes, contact our team to discuss personalized apparel for colleges, events, organizations, companies and other bulk requirements.',
      },
      {
        question: 'Can customized products be returned?',
        answer:
          'Customized products are not eligible for change-of-mind returns. However, we provide applicable remedies for damaged, defective, incorrect or materially misprinted products.',
      },
    ],
  },
  {
    id: 'products',
    label: 'Products & Sizing',
    items: [
      {
        question: 'How do I choose the correct size?',
        answer:
          'Refer to the size chart available on the product page. We recommend checking garment measurements before placing your order.',
      },
      {
        question: 'What is the difference between oversized and regular-fit T-shirts?',
        answer:
          'Oversized T-shirts are designed with a relaxed, wider silhouette and dropped shoulders. Regular-fit T-shirts provide a more traditional, standard fit.',
      },
      {
        question: 'Will product colours look exactly the same as on my screen?',
        answer: 'Minor colour variations may occur depending on lighting, photography and your device’s display settings.',
      },
      {
        question: 'How should I care for my printed T-shirt?',
        answer:
          'Wash your garment inside out using cold water and follow the care instructions provided with the product. Avoid ironing directly over the printed design.',
      },
    ],
  },
  {
    id: 'payments',
    label: 'Payments',
    items: [
      {
        question: 'What payment methods do you accept?',
        answer: 'Available payment methods will be displayed during checkout.',
      },
      {
        question: 'Is Cash on Delivery available?',
        answer:
          'Cash on Delivery may be available for eligible regular products. Customized orders and orders containing customized products require advance payment.',
      },
      {
        question: 'What happens if my payment fails?',
        answer:
          'If your payment fails, check your payment status before attempting another transaction. If money has been deducted but your order is not confirmed, contact our support team with the transaction reference.',
      },
    ],
  },
  {
    id: 'shipping',
    label: 'Shipping & Delivery',
    items: [
      {
        question: 'Where do you deliver?',
        answer: 'We deliver to serviceable locations across India.',
      },
      {
        question: 'How long will my order take to arrive?',
        answer:
          'Delivery depends on the product, order processing requirements and destination. Customized products may require additional production time. Refer to our Shipping Policy for estimated timelines.',
      },
      {
        question: 'How can I track my shipment?',
        answer:
          'Available shipment tracking information can be accessed through your order details page. You may also contact our support team for assistance.',
      },
      {
        question: 'Can I change my shipping address?',
        answer:
          'Contact us immediately if you need to update your shipping address. Changes may not be possible once your order has been dispatched.',
      },
    ],
  },
  {
    id: 'returns',
    label: 'Returns & Refunds',
    items: [
      {
        question: 'What if I receive a damaged or incorrect product?',
        answer:
          'Contact our customer support team with your Order ID, a description of the issue and relevant photographs, where available.',
      },
      {
        question: 'How long does a refund take?',
        answer:
          'Approved refunds are initiated according to our Return and Refund Policy. The time taken to reflect in your account may depend on your payment provider.',
      },
      {
        question: 'How can I contact customer support?',
        answer: 'Visit our Contact Us page or use the WhatsApp support button available on our website.',
      },
    ],
  },
]

export const allFaqItems = faqCategories.flatMap((category) =>
  category.items.map((item) => ({ ...item, categoryId: category.id, categoryLabel: category.label })),
)
