const STEPS = [
  {
    image: '/images/how-it-works/upload-design.svg',
    title: 'Upload your design',
    text: 'Send us your artwork for the front, back, or both. PNG or JPG, up to 5 MB.',
  },
  {
    image: '/images/how-it-works/we-print.svg',
    title: 'We print it for you',
    text: 'Your design is printed on premium cotton in the size and colour you choose.',
  },
  {
    image: '/images/how-it-works/delivered.svg',
    title: 'Delivered to your door',
    text: 'Your custom tee ships straight to you, ready to wear.',
  },
]

export default function HowItWorks() {
  return (
    <div className="how-it-works">
      {STEPS.map((step, i) => (
        <div className="how-step" key={step.title}>
          <span className="how-step-number">{i + 1}</span>
          <img src={step.image} alt="" width="400" height="400" />
          <h3>{step.title}</h3>
          <p>{step.text}</p>
        </div>
      ))}
    </div>
  )
}
