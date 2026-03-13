import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  Phone, MessageCircle, MapPin, Globe, Clock, Star, BadgeCheck,
  Share2, Heart, ChevronLeft, Camera, Instagram, Facebook,
  Twitter, ExternalLink, ArrowRight, Copy, CheckCheck, ChevronRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { CATEGORIES, DEMO_BUSINESSES } from '@/lib/constants'

function isOpenNow(business_hours) {
  if (!business_hours?.length) return null
  const now = new Date()
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const today = dayNames[now.getDay()]
  const todayHours = business_hours.find(h => h.day === today)
  if (!todayHours || todayHours.closed) return { open: false, todayHours }
  const [oh, om] = todayHours.open.split(':').map(Number)
  const [ch, cm] = todayHours.close.split(':').map(Number)
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const openMinutes = oh * 60 + om
  const closeMinutes = ch * 60 + cm
  return { open: currentMinutes >= openMinutes && currentMinutes < closeMinutes, todayHours }
}

function formatTime(time) {
  if (!time) return ''
  const [h, m] = time.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${m.toString().padStart(2, '0')} ${suffix}`
}

export default function BusinessProfilePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [business, setBusiness] = useState(null)
  const [loading, setLoading] = useState(true)
  const [liked, setLiked] = useState(false)
  const [copied, setCopied] = useState(false)
  const [activePhoto, setActivePhoto] = useState(null)
  const [showAllHours, setShowAllHours] = useState(false)

  useEffect(() => {
    // In production, fetch from Supabase
    const found = DEMO_BUSINESSES.find(b => b.id === id)
    setBusiness(found || null)
    setLoading(false)
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-teal-700 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 text-sm">Loading business...</p>
        </div>
      </div>
    )
  }

  if (!business) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-5xl mb-4">🏪</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Business Not Found</h2>
          <p className="text-gray-500 mb-4">This business listing may have been removed.</p>
          <Button onClick={() => navigate('/search')}>Browse Businesses</Button>
        </div>
      </div>
    )
  }

  const category = CATEGORIES.find(c => c.id === business.category)
  const openStatus = isOpenNow(business.business_hours)
  const allPhotos = [business.cover_image, ...(business.photos || [])].filter(Boolean)
  const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(`${business.name} ${business.address} ${business.city}`)}`

  function handleShare() {
    if (navigator.share) {
      navigator.share({ title: business.name, text: business.description, url: window.location.href })
    } else {
      navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  function handleCall() {
    window.location.href = `tel:${business.phone?.replace(/\s/g, '')}`
  }

  function handleWhatsApp() {
    const message = encodeURIComponent(`Hi! I found your business on India Biz Directory. I'd like to know more about ${business.name}.`)
    window.open(`https://wa.me/${business.whatsapp}?text=${message}`, '_blank')
  }

  function handleMaps() {
    window.open(mapsUrl, '_blank')
  }

  const todayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Back Button */}
      <div className="sticky top-14 z-30 bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 py-2.5 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-gray-600 hover:text-gray-900 transition-colors text-sm font-medium"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLiked(!liked)}
              className={`p-2 rounded-full transition-colors ${liked ? 'text-red-500 bg-red-50' : 'text-gray-400 hover:bg-gray-100'}`}
            >
              <Heart className={`h-5 w-5 ${liked ? 'fill-red-500' : ''}`} />
            </button>
            <button
              onClick={handleShare}
              className="p-2 rounded-full text-gray-400 hover:bg-gray-100 transition-colors"
            >
              {copied ? <CheckCheck className="h-5 w-5 text-teal-600" /> : <Share2 className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto">
        {/* Cover Photo */}
        <div className="relative h-48 sm:h-64 bg-gradient-to-br from-teal-700 to-teal-900">
          {business.cover_image ? (
            <img
              src={business.cover_image}
              alt={`${business.name} cover`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-8xl opacity-40">{category?.icon}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        </div>

        {/* Profile Header */}
        <div className="bg-white px-4 pb-4 relative">
          {/* Logo */}
          <div className="flex items-end justify-between -mt-6 mb-3 relative z-10">
            <div className="flex items-end gap-3">
              {business.logo ? (
                <img
                  src={business.logo}
                  alt="logo"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-4 border-white shadow-lg object-cover bg-white"
                />
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-4 border-white shadow-lg bg-gradient-to-br from-teal-100 to-teal-200 flex items-center justify-center">
                  <span className="text-3xl sm:text-4xl">{category?.icon}</span>
                </div>
              )}
            </div>

            {/* Open/Closed Status */}
            {openStatus && (
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold ${openStatus.open ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                <span className={`w-2 h-2 rounded-full ${openStatus.open ? 'bg-green-500 animate-pulse' : 'bg-red-400'}`} />
                {openStatus.open ? 'Open Now' : 'Closed'}
              </div>
            )}
          </div>

          {/* Business Name & Info */}
          <div>
            <div className="flex items-start gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 leading-tight">{business.name}</h1>
              {business.is_verified && (
                <Badge variant="verified" className="flex items-center gap-1 mt-1">
                  <BadgeCheck className="h-3 w-3" />
                  Verified
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${category?.color}`}>
                {category?.icon} {category?.label}
              </span>
              {business.rating && (
                <div className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                  <span className="text-sm font-semibold text-gray-800">{business.rating.toFixed(1)}</span>
                  {business.reviews_count > 0 && (
                    <span className="text-xs text-gray-500">({business.reviews_count} reviews)</span>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-start gap-1.5 mt-2 text-gray-600">
              <MapPin className="h-4 w-4 flex-shrink-0 text-teal-600 mt-0.5" />
              <span className="text-sm">{business.address}, {business.city}, {business.state} - {business.pincode}</span>
            </div>

            {openStatus?.todayHours && !openStatus.todayHours.closed && (
              <div className="flex items-center gap-1.5 mt-1 text-gray-500">
                <Clock className="h-4 w-4 flex-shrink-0 text-teal-600" />
                <span className="text-sm">
                  Today: {formatTime(openStatus.todayHours.open)} – {formatTime(openStatus.todayHours.close)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white mt-2 px-4 py-4">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-3">
            {business.phone && (
              <button
                onClick={handleCall}
                className="flex flex-col items-center gap-1.5 p-3 bg-teal-600 text-white rounded-2xl hover:bg-teal-700 active:scale-95 transition-all shadow-sm"
              >
                <Phone className="h-5 w-5" />
                <span className="text-xs font-semibold">Call Now</span>
              </button>
            )}
            {business.whatsapp && (
              <button
                onClick={handleWhatsApp}
                className="flex flex-col items-center gap-1.5 p-3 bg-green-500 text-white rounded-2xl hover:bg-green-600 active:scale-95 transition-all shadow-sm"
              >
                <MessageCircle className="h-5 w-5" />
                <span className="text-xs font-semibold">WhatsApp</span>
              </button>
            )}
            <button
              onClick={handleMaps}
              className="flex flex-col items-center gap-1.5 p-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 active:scale-95 transition-all shadow-sm"
            >
              <MapPin className="h-5 w-5" />
              <span className="text-xs font-semibold">Get Directions</span>
            </button>
          </div>
        </div>

        {/* Content Tabs */}
        <div className="bg-white mt-2">
          <Tabs defaultValue="about" className="w-full">
            <TabsList className="w-full bg-gray-50 rounded-none border-b border-gray-100 h-auto p-0 justify-start">
              {['about', 'photos', 'hours'].map(tab => (
                <TabsTrigger
                  key={tab}
                  value={tab}
                  className="flex-1 py-3 text-sm capitalize rounded-none border-b-2 border-transparent data-[state=active]:border-teal-600 data-[state=active]:text-teal-700 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:font-semibold"
                >
                  {tab === 'about' ? 'About' : tab === 'photos' ? `Photos${allPhotos.length > 0 ? ` (${allPhotos.length})` : ''}` : 'Hours'}
                </TabsTrigger>
              ))}
            </TabsList>

            {/* About Tab */}
            <TabsContent value="about" className="p-4 space-y-5">
              {/* Description */}
              {business.description && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">About</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{business.description}</p>
                </div>
              )}

              <Separator />

              {/* Contact Info */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Contact Information</h3>
                <div className="space-y-3">
                  {business.phone && (
                    <a href={`tel:${business.phone}`} className="flex items-center gap-3 group">
                      <div className="w-9 h-9 bg-teal-50 rounded-full flex items-center justify-center flex-shrink-0">
                        <Phone className="h-4 w-4 text-teal-600" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Phone</div>
                        <div className="text-sm font-medium text-teal-700 group-hover:underline">{business.phone}</div>
                      </div>
                    </a>
                  )}
                  {business.whatsapp && (
                    <button onClick={handleWhatsApp} className="flex items-center gap-3 w-full text-left group">
                      <div className="w-9 h-9 bg-green-50 rounded-full flex items-center justify-center flex-shrink-0">
                        <MessageCircle className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">WhatsApp</div>
                        <div className="text-sm font-medium text-green-700 group-hover:underline">Chat on WhatsApp</div>
                      </div>
                    </button>
                  )}
                  {business.website && (
                    <a href={business.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 group">
                      <div className="w-9 h-9 bg-blue-50 rounded-full flex items-center justify-center flex-shrink-0">
                        <Globe className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs text-gray-500">Website</div>
                        <div className="text-sm font-medium text-blue-700 group-hover:underline truncate flex items-center gap-1">
                          {business.website.replace(/^https?:\/\//, '')}
                          <ExternalLink className="h-3 w-3 flex-shrink-0" />
                        </div>
                      </div>
                    </a>
                  )}
                  <button onClick={handleMaps} className="flex items-center gap-3 w-full text-left group">
                    <div className="w-9 h-9 bg-orange-50 rounded-full flex items-center justify-center flex-shrink-0">
                      <MapPin className="h-4 w-4 text-orange-600" />
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Address</div>
                      <div className="text-sm font-medium text-orange-700 group-hover:underline flex items-center gap-1">
                        View on Google Maps
                        <ExternalLink className="h-3 w-3" />
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Tags */}
              {business.tags?.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Services & Features</h3>
                    <div className="flex flex-wrap gap-2">
                      {business.tags.map(tag => (
                        <span key={tag} className="px-3 py-1 bg-teal-50 text-teal-700 text-xs font-medium rounded-full border border-teal-100">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Social Links */}
              {business.social_links && Object.keys(business.social_links).length > 0 && (
                <>
                  <Separator />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Social Media</h3>
                    <div className="flex gap-3">
                      {business.social_links.instagram && (
                        <a
                          href={`https://instagram.com/${business.social_links.instagram}`}
                          target="_blank" rel="noopener noreferrer"
                          className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl text-sm font-medium hover:opacity-90 transition-opacity"
                        >
                          <Instagram className="h-4 w-4" />
                          Instagram
                        </a>
                      )}
                      {business.social_links.facebook && (
                        <a
                          href={`https://facebook.com/${business.social_links.facebook}`}
                          target="_blank" rel="noopener noreferrer"
                          className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:opacity-90 transition-opacity"
                        >
                          <Facebook className="h-4 w-4" />
                          Facebook
                        </a>
                      )}
                    </div>
                  </div>
                </>
              )}
            </TabsContent>

            {/* Photos Tab */}
            <TabsContent value="photos" className="p-4">
              {allPhotos.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {allPhotos.map((photo, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActivePhoto(photo)}
                        className="relative aspect-square overflow-hidden rounded-xl hover:opacity-90 transition-opacity"
                      >
                        <img
                          src={photo}
                          alt={`${business.name} photo ${idx + 1}`}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </button>
                    ))}
                  </div>
                  <p className="text-center text-xs text-gray-400 mt-3">{allPhotos.length} photos</p>
                </>
              ) : (
                <div className="text-center py-10">
                  <Camera className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">No photos available yet</p>
                </div>
              )}
            </TabsContent>

            {/* Hours Tab */}
            <TabsContent value="hours" className="p-4">
              <h3 className="font-semibold text-gray-900 mb-4">Business Hours</h3>
              {business.business_hours?.length > 0 ? (
                <div className="space-y-2">
                  {business.business_hours.map(({ day, open, close, closed }) => {
                    const isToday = day === todayName
                    return (
                      <div
                        key={day}
                        className={`flex items-center justify-between py-2.5 px-3 rounded-xl ${isToday ? 'bg-teal-50 border border-teal-100' : 'bg-gray-50'}`}
                      >
                        <div className="flex items-center gap-2">
                          {isToday && <span className="w-2 h-2 bg-teal-500 rounded-full" />}
                          <span className={`text-sm font-medium ${isToday ? 'text-teal-800' : 'text-gray-700'}`}>
                            {day}
                            {isToday && <span className="ml-1 text-xs text-teal-600">(Today)</span>}
                          </span>
                        </div>
                        {closed ? (
                          <span className="text-xs text-red-500 font-medium bg-red-50 px-2 py-0.5 rounded-full">Closed</span>
                        ) : (
                          <span className={`text-sm ${isToday ? 'text-teal-700 font-semibold' : 'text-gray-600'}`}>
                            {formatTime(open)} – {formatTime(close)}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">Business hours not specified</p>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Photo Lightbox */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setActivePhoto(null)}
        >
          <button className="absolute top-4 right-4 text-white p-2 hover:bg-white/20 rounded-full transition-colors">
            <ChevronLeft className="h-6 w-6 rotate-180" />
          </button>
          <img
            src={activePhoto}
            alt="Full size"
            className="max-w-full max-h-full object-contain rounded-lg"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  )
}
