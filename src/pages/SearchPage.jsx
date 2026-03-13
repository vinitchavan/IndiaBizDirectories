import { useState, useEffect, useMemo } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Search, SlidersHorizontal, Grid3X3, List, X, MapPin, ChevronDown, ChevronUp } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CATEGORIES, SORT_OPTIONS, DEMO_BUSINESSES, INDIAN_STATES } from '@/lib/constants'
import BusinessCard from '@/components/BusinessCard'

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [category, setCategory] = useState(searchParams.get('category') || '')
  const [city, setCity] = useState(searchParams.get('city') || '')
  const [pincode, setPincode] = useState(searchParams.get('pincode') || '')
  const [state, setState] = useState(searchParams.get('state') || '')
  const [sort, setSort] = useState('newest')
  const [viewMode, setViewMode] = useState('grid')
  const [showFilters, setShowFilters] = useState(false)
  const [verifiedOnly, setVerifiedOnly] = useState(false)

  // Simulate searching from demo data
  const filteredBusinesses = useMemo(() => {
    let results = [...DEMO_BUSINESSES]

    if (query) {
      const q = query.toLowerCase()
      results = results.filter(b =>
        b.name.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.area.toLowerCase().includes(q) ||
        b.tags?.some(t => t.toLowerCase().includes(q))
      )
    }

    if (category) results = results.filter(b => b.category === category)
    if (city) results = results.filter(b => b.city.toLowerCase().includes(city.toLowerCase()))
    if (pincode) results = results.filter(b => b.pincode.includes(pincode))
    if (state) results = results.filter(b => b.state === state)
    if (verifiedOnly) results = results.filter(b => b.is_verified)

    // Sort
    if (sort === 'name_asc') results.sort((a, b) => a.name.localeCompare(b.name))
    else if (sort === 'name_desc') results.sort((a, b) => b.name.localeCompare(a.name))
    else if (sort === 'verified') results.sort((a, b) => (b.is_verified ? 1 : 0) - (a.is_verified ? 1 : 0))
    else results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

    return results
  }, [query, category, city, pincode, state, sort, verifiedOnly])

  function handleSearch(e) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    if (category) params.set('category', category)
    if (city) params.set('city', city)
    if (pincode) params.set('pincode', pincode)
    if (state) params.set('state', state)
    setSearchParams(params)
  }

  function clearFilters() {
    setQuery('')
    setCategory('')
    setCity('')
    setPincode('')
    setState('')
    setVerifiedOnly(false)
    setSearchParams({})
  }

  const hasFilters = category || city || pincode || state || verifiedOnly

  const selectedCategory = CATEGORIES.find(c => c.id === category)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search Header */}
      <div className="bg-teal-800 text-white px-4 py-4">
        <div className="max-w-6xl mx-auto">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search businesses, categories, areas..."
                className="pl-9 bg-white text-gray-900 border-0 rounded-xl"
              />
            </div>
            <Button type="submit" className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl px-4">
              <Search className="h-4 w-4" />
            </Button>
          </form>

          {/* Active filters chips */}
          {(searchParams.get('q') || selectedCategory) && (
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              {searchParams.get('q') && (
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full text-teal-100">
                  "{searchParams.get('q')}"
                </span>
              )}
              {selectedCategory && (
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full text-teal-100 flex items-center gap-1">
                  {selectedCategory.icon} {selectedCategory.label}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-4">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium border transition-colors ${showFilters || hasFilters ? 'bg-teal-700 text-white border-teal-700' : 'bg-white text-gray-700 border-gray-200 hover:border-teal-300'}`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {hasFilters && <span className="bg-amber-400 text-teal-900 text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">!</span>}
            </button>

            <span className="text-sm text-gray-500">
              <span className="font-semibold text-gray-900">{filteredBusinesses.length}</span> businesses
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="w-auto h-9 text-xs bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map(opt => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex bg-white border border-gray-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 transition-colors ${viewMode === 'grid' ? 'bg-teal-700 text-white' : 'text-gray-500 hover:bg-gray-50'}`}
              >
                <Grid3X3 className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 transition-colors ${viewMode === 'list' ? 'bg-teal-700 text-white' : 'text-gray-500 hover:bg-gray-50'}`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          {/* Filter Sidebar */}
          {showFilters && (
            <aside className="w-full md:w-64 flex-shrink-0">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sticky top-20">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Filters</h3>
                  {hasFilters && (
                    <button onClick={clearFilters} className="text-xs text-red-500 hover:underline flex items-center gap-1">
                      <X className="h-3 w-3" /> Clear all
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  {/* Category Filter */}
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-2">Category</label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger className="w-full text-sm">
                        <SelectValue placeholder="All categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Categories</SelectItem>
                        {CATEGORIES.map(cat => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {cat.icon} {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* City Filter */}
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-2">City</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                      <Input
                        value={city}
                        onChange={e => setCity(e.target.value)}
                        placeholder="e.g. Mumbai, Delhi"
                        className="pl-8 text-sm"
                      />
                    </div>
                  </div>

                  {/* Pincode Filter */}
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-2">Pincode</label>
                    <Input
                      value={pincode}
                      onChange={e => setPincode(e.target.value)}
                      placeholder="e.g. 400001"
                      maxLength={6}
                      className="text-sm"
                    />
                  </div>

                  {/* State Filter */}
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-2">State</label>
                    <Select value={state} onValueChange={setState}>
                      <SelectTrigger className="w-full text-sm">
                        <SelectValue placeholder="All states" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All States</SelectItem>
                        {INDIAN_STATES.map(s => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Verified Only */}
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-700">Verified Only</label>
                    <button
                      onClick={() => setVerifiedOnly(!verifiedOnly)}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${verifiedOnly ? 'bg-teal-600' : 'bg-gray-200'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${verifiedOnly ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </button>
                  </div>

                  {/* Apply on mobile */}
                  <div className="md:hidden">
                    <Button className="w-full" onClick={() => setShowFilters(false)}>
                      Apply Filters ({filteredBusinesses.length} results)
                    </Button>
                  </div>
                </div>
              </div>
            </aside>
          )}

          {/* Results */}
          <div className="flex-1">
            {/* Category chips row */}
            <div className="flex gap-2 overflow-x-auto pb-2 mb-4 no-scrollbar">
              <button
                onClick={() => setCategory('')}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${!category ? 'bg-teal-700 text-white border-teal-700' : 'bg-white text-gray-600 border-gray-200 hover:border-teal-300'}`}
              >
                All
              </button>
              {CATEGORIES.slice(0, 12).map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id === category ? '' : cat.id)}
                  className={`flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${category === cat.id ? 'bg-teal-700 text-white border-teal-700' : 'bg-white text-gray-600 border-gray-200 hover:border-teal-300'}`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>

            {filteredBusinesses.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-5xl mb-4">🔍</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No businesses found</h3>
                <p className="text-gray-500 text-sm mb-4">
                  Try adjusting your search or filters
                </p>
                <Button variant="outline" onClick={clearFilters}>Clear Filters</Button>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {filteredBusinesses.map(business => (
                  <BusinessCard key={business.id} business={business} view="grid" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredBusinesses.map(business => (
                  <BusinessCard key={business.id} business={business} view="list" />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
