import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { signIn, isSupabaseConfigured } from '../../lib/admin.js'
import { Button, Card, Container, Input, SectionTitle, Toast } from '../../components/ui/index.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

export default function AdminLogin() {
  usePageTitle('Administration')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/admin'

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signIn(email, password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message || 'Connexion impossible.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="bg-ivory py-16 sm:py-24">
      <Container className="max-w-md">
        <SectionTitle title="Administration" subtitle="Espace réservé aux mariés." />
        <Card className="mt-10">
          {!isSupabaseConfigured ? (
            <div className="mb-4">
              <Toast tone="error" message="Supabase n'est pas configuré. Ajoutez les clés dans .env.local." />
            </div>
          ) : null}
          <form onSubmit={onSubmit} className="space-y-5">
            <Input
              label="E-mail"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Mot de passe"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {error ? <Toast tone="error" message={error} /> : null}
            <Button type="submit" disabled={loading || !isSupabaseConfigured} className="w-full">
              {loading ? 'Connexion…' : 'Se connecter'}
            </Button>
          </form>
          <p className="mt-5 text-xs text-stone">
            Les comptes admin sont créés manuellement dans Supabase (Auth).
          </p>
        </Card>
      </Container>
    </section>
  )
}
