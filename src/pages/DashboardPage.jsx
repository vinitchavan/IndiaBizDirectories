import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Building2, PlusCircle, Settings, LogOut, User, MapPin, Phone,
  BadgeCheck, Eye, Edit, Star, ArrowRight, Clock
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'
import { CATEGORIES, DEMO_BUSINESSES } from '@/lib/constants'

export default function DashboardPage() {
  const { user, profile, signOut, demoSignOut, isOwner } = useAuth()
  const navigate = useNavigate()
  const [businesses, setBusinesses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) fetchMyBusinesses()
  }, [user])

  async function fetchMyBusinesses() {
    try {
      const { data } = await supabase
        .from('businesses')
        .select('*')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false })

      setBusinesses(data || [])
    } catch {
      // Demo mode: show sample businesses for owner
      if (isOwner) {
        setBusinesses([DEMO_BUSINESSES[0], DEMO_BUSINESSES[1]])
      }
    } finally {
      setLoading(false)
    }
  }

  function handleSignOut() {
    try { signOut() } catch { demoSignOut() }
    navigate('/')
  }

  if (!user) {
    navigate('/auth')
    return null
  }

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Profile Header */}
      <div className="bg-gradient-to-br from-teal-900 to-teal-700 text-white px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border-2 border-white/30">
              <AvatarFallback className="text-lg bg-amber-400 text-teal-900 font-bold">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-xl font-bold">{profile?.full_name || user.email}</h1>
              <p className="text-teal-200 text-sm">{user.email}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${isOwner ? 'bg-amber-400 text-teal-900' : 'bg-teal-600 text-white'}`}>
                  {isOwner ? '🏪 Business Owner' : '👤 User'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {/* Business Owner Section */}
        {isOwner && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-gray-900">My Businesses</h2>
              <Button size="sm" onClick={() => navigate('/list-business')} className="gap-1">
                <PlusCircle className="h-4 w-4" />
                Add New
              </Button>
            </div>

            {loading ? (
              <div className="flex justify-center py-8">
                <div className="w-8 h-8 border-4 border-teal-700 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : businesses.length > 0 ? (
              <div className="space-y-3">
                {businesses.map(business => {
                  const category = CATEGORIES.find(c => c.id === business.category)
                  return (
                    <div key={business.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                      <div className="flex">
                        {/* Thumbnail */}
                        <div className="w-20 flex-shrink-0">
                          {business.cover_image ? (
                            <img src={business.cover_image} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-teal-50 flex items-center justify-center min-h-[80px]">
                              <span className="text-2xl">{category?.icon}</span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 p-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-semibold text-gray-900 text-sm">{business.name}</h3>
                              <div className="flex items-center gap-1 mt-0.5">
                                <span className="text-xs text-gray-500">{category?.label}</span>
                                {business.is_verified && (
                                  <BadgeCheck className="h-3.5 w-3.5 text-teal-600" />
                                )}
                              </div>
                              <div className="flex items-center gap-1 mt-1 text-gray-400">
                                <MapPin className="h-3 w-3" />
                                <span className="text-xs">{business.city}</span>
                              </div>
                            </div>
                            {!business.is_verified && (
                              <Badge variant="outline" className="text-xs flex-shrink-0 bg-yellow-50 text-yellow-700 border-yellow-200">
                                Pending
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <Link to={`/business/${business.id}`}>
                              <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
                                <Eye className="h-3 w-3" /> View
                              </Button>
                            </Link>
                            {business.rating && (
                              <div className="flex items-center gap-1 text-xs text-gray-500">
                                <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                                {business.rating.toFixed(1)}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border-2 border-dashed border-teal-200 p-8 text-center">
                <Building2 className="h-10 w-10 text-teal-300 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-1">No businesses listed yet</h3>
                <p className="text-gray-500 text-sm mb-4">List your first business and start getting discovered</p>
                <Button onClick={() => navigate('/list-business')} className="gap-2">
                  <PlusCircle className="h-4 w-4" />
                  List Your Business Free
                </Button>
              </div>
            )}
          </div>
        )}

        {/* User Quick Links */}
        {!isOwner && (
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <h2 className="font-bold text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              <Link to="/search" className="flex flex-col items-center gap-2 p-4 bg-teal-50 rounded-xl hover:bg-teal-100 transition-colors">
                <MapPin className="h-6 w-6 text-teal-600" />
                <span className="text-sm font-medium text-teal-800">Browse Businesses</span>
              </Link>
              <Link to="/search?category=restaurant" className="flex flex-col items-center gap-2 p-4 bg-orange-50 rounded-xl hover:bg-orange-100 transition-colors">
                <span className="text-2xl">🍽️</span>
                <span className="text-sm font-medium text-orange-800">Find Restaurants</span>
              </Link>
              <Link to="/search?category=hospital" className="flex flex-col items-center gap-2 p-4 bg-red-50 rounded-xl hover:bg-red-100 transition-colors">
                <span className="text-2xl">🏥</span>
                <span className="text-sm font-medium text-red-800">Find Hospitals</span>
              </Link>
              <Link to="/search?category=salon" className="flex flex-col items-center gap-2 p-4 bg-purple-50 rounded-xl hover:bg-purple-100 transition-colors">
                <span className="text-2xl">💇</span>
                <span className="text-sm font-medium text-purple-800">Find Salons</span>
              </Link>
            </div>
          </div>
        )}

        {/* Account Info */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-4">Account</h2>
          <div className="space-y-1">
            <div className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-gray-50 transition-colors">
              <User className="h-5 w-5 text-gray-400" />
              <div>
                <div className="text-sm font-medium text-gray-800">{profile?.full_name}</div>
                <div className="text-xs text-gray-500">{user.email}</div>
              </div>
            </div>

            {!isOwner && (
              <button
                onClick={() => navigate('/auth?mode=signup')}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-amber-50 transition-colors text-left"
              >
                <Building2 className="h-5 w-5 text-amber-500" />
                <div>
                  <div className="text-sm font-medium text-amber-700">Become a Business Owner</div>
                  <div className="text-xs text-gray-500">List and manage your business</div>
                </div>
                <ArrowRight className="h-4 w-4 text-gray-400 ml-auto" />
              </button>
            )}

            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-red-50 transition-colors text-left"
            >
              <LogOut className="h-5 w-5 text-red-400" />
              <span className="text-sm font-medium text-red-600">Sign Out</span>
            </button>
          </div>
        </div>

        {/* App Info */}
        <div className="text-center text-xs text-gray-400 py-2">
          India Biz Directory · Free for businesses & users 🇮🇳
        </div>
      </div>
    </div>
  )
}
