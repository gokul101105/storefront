export default function DemoPayment({ onSuccess, onFailure, disabled = false }) {
  return (
    <fieldset className="payment-methods">
      <legend>Payment</legend>
      <p className="payment-disclosure">
        This is a demo checkout. No real payment is taken and no card details are collected.
      </p>
      <button className="button" type="button" disabled={disabled} onClick={onSuccess}>
        {disabled ? 'Placing order…' : 'Simulate successful payment'}
      </button>
      <div className="address-actions">
        <button className="button secondary" type="button" disabled={disabled} onClick={onFailure}>
          Simulate failed payment
        </button>
      </div>
    </fieldset>
  )
}
