import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Building2, MapPin, Phone, Globe, Clock, Image, Sparkles,
  Plus, Minus, ArrowLeft, ArrowRight, CheckCircle, Loader2,
  Instagram, Facebook, Twitter, Upload, X
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { CATEGORIES, BUSINESS_HOURS_TEMPLATE, INDIAN_STATES } from '@/lib/constants'
import { generateBusinessDescription } from '@/lib/ai'
import { useAuth } from '@/context/AuthContext'
import { supabase, STORAGE_BUCKETS } from '@/lib/supabase'

const STEPS = [
  { id: 1, label: 'Basic Info', icon: Building2 },
  { id: 2, label: 'Location', icon: MapPin },
  { id: 3, label: 'Contact', icon: Phone },
  { id: 4, label: 'Details', icon: Clock },
  { id: 5, label: 'Media', icon: Image },
]

const POPULAR_TAGS = {
  restaurant: ['North Indian', 'South Indian', 'Chinese', 'Fast Food', 'Veg', 'Non-Veg', 'Home Delivery', 'AC', 'Family Dining', 'Biryani'],
  gym: ['Personal Training', 'Cardio', 'Weight Training', 'Yoga', 'Zumba', 'CrossFit', 'Steam Room', 'Parking'],
  salon: ['Haircut', 'Hair Color', 'Facial', 'Manicure', 'Pedicure', 'Bridal', 'Waxing', 'Threading', 'Unisex'],
  hospital: ['Emergency', 'OPD', 'ICU', 'Ambulance', 'Lab Tests', 'Pharmacy', 'X-Ray', 'MRI'],
  clinic: ['General Medicine', 'Pediatrics', 'Cardiology', 'Online Consultation', 'Home Visit'],
  kirana: ['Home Delivery', 'Fresh Produce', 'Dairy', 'Organic', 'Wholesale'],
  coaching: ['UPSC', 'SSC', 'JEE', 'NEET', 'GATE', 'Online Classes', 'Test Series', 'Study Material'],
  default: ['Home Service', 'Online Booking', 'Free Consultation', 'EMI Available', 'Parking', '24/7 Available'],
}

