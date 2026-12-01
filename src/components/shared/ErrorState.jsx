export default function ErrorState({ message = 'Please try again.', retry }) {
  return (
    <div className="catalogue-state" role="alert">
      <h2>Something went wrong</h2>
      <p>{message}</p>
      {retry && (
        <button className="button" type="button" onClick={retry}>
          Try again
        </button>
      )}
    </div>
  )
}
