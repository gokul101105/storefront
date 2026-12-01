export default function DemoPayment({ onSuccess, onFailure }) {
  return (
    <fieldset className="payment-methods">
      <legend>Payment</legend>
      <p className="payment-disclosure">
        This is a demo checkout. No real payment is taken and no card details are collected.
      </p>
      <button className="button" type="button" onClick={onSuccess}>
        Simulate successful payment
      </button>
      <div className="address-actions">
        <button className="button secondary" type="button" onClick={onFailure}>
          Simulate failed payment
        </button>
      </div>
    </fieldset>
  )
}
