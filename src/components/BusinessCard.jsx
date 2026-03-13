import { Link } from 'react-router-dom'
import { MapPin, Phone, Star, BadgeCheck, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { CATEGORIES } from '@/lib/constants'

function isOpen(business_hours) {
  if (!business_hours?.length) return null
  const now = new Date()
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const today = dayNames[now.getDay()]
  const todayHours = business_hours.find(h => h.day === today)
  if (!todayHours || todayHours.closed) return false
  const [oh, om] = todayHours.open.split(':').map(Number)
  const [ch, cm] = todayHours.close.split(':').map(Number)
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const openMinutes = oh * 60 + om
  const closeMinutes = ch * 60 + cm
  return currentMinutes >= openMinutes && currentMinutes < closeMinutes
}

export default function BusinessCard({ business, view = 'grid' }) {
  const category = CATEGORIES.find(c => c.id === business.category)
  const openStatus = isOpen(business.business_hours)

  if (view === 'list') {
    return (
      <Link to={`/business/${business.id}`} className="block group">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex">
          {/* Image */}
          <div className="relative w-28 sm:w-36 flex-shrink-0">
            {business.cover_image ? (
              <img
                src={business.cover_image}
                alt={business.name}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-teal-100 to-teal-200 flex items-center justify-center min-h-[100px]">
                <span className="text-3xl">{category?.icon || '🏪'}</span>
              </div>
            )}
            {business.is_verified && (
              <div className="absolute top-1.5 left-1.5 bg-teal-600 rounded-full p-0.5">
                <BadgeCheck className="h-3 w-3 text-white" />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 p-3 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-gray-900 text-sm leading-tight group-hover:text-teal-700 transition-colors line-clamp-1">
                {business.name}
              </h3>
              {openStatus !== null && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full flex-shrink-0 font-medium ${openStatus ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                  {openStatus ? 'Open' : 'Closed'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 mt-1">
              <span className="text-xs">{category?.icon}</span>
              <span className="text-xs text-teal-700 font-medium">{category?.label}</span>
            </div>

            <div className="flex items-center gap-1 mt-1 text-gray-500">
              <MapPin className="h-3 w-3 flex-shrink-0" />
              <span className="text-xs line-clamp-1">{business.area}, {business.city}</span>
            </div>

            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                <span className="text-xs font-semibold text-gray-700">{business.rating?.toFixed(1) || 'New'}</span>
                {business.reviews_count > 0 && (
                  <span className="text-xs text-gray-400">({business.reviews_count})</span>
                )}
              </div>
              <span className="text-xs text-teal-600 font-medium group-hover:underline">View →</span>
            </div>
          </div>
        </div>
      </Link>
    )
  }

  // Grid view
  return (
    <Link to={`/business/${business.id}`} className="block group">
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden h-full flex flex-col">
        {/* Cover Image */}
        <div className="relative h-36 flex-shrink-0">
          {business.cover_image ? (
            <img
              src={business.cover_image}
              alt={business.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-teal-50 to-teal-100 flex items-center justify-center">
              <span className="text-5xl">{category?.icon || '🏪'}</span>
            </div>
          )}
          {/* Badges */}
          <div className="absolute top-2 left-2 flex gap-1">
            {business.is_verified && (
              <div className="bg-teal-600 text-white text-xs px-1.5 py-0.5 rounded-full flex items-center gap-0.5 font-medium">
                <BadgeCheck className="h-3 w-3" />
                <span>Verified</span>
              </div>
            )}
          </div>
          {openStatus !== null && (
            <div className="absolute top-2 right-2">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${openStatus ? 'bg-green-500 text-white' : 'bg-gray-800/70 text-white'}`}>
                {openStatus ? 'Open' : 'Closed'}
              </span>
            </div>
          )}
          {/* Category icon overlay */}
          {business.logo ? (
            <div className="absolute -bottom-4 left-3">
              <img
                src={business.logo}
                alt="logo"
                className="w-10 h-10 rounded-lg border-2 border-white shadow object-cover bg-white"
              />
            </div>
          ) : null}
        </div>

        {/* Content */}
        <div className={`p-3 flex-1 flex flex-col ${business.logo ? 'pt-6' : ''}`}>
          <div className="flex items-start justify-between gap-1">
            <h3 className="font-semibold text-gray-900 text-sm leading-tight group-hover:text-teal-700 transition-colors line-clamp-2 flex-1">
              {business.name}
            </h3>
          </div>

          <div className="flex items-center gap-1 mt-1">
            <span className="text-xs">{category?.icon}</span>
            <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${category?.color || 'bg-gray-100 text-gray-600'}`}>
              {category?.label}
            </span>
          </div>

          <div className="flex items-center gap-1 mt-2 text-gray-500">
            <MapPin className="h-3 w-3 flex-shrink-0" />
            <span className="text-xs line-clamp-1">{business.area}, {business.city}</span>
          </div>

          <div className="flex items-center justify-between mt-auto pt-2">
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
              <span className="text-xs font-semibold text-gray-800">{business.rating?.toFixed(1) || 'New'}</span>
              {business.reviews_count > 0 && (
                <span className="text-xs text-gray-400">({business.reviews_count})</span>
              )}
            </div>
            {business.tags?.length > 0 && (
              <span className="text-xs bg-gray-50 text-gray-500 px-1.5 py-0.5 rounded-full border">
                {business.tags[0]}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
