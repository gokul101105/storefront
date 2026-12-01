import LoginForm from '../components/auth/LoginForm'

export default function Login() {
  return (
    <div className="narrow inner auth-page">
      <h1>Sign in</h1>
      <p className="auth-lede">
        Sign in with your mobile number. We use a one-time code instead of a password.
      </p>
      <LoginForm />
    </div>
  )
}