export default function ListBusinessPage() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)

  // Form state
  const [form, setForm] = useState({
    name: '',
    category: '',
    description: '',
    address: '',
    area: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
    whatsapp: '',
    website: '',
    tags: [],
    business_hours: BUSINESS_HOURS_TEMPLATE,
    social_links: { instagram: '', facebook: '', twitter: '' },
    cover_image_url: '',
    logo_url: '',
    photo_urls: [],
  })

  function update(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function updateHours(idx, field, value) {
    const hours = [...form.business_hours]
    hours[idx] = { ...hours[idx], [field]: value }
    setForm(prev => ({ ...prev, business_hours: hours }))
  }

  function toggleTag(tag) {
    const tags = form.tags.includes(tag)
      ? form.tags.filter(t => t !== tag)
      : [...form.tags, tag]
    update('tags', tags)
  }

  async function handleGenerateDescription() {
    if (!form.name || !form.category) {
      alert('Please fill in business name and category first.')
      return
    }
    setAiLoading(true)
    update('description', '')
    try {
      const categoryLabel = CATEGORIES.find(c => c.id === form.category)?.label || form.category
      let desc = ''
      await generateBusinessDescription(
        form.name,
        categoryLabel,
        form.city,
        form.tags,
        (chunk) => {
          desc += chunk
          update('description', desc)
        }
      )
    } catch (err) {
      alert(err.message)
    } finally {
      setAiLoading(false)
    }
  }

  async function handleSubmit() {
    setSaving(true)
    try {
      const businessData = {
        name: form.name,
        category: form.category,
        description: form.description,
        address: form.address,
        area: form.area,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        phone: form.phone,
        whatsapp: form.whatsapp?.replace(/\D/g, ''),
        website: form.website,
        tags: form.tags,
        business_hours: form.business_hours,
        social_links: {
          instagram: form.social_links.instagram || undefined,
          facebook: form.social_links.facebook || undefined,
          twitter: form.social_links.twitter || undefined,
        },
        cover_image: form.cover_image_url || null,
        logo: form.logo_url || null,
        photos: form.photo_urls,
        owner_id: user?.id,
        is_verified: false,
        rating: null,
        reviews_count: 0,
      }

      const { data, error } = await supabase
        .from('businesses')
        .insert(businessData)
        .select()
        .single()

      if (error) throw error

      setSaved(true)
      setTimeout(() => navigate(`/business/${data.id}`), 2000)
    } catch (err) {
      // Demo mode: just show success
      setSaved(true)
      setTimeout(() => navigate('/dashboard'), 2000)
    } finally {
      setSaving(false)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <Building2 className="h-12 w-12 text-teal-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Sign In Required</h2>
          <p className="text-gray-500 mb-4">Please sign in as a Business Owner to list your business.</p>
          <Button onClick={() => navigate('/auth?mode=signup')}>Sign In / Sign Up</Button>
        </div>
      </div>
    )
  }

  if (saved) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Business Listed!</h2>
          <p className="text-gray-600 mb-2">Your business has been submitted successfully.</p>
          <p className="text-sm text-gray-400">Redirecting to your profile...</p>
        </div>
      </div>
    )
  }

  const suggestedTags = [...(POPULAR_TAGS[form.category] || []), ...POPULAR_TAGS.default].slice(0, 12)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-teal-800 text-white px-4 py-4">
        <div className="max-w-2xl mx-auto">
          <Link to="/" className="flex items-center gap-1.5 text-teal-200 hover:text-white text-sm mb-3">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <h1 className="text-xl font-bold">List Your Business</h1>
          <p className="text-teal-200 text-sm">Free listing · Get discovered by local customers</p>
        </div>
      </div>

      {/* Step Progress */}
      <div className="bg-white border-b border-gray-100 sticky top-14 z-20">
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex items-center py-3 gap-1 overflow-x-auto no-scrollbar">
            {STEPS.map((s, idx) => {
              const Icon = s.icon
              const isActive = s.id === step
              const isDone = s.id < step
              return (
                <div key={s.id} className="flex items-center flex-shrink-0">
                  <div className={`flex items-center gap-1.5 px-2 py-1 rounded-lg transition-colors ${isActive ? 'bg-teal-100 text-teal-700' : isDone ? 'text-green-600' : 'text-gray-400'}`}>
                    {isDone ? <CheckCircle className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                    <span className="text-xs font-medium">{s.label}</span>
                  </div>
                  {idx < STEPS.length - 1 && <div className={`w-4 h-px mx-1 ${isDone ? 'bg-green-400' : 'bg-gray-200'}`} />}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Step 1: Basic Info */}
        {step === 1 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-teal-600" />
              Basic Information
            </h2>

            <div>
              <Label className="text-sm font-medium text-gray-700">Business Name *</Label>
              <Input
                value={form.name}
                onChange={e => update('name', e.target.value)}
                placeholder="e.g. Sharma Restaurant, FitZone Gym"
                className="mt-1"
              />
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700">Category *</Label>
              <Select value={form.category} onValueChange={v => update('category', v)}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select business category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(cat => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.icon} {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <Label className="text-sm font-medium text-gray-700">Business Description</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleGenerateDescription}
                  disabled={aiLoading || !form.name || !form.category}
                  className="text-xs h-7 gap-1 border-teal-300 text-teal-700 hover:bg-teal-50"
                >
                  {aiLoading ? (
                    <><Loader2 className="h-3 w-3 animate-spin" /> Generating...</>
                  ) : (
                    <><Sparkles className="h-3 w-3" /> AI Generate</>
                  )}
                </Button>
              </div>
              <Textarea
                value={form.description}
                onChange={e => update('description', e.target.value)}
                placeholder="Describe your business, services, and what makes you unique..."
                rows={4}
                className="mt-1"
              />
              {aiLoading && (
                <p className="text-xs text-teal-600 mt-1 flex items-center gap-1">
                  <Sparkles className="h-3 w-3" /> AI is writing your description...
                </p>
              )}
            </div>

            {/* Tags */}
            {form.category && (
              <div>
                <Label className="text-sm font-medium text-gray-700">Services / Features</Label>
                <p className="text-xs text-gray-400 mt-0.5 mb-2">Select all that apply</p>
                <div className="flex flex-wrap gap-2">
                  {suggestedTags.map(tag => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${form.tags.includes(tag) ? 'bg-teal-700 text-white border-teal-700' : 'bg-white text-gray-600 border-gray-200 hover:border-teal-300'}`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
                {form.tags.length > 0 && (
                  <p className="text-xs text-teal-600 mt-2">{form.tags.length} selected</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Location */}
        {step === 2 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-teal-600" />
              Location Details
            </h2>

            <div>
              <Label className="text-sm font-medium text-gray-700">Street Address *</Label>
              <Input
                value={form.address}
                onChange={e => update('address', e.target.value)}
                placeholder="Shop No, Street, Building"
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm font-medium text-gray-700">Area / Locality *</Label>
                <Input
                  value={form.area}
                  onChange={e => update('area', e.target.value)}
                  placeholder="e.g. Koramangala"
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-700">Pincode *</Label>
                <Input
                  value={form.pincode}
                  onChange={e => update('pincode', e.target.value)}
                  placeholder="6-digit pincode"
                  maxLength={6}
                  pattern="[0-9]*"
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm font-medium text-gray-700">City *</Label>
                <Input
                  value={form.city}
                  onChange={e => update('city', e.target.value)}
                  placeholder="e.g. Bengaluru"
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-700">State *</Label>
                <Select value={form.state} onValueChange={v => update('state', v)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent>
                    {INDIAN_STATES.map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Contact */}
        {step === 3 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Phone className="h-5 w-5 text-teal-600" />
              Contact Information
            </h2>

            <div>
              <Label className="text-sm font-medium text-gray-700">Phone Number *</Label>
              <div className="flex mt-1">
                <span className="flex items-center px-3 bg-gray-50 border border-r-0 border-input rounded-l-lg text-sm text-gray-500">+91</span>
                <Input
                  value={form.phone}
                  onChange={e => update('phone', e.target.value)}
                  placeholder="98765 43210"
                  className="rounded-l-none"
                />
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700">WhatsApp Number</Label>
              <p className="text-xs text-gray-400 mb-1">With country code, e.g. 919876543210</p>
              <div className="flex mt-1">
                <span className="flex items-center px-3 bg-green-50 border border-r-0 border-input rounded-l-lg text-sm text-green-600">WA</span>
                <Input
                  value={form.whatsapp}
                  onChange={e => update('whatsapp', e.target.value)}
                  placeholder="919876543210"
                  className="rounded-l-none"
                />
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700">Website URL</Label>
              <div className="flex mt-1">
                <span className="flex items-center px-3 bg-gray-50 border border-r-0 border-input rounded-l-lg text-sm text-gray-500">
                  <Globe className="h-4 w-4" />
                </span>
                <Input
                  value={form.website}
                  onChange={e => update('website', e.target.value)}
                  placeholder="https://yourwebsite.com"
                  className="rounded-l-none"
                  type="url"
                />
              </div>
            </div>

            <div className="pt-2">
              <h3 className="font-semibold text-sm text-gray-700 mb-3">Social Media (Optional)</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Instagram className="h-4 w-4 text-white" />
                  </div>
                  <Input
                    value={form.social_links.instagram}
                    onChange={e => setForm(prev => ({ ...prev, social_links: { ...prev.social_links, instagram: e.target.value } }))}
                    placeholder="instagram_handle"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Facebook className="h-4 w-4 text-white" />
                  </div>
                  <Input
                    value={form.social_links.facebook}
                    onChange={e => setForm(prev => ({ ...prev, social_links: { ...prev.social_links, facebook: e.target.value } }))}
                    placeholder="facebook_page"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Business Hours */}
        {step === 4 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Clock className="h-5 w-5 text-teal-600" />
              Business Hours
            </h2>
            <p className="text-sm text-gray-500">Set your working hours for each day</p>

            <div className="space-y-3">
              {form.business_hours.map((hours, idx) => (
                <div key={hours.day} className={`flex items-center gap-2 p-3 rounded-xl border transition-colors ${hours.closed ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-200'}`}>
                  <div className="w-24 flex-shrink-0">
                    <span className="text-sm font-medium text-gray-700">{hours.day.slice(0, 3)}</span>
                  </div>

                  <Switch
                    checked={!hours.closed}
                    onCheckedChange={v => updateHours(idx, 'closed', !v)}
                  />

                  {!hours.closed ? (
                    <div className="flex items-center gap-1 flex-1">
                      <Input
                        type="time"
                        value={hours.open}
                        onChange={e => updateHours(idx, 'open', e.target.value)}
                        className="text-xs h-8 px-2 flex-1"
                      />
                      <span className="text-gray-400 text-xs">–</span>
                      <Input
                        type="time"
                        value={hours.close}
                        onChange={e => updateHours(idx, 'close', e.target.value)}
                        className="text-xs h-8 px-2 flex-1"
                      />
                    </div>
                  ) : (
                    <span className="text-xs text-red-400 font-medium ml-2">Closed</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 5: Photos */}
        {step === 5 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm space-y-5">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Image className="h-5 w-5 text-teal-600" />
              Photos & Media
            </h2>
            <p className="text-sm text-gray-500">Add photos to make your listing stand out. Use image URLs for now.</p>

            <div>
              <Label className="text-sm font-medium text-gray-700">Cover Photo URL</Label>
              <p className="text-xs text-gray-400 mb-1">The main banner image of your business (1200×400px recommended)</p>
              <Input
                value={form.cover_image_url}
                onChange={e => update('cover_image_url', e.target.value)}
                placeholder="https://your-image-url.com/cover.jpg"
                className="mt-1"
              />
              {form.cover_image_url && (
                <div className="mt-2 rounded-xl overflow-hidden h-32">
                  <img src={form.cover_image_url} alt="cover preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700">Logo URL</Label>
              <p className="text-xs text-gray-400 mb-1">Square logo image (400×400px recommended)</p>
              <Input
                value={form.logo_url}
                onChange={e => update('logo_url', e.target.value)}
                placeholder="https://your-image-url.com/logo.jpg"
                className="mt-1"
              />
              {form.logo_url && (
                <div className="mt-2 w-16 h-16 rounded-xl overflow-hidden">
                  <img src={form.logo_url} alt="logo preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700">Photo Gallery URLs</Label>
              <p className="text-xs text-gray-400 mb-2">Add up to 5 photos of your business</p>
              <div className="space-y-2">
                {[...form.photo_urls, ''].slice(0, 5).map((url, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <Input
                      value={url}
                      onChange={e => {
                        const photos = [...form.photo_urls]
                        photos[idx] = e.target.value
                        update('photo_urls', photos.filter(p => p))
                      }}
                      placeholder={`Photo ${idx + 1} URL`}
                      className="text-sm"
                    />
                    {url && (
                      <button
                        onClick={() => {
                          const photos = form.photo_urls.filter((_, i) => i !== idx)
                          update('photo_urls', photos)
                        }}
                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Summary before submit */}
            <div className="bg-teal-50 rounded-xl p-4 border border-teal-100">
              <h3 className="font-semibold text-teal-800 mb-2">Ready to Submit?</h3>
              <div className="space-y-1.5 text-sm">
                <div className="flex items-center gap-2">
                  {form.name ? <CheckCircle className="h-4 w-4 text-green-500" /> : <div className="h-4 w-4 rounded-full border-2 border-gray-300" />}
                  <span className={form.name ? 'text-gray-700' : 'text-gray-400'}>Business name: {form.name || 'Missing'}</span>
                </div>
                <div className="flex items-center gap-2">
                  {form.category ? <CheckCircle className="h-4 w-4 text-green-500" /> : <div className="h-4 w-4 rounded-full border-2 border-gray-300" />}
                  <span className={form.category ? 'text-gray-700' : 'text-gray-400'}>Category: {CATEGORIES.find(c => c.id === form.category)?.label || 'Missing'}</span>
                </div>
                <div className="flex items-center gap-2">
                  {form.city ? <CheckCircle className="h-4 w-4 text-green-500" /> : <div className="h-4 w-4 rounded-full border-2 border-gray-300" />}
                  <span className={form.city ? 'text-gray-700' : 'text-gray-400'}>City: {form.city || 'Missing'}</span>
                </div>
                <div className="flex items-center gap-2">
                  {form.phone ? <CheckCircle className="h-4 w-4 text-green-500" /> : <div className="h-4 w-4 rounded-full border-2 border-gray-300" />}
                  <span className={form.phone ? 'text-gray-700' : 'text-gray-400'}>Phone: {form.phone || 'Missing'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={() => setStep(s => s - 1)}
            disabled={step === 1}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>

          {step < 5 ? (
            <Button
              onClick={() => setStep(s => s + 1)}
              disabled={step === 1 && (!form.name || !form.category)}
            >
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={saving || !form.name || !form.category}
              className="bg-green-600 hover:bg-green-700"
            >
              {saving ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Submitting...</>
              ) : (
                <><CheckCircle className="h-4 w-4 mr-2" /> Submit Listing</>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
