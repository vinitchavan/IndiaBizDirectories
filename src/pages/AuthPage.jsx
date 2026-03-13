import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { MapPin, Eye, EyeOff, Building2, User, Loader2, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/context/AuthContext'

export default function AuthPage() {
  const [searchParams] = useSearchParams()
  const [mode, setMode] = useState(searchParams.get('mode') === 'signup' ? 'signup' : 'login')
  const [role, setRole] = useState('user')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const { signIn, signUp, demoSignIn, user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) navigate('/')
  }, [user, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (mode === 'login') {
        await signIn(email, password)
        navigate('/')
      } else {
        if (!name.trim()) { setError('Please enter your name'); setLoading(false); return }
        await signUp(email, password, role, name)
        setSuccess('Account created! Please check your email to verify.')
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleDemoLogin(demoRole) {
    demoSignIn(demoRole)
    navigate(demoRole === 'owner' ? '/dashboard' : '/')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-white flex flex-col">
      {/* Header */}
      <div className="p-4">
        <Link to="/" className="inline-flex items-center gap-2 text-teal-700 hover:text-teal-900 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          <span className="text-sm font-medium">Back to Home</span>
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 pb-8">
        <div className="w-full max-w-sm">
          {/* Logo */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-teal-700 rounded-2xl mb-3 shadow-lg">
              <MapPin className="h-7 w-7 text-amber-400" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">India Biz Directory</h1>
            <p className="text-gray-500 text-sm mt-1">
              {mode === 'login' ? 'Sign in to your account' : 'Create your free account'}
            </p>
          </div>

          {/* Tab Toggle */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
            <button
              onClick={() => { setMode('login'); setError('') }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${mode === 'login' ? 'bg-white text-teal-700 shadow-sm' : 'text-gray-600'}`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setMode('signup'); setError('') }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${mode === 'signup' ? 'bg-white text-teal-700 shadow-sm' : 'text-gray-600'}`}
            >
              Sign Up
            </button>
          </div>

          {/* Demo Login Buttons */}
          <div className="mb-4 space-y-2">
            <p className="text-xs text-center text-gray-500 font-medium">Quick Demo Access</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleDemoLogin('user')}
                className="flex items-center justify-center gap-2 py-2.5 px-3 border-2 border-teal-200 bg-teal-50 rounded-xl text-sm font-medium text-teal-700 hover:bg-teal-100 transition-colors"
              >
                <User className="h-4 w-4" />
                Demo User
              </button>
              <button
                onClick={() => handleDemoLogin('owner')}
                className="flex items-center justify-center gap-2 py-2.5 px-3 border-2 border-amber-200 bg-amber-50 rounded-xl text-sm font-medium text-amber-700 hover:bg-amber-100 transition-colors"
              >
                <Building2 className="h-4 w-4" />
                Demo Owner
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 mb-4">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-xs text-gray-400 font-medium">or continue with email</span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <>
                {/* Role Selection */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 block mb-2">I am a...</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('user')}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${role === 'user' ? 'border-teal-600 bg-teal-50' : 'border-gray-200 bg-white'}`}
                    >
                      <User className={`h-5 w-5 ${role === 'user' ? 'text-teal-600' : 'text-gray-400'}`} />
                      <span className={`text-xs font-semibold ${role === 'user' ? 'text-teal-700' : 'text-gray-600'}`}>
                        Normal User
                      </span>
                      <span className="text-xs text-gray-400">Browse & find</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('owner')}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${role === 'owner' ? 'border-amber-500 bg-amber-50' : 'border-gray-200 bg-white'}`}
                    >
                      <Building2 className={`h-5 w-5 ${role === 'owner' ? 'text-amber-600' : 'text-gray-400'}`} />
                      <span className={`text-xs font-semibold ${role === 'owner' ? 'text-amber-700' : 'text-gray-600'}`}>
                        Business Owner
                      </span>
                      <span className="text-xs text-gray-400">List & manage</span>
                    </button>
                  </div>
                </div>

                <div>
                  <Label htmlFor="name" className="text-sm font-medium text-gray-700">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Ramesh Sharma"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                    className="mt-1"
                  />
                </div>
              </>
            )}

            <div>
              <Label htmlFor="email" className="text-sm font-medium text-gray-700">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="password" className="text-sm font-medium text-gray-700">Password</Label>
              <div className="relative mt-1">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder={mode === 'signup' ? 'Min. 8 characters' : 'Enter your password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  minLength={mode === 'signup' ? 8 : undefined}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded-lg">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-3 py-2 rounded-lg">
                {success}
              </div>
            )}

            <Button type="submit" className="w-full h-11 font-semibold" disabled={loading}>
              {loading ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Please wait...</>
              ) : mode === 'login' ? 'Sign In' : 'Create Account'}
            </Button>
          </form>

          <p className="text-center text-xs text-gray-500 mt-4">
            {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
            <button
              onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError('') }}
              className="text-teal-600 font-semibold hover:underline"
            >
              {mode === 'login' ? 'Sign Up Free' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
