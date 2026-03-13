import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, MapPin, ArrowRight, Star, BadgeCheck, Building2, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CATEGORIES, POPULAR_CATEGORIES, DEMO_BUSINESSES } from '@/lib/constants'
import BusinessCard from '@/components/BusinessCard'
import { useAuth } from '@/context/AuthContext'

const HERO_STATS = [
  { value: '10,000+', label: 'Businesses' },
  { value: '500+', label: 'Cities' },
  { value: '36', label: 'Categories' },
]

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()
  const { user } = useAuth()

  function handleSearch(e) {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    } else {
      navigate('/search')
    }
  }

  function handleCategoryClick(categoryId) {
    navigate(`/search?category=${categoryId}`)
  }

  const popularCategories = CATEGORIES.filter(c => POPULAR_CATEGORIES.includes(c.id))
  const featuredBusinesses = DEMO_BUSINESSES.filter(b => b.is_verified).slice(0, 3)

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-teal-900 via-teal-800 to-teal-700 text-white overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-amber-400 rounded-full -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-teal-300 rounded-full translate-x-1/3 translate-y-1/3" />
        </div>

        <div className="relative max-w-4xl mx-auto px-4 py-12 md:py-20 text-center">
          {/* Tagline */}
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm mb-4 border border-white/20">
            <span className="text-amber-300 text-xs">🇮🇳</span>
            <span className="text-teal-100 text-xs font-medium">India's Local Business Discovery Platform</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-bold mb-3 leading-tight">
            Find Local Businesses
            <span className="block text-amber-400 mt-1">Across India</span>
          </h1>
          <p className="text-teal-100 text-base md:text-lg mb-8 max-w-lg mx-auto">
            Discover restaurants, gyms, salons, clinics, and thousands of local businesses near you.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex gap-2 max-w-xl mx-auto">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search restaurants, gyms, salons..."
                className="pl-9 h-12 bg-white text-gray-900 border-0 text-base rounded-xl shadow-lg"
              />
            </div>
            <Button type="submit" size="lg" className="h-12 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-5 rounded-xl shadow-lg">
              <Search className="h-5 w-5 sm:mr-2" />
              <span className="hidden sm:inline">Search</span>
            </Button>
          </form>

          {/* Quick Stats */}
          <div className="flex items-center justify-center gap-6 mt-8">
            {HERO_STATS.map(stat => (
              <div key={stat.label} className="text-center">
                <div className="text-xl font-bold text-amber-300">{stat.value}</div>
                <div className="text-teal-200 text-xs">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Popular Categories</h2>
          <button onClick={() => navigate('/search')} className="text-teal-600 text-sm flex items-center gap-1 hover:underline">
            All <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-8 gap-3">
          {popularCategories.map(cat => (
            <button
              key={cat.id}
              onClick={() => handleCategoryClick(cat.id)}
              className="flex flex-col items-center gap-1.5 p-3 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-teal-200 transition-all group"
            >
              <span className="text-2xl group-hover:scale-110 transition-transform">{cat.icon}</span>
              <span className="text-xs text-gray-700 font-medium text-center leading-tight">{cat.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* All Categories */}
      <section className="max-w-6xl mx-auto px-4 py-4 pb-8">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Browse All Categories</h2>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => handleCategoryClick(cat.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all hover:shadow-sm hover:scale-105 border border-transparent hover:border-current ${cat.color}`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Businesses */}
      <section className="bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Featured Businesses</h2>
              <p className="text-gray-500 text-sm">Verified & trusted local businesses</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate('/search')} className="hidden sm:flex items-center gap-1">
              View All <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {featuredBusinesses.map(business => (
              <BusinessCard key={business.id} business={business} />
            ))}
          </div>
          <div className="text-center mt-6">
            <Button onClick={() => navigate('/search')} className="sm:hidden">
              View All Businesses <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* CTA for Business Owners */}
      <section className="max-w-6xl mx-auto px-4 py-10">
        <div className="bg-gradient-to-r from-teal-800 to-teal-700 rounded-2xl p-6 md:p-10 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400/20 rounded-full translate-x-1/3 -translate-y-1/3" />
          <div className="relative">
            <div className="text-3xl mb-3">🏪</div>
            <h2 className="text-2xl md:text-3xl font-bold mb-2">List Your Business Free</h2>
            <p className="text-teal-100 mb-6 max-w-md text-sm md:text-base">
              Join thousands of local businesses on India's fastest-growing directory.
              Get found by customers searching for your services.
            </p>
            <div className="flex flex-wrap gap-3 mb-6">
              {['Free Listing', 'AI-Powered Description', 'Photo Gallery', 'WhatsApp Button', 'Google Maps'].map(feature => (
                <div key={feature} className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full text-sm">
                  <span className="text-amber-300">✓</span>
                  <span>{feature}</span>
                </div>
              ))}
            </div>
            <Button
              size="lg"
              className="bg-amber-400 text-teal-900 hover:bg-amber-300 font-bold"
              onClick={() => navigate(user ? '/list-business' : '/auth?mode=signup')}
            >
              <Building2 className="h-5 w-5 mr-2" />
              List Your Business Now
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-teal-900 text-teal-200 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-amber-400" />
              <span className="font-bold text-white">India Biz Directory</span>
            </div>
            <p className="text-sm text-center">
              Connecting customers with local businesses across India 🇮🇳
            </p>
            <div className="flex gap-4 text-sm">
              <a href="#" className="hover:text-white transition-colors">About</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
