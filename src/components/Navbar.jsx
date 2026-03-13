import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Menu, X, MapPin, Building2, User, LogOut, PlusCircle, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { user, profile, signOut, demoSignOut, isOwner } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  function handleSignOut() {
    try { signOut() } catch { demoSignOut() }
    navigate('/')
    setMobileMenuOpen(false)
  }

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  return (
    <nav className="sticky top-0 z-40 bg-teal-800 text-white shadow-lg">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-lg">
            <div className="bg-amber-400 rounded-lg p-1">
              <MapPin className="h-5 w-5 text-teal-900" />
            </div>
            <span className="hidden sm:block">India Biz Directory</span>
            <span className="sm:hidden">IBD</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-2">
            <Link to="/search" className="text-teal-100 hover:text-white px-3 py-2 rounded-lg text-sm hover:bg-teal-700 transition-colors flex items-center gap-1">
              <Search className="h-4 w-4" />
              Browse
            </Link>
            {user ? (
              <>
                {isOwner && (
                  <Link to="/list-business" className="text-teal-100 hover:text-white px-3 py-2 rounded-lg text-sm hover:bg-teal-700 transition-colors flex items-center gap-1">
                    <PlusCircle className="h-4 w-4" />
                    List Business
                  </Link>
                )}
                <Link to="/dashboard" className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-teal-700 transition-colors">
                  <Avatar className="h-7 w-7">
                    <AvatarFallback className="text-xs bg-amber-400 text-teal-900">{initials}</AvatarFallback>
                  </Avatar>
                  <span className="text-sm text-teal-100">{profile?.full_name?.split(' ')[0]}</span>
                </Link>
                <Button size="sm" variant="ghost" onClick={handleSignOut} className="text-teal-200 hover:text-white hover:bg-teal-700">
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Link to="/auth">
                  <Button size="sm" variant="ghost" className="text-teal-100 hover:text-white hover:bg-teal-700">Sign In</Button>
                </Link>
                <Link to="/auth?mode=signup">
                  <Button size="sm" variant="amber" className="bg-amber-400 text-teal-900 hover:bg-amber-300 font-semibold">
                    List Your Business
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-teal-700 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-teal-900 border-t border-teal-700">
          <div className="px-4 py-3 space-y-1">
            <Link
              to="/search"
              className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-teal-800 transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Search className="h-5 w-5 text-teal-300" />
              <span>Browse Businesses</span>
            </Link>
            {user ? (
              <>
                {isOwner && (
                  <Link
                    to="/list-business"
                    className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-teal-800 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <PlusCircle className="h-5 w-5 text-amber-400" />
                    <span>List Your Business</span>
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-teal-800 transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <User className="h-5 w-5 text-teal-300" />
                  <span>{profile?.full_name || 'Dashboard'}</span>
                  <span className="ml-auto text-xs bg-teal-700 px-2 py-0.5 rounded-full capitalize">{profile?.role}</span>
                </Link>
                <button
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-teal-800 transition-colors text-red-300"
                  onClick={handleSignOut}
                >
                  <LogOut className="h-5 w-5" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-teal-800 transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <User className="h-5 w-5 text-teal-300" />
                  <span>Sign In</span>
                </Link>
                <Link
                  to="/auth?mode=signup"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div className="flex items-center gap-3 px-3 py-3 rounded-lg bg-amber-400 text-teal-900 font-semibold mt-2">
                    <Building2 className="h-5 w-5" />
                    <span>List Your Business Free</span>
                  </div>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
