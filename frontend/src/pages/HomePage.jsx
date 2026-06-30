import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Search, Flame } from 'lucide-react'
import { restaurantAPI } from '../services/api'
import RestaurantCard from '../components/restaurant/RestaurantCard'
import { LoadingCenter, EmptyState } from '../components/common/UI'

const CATEGORIES = [
  { id: 'all', name: 'All', emoji: '🍽️' },
  { id: 'Burgers', name: 'Burgers', emoji: '🍔' },
  { id: 'Pizza', name: 'Pizza', emoji: '🍕' },
  { id: 'Sushi', name: 'Sushi', emoji: '🍱' },
  { id: 'Biryani', name: 'Biryani', emoji: '🍛' },
  { id: 'Tacos', name: 'Tacos', emoji: '🌮' },
  { id: 'Pasta', name: 'Pasta', emoji: '🍝' },
  { id: 'Desserts', name: 'Desserts', emoji: '🍰' },
  { id: 'Drinks', name: 'Drinks', emoji: '🧋' },
]

export default function HomePage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [restaurants, setRestaurants] = useState([])
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'all')
  const [sortBy, setSortBy] = useState('')

  const fetchRestaurants = async (s = search, cat = activeCategory, sort = sortBy) => {
    setLoading(true)
    try {
      const params = {}
      if (s) params.search = s
      if (cat !== 'all') params.category = cat
      if (sort) params.sortBy = sort
      const { data } = await restaurantAPI.getAll(params)
      setRestaurants(data.data || [])
    } catch { setRestaurants([]) }
    finally { setLoading(false) }
  }

  useEffect(() => {
    restaurantAPI.getFeatured().then(({ data }) => setFeatured(data.data || [])).catch(() => {})
    fetchRestaurants()
  }, [])

  const handleSearch = (e) => { e.preventDefault(); fetchRestaurants(search, activeCategory, sortBy) }

  const handleCategory = (id) => {
    setActiveCategory(id)
    fetchRestaurants(search, id, sortBy)
  }

  const handleSort = (e) => {
    setSortBy(e.target.value)
    fetchRestaurants(search, activeCategory, e.target.value)
  }

  return (
    <div>
      {/* Hero */}
      <div className="hero">
        <div className="hero-pattern" />
        <div className="hero-content">
          <div className="hero-tag"><Flame size={12} /> 2,000+ restaurants near you</div>
          <h1 className="hero-title">Craving something?<br />We deliver <span>happiness.</span></h1>
          <p className="hero-sub">Fresh, local, and fast — from your favourite restaurants to your door in 30 minutes.</p>
          <form className="hero-search-bar" onSubmit={handleSearch}>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search restaurants, cuisines, or dishes..." />
            <button type="submit"><Search size={18} /></button>
          </form>
          <div className="hero-stats">
            {[['50K+', 'Happy customers'], ['2K+', 'Restaurants'], ['30 min', 'Avg delivery'], ['4.8★', 'App rating']].map(([n, l]) => (
              <div key={l}><span className="hero-stat-num">{n}</span><span className="hero-stat-label">{l}</span></div>
            ))}
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="cat-strip">
        {CATEGORIES.map((c) => (
          <div key={c.id} className={`cat-pill ${activeCategory === c.id ? 'active' : ''}`} onClick={() => handleCategory(c.id)}>
            <span>{c.emoji}</span>{c.name}
          </div>
        ))}
      </div>

      {/* Featured */}
      {!search && activeCategory === 'all' && featured.length > 0 && (
        <div style={{ marginBottom: 36 }}>
          <h2 className="section-title">⭐ Featured Restaurants</h2>
          <div className="grid-3">
            {featured.map((r) => <RestaurantCard key={r._id} restaurant={r} onClick={() => navigate(`/restaurant/${r._id}`)} />)}
          </div>
        </div>
      )}

      {/* All restaurants */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h2 className="section-title" style={{ margin: 0 }}>
            {search ? `Results for "${search}"` : activeCategory !== 'all' ? activeCategory : 'All Restaurants'}
            <span style={{ fontSize: 14, color: 'var(--slate)', fontWeight: 400, marginLeft: 8 }}>({restaurants.length})</span>
          </h2>
          <select className="form-input form-select" style={{ width: 160, height: 36, fontSize: 13 }} value={sortBy} onChange={handleSort}>
            <option value="">Sort by</option>
            <option value="rating">Top Rated</option>
            <option value="deliveryTime">Fastest</option>
            <option value="deliveryFee">Lowest Fee</option>
          </select>
        </div>

        {loading ? <LoadingCenter /> : restaurants.length === 0 ? (
          <EmptyState icon="🔍" title="No restaurants found" subtitle="Try a different search or category"
            action={<button className="btn btn-primary" onClick={() => { setSearch(''); handleCategory('all') }}>Clear filters</button>} />
        ) : (
          <div className="grid-3">
            {restaurants.map((r) => <RestaurantCard key={r._id} restaurant={r} onClick={() => navigate(`/restaurant/${r._id}`)} />)}
          </div>
        )}
      </div>
    </div>
  )
}
