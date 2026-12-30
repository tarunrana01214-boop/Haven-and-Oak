import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ChevronDown, Heart, Menu, Phone, Search, ShoppingBag, Sparkles, X } from 'lucide-react';
import { navItems, photos, products } from '../data/siteData';
import { journalPosts } from '../data/journalPosts';
import BrandLogo from './BrandLogo';

const megaMenus = {
  '/shop': {
    eyebrow: 'SHOP HAVEN & OAK',
    title: 'Considered pieces for everyday living.',
    description: 'Sculpted timber, washed linen, and stoneware selected to live with gracefully.',
    ctaLabel: 'Shop all 17 pieces',
    ctaTo: '/shop',
    columns: [
      {
        heading: 'BY CATEGORY',
        links: [
          { label: 'All pieces', sub: 'Complete Haven & Oak catalog', to: '/shop' },
          { label: 'Seating', sub: 'Lounge chairs, dining & sofas', to: '/shop?category=Seating' },
          { label: 'Tables', sub: 'Dining, coffee & bedside tables', to: '/shop?category=Tables' },
          { label: 'Lighting', sub: 'Pendants & ceramic table lamps', to: '/shop?category=Lighting' },
          { label: 'Bedroom', sub: 'Upholstered beds & flax linen', to: '/shop?category=Bedroom' },
          { label: 'Decor', sub: 'Stoneware, throws & mirrors', to: '/shop?category=Decor' }
        ]
      },
      {
        heading: 'CURATED EDITS',
        links: [
          { label: 'Warm Natural Oak', sub: 'Solid timber silhouettes', to: '/shop?q=oak' },
          { label: 'European Flax & Linen', sub: 'Soft, breathable textiles', to: '/shop?q=linen' },
          { label: 'Hand-Finished Stoneware', sub: 'Earthy vessels & catchalls', to: '/shop?q=stoneware' },
          { label: 'Saved Shortlist', sub: 'Return to pieces you love', to: '/saved' }
        ]
      }
    ],
    spotlights: [
      {
        badge: 'SIGNATURE PIECE',
        title: products[0].name,
        meta: `${products[0].price} · ${products[0].material}`,
        image: products[0].image,
        to: `/shop/${products[0].id}`
      },
      {
        badge: 'LIVING EDIT',
        title: products[5].name,
        meta: `${products[5].price} · ${products[5].material}`,
        image: products[5].image,
        to: `/shop/${products[5].id}`
      }
    ],
    footerNote: 'Complimentary standard delivery · Use code HAVEN10 for 10% off'
  },
  '/rooms': {
    eyebrow: 'ROOM BY ROOM',
    title: 'Shape every room with quiet intention.',
    description: 'Explore complete interior directions designed around how you gather, rest, and unwind.',
    ctaLabel: 'Explore all rooms',
    ctaTo: '/rooms',
    columns: [
      {
        heading: 'SPACES',
        links: [
          { label: 'Living Room', sub: 'Deep seating & tactile warmth', to: '/rooms' },
          { label: 'Bedroom Sanctuary', sub: 'Soft linen & calm tones', to: '/rooms' },
          { label: 'Dining & Gathering', sub: 'Tables made for long evenings', to: '/rooms' },
          { label: 'The Walnut Residence', sub: 'Featured 2025 concept home', to: '/rooms' }
        ]
      },
      {
        heading: 'ROOM ESSENTIALS',
        links: [
          { label: 'Anchor Sofas & Chairs', sub: 'Start with comfort first', to: '/shop?category=Seating' },
          { label: 'Tables & Consoles', sub: 'Surfaces for daily rituals', to: '/shop?category=Tables' },
          { label: 'Soft Ambient Lighting', sub: 'Warm light at dusk', to: '/shop?category=Lighting' },
          { label: 'Book a Room Consultation', sub: 'Work with our Haven & Oak team', to: '/contact' }
        ]
      }
    ],
    spotlights: [
      {
        badge: 'ROOM 01',
        title: 'Living, slowly',
        meta: 'Spaces made for the long way round',
        image: photos.living,
        to: '/rooms'
      },
      {
        badge: 'ROOM 02',
        title: 'Gather around',
        meta: 'Room for one more at the table',
        image: photos.dining,
        to: '/rooms'
      }
    ],
    footerNote: 'Need guidance for your floor plan? Book a 1-on-1 Haven & Oak consultation.'
  },
  '/collections': {
    eyebrow: 'CURATED COLLECTIONS',
    title: 'Familiar comforts, with a point of view.',
    description: 'Thoughtful pairings across oak, walnut, washed linen, and hand-glazed ceramic.',
    ctaLabel: 'Browse the collection',
    ctaTo: '/collections',
    columns: [
      {
        heading: 'COLLECTIONS',
        links: [
          { label: 'The Haven & Oak Collection', sub: 'Our complete seasonal edit', to: '/collections' },
          { label: 'Quiet Living', sub: 'Soft silhouettes & warm neutrals', to: '/collections' },
          { label: 'Our Material Philosophy', sub: 'Honest finishes made to stay', to: '/about' },
          { label: 'Request Material Swatches', sub: 'Timber & linen samples by post', to: '/contact' }
        ]
      },
      {
        heading: 'MATERIALS',
        links: [
          { label: 'Solid Oak & Ash', sub: 'Open grain with natural oil', to: '/shop?q=oak' },
          { label: 'Washed European Flax', sub: 'Relaxed, breathable weave', to: '/shop?q=flax' },
          { label: 'Brushed Brass & Steel', sub: 'Subtle architectural accents', to: '/shop?q=brass' },
          { label: 'Textured Wool & Boucle', sub: 'Tactile warmth for every season', to: '/shop?q=wool' }
        ]
      }
    ],
    spotlights: [
      {
        badge: 'COLLECTION EDIT',
        title: 'The Slow Home Edit',
        meta: 'Layered tones & timeless proportions',
        image: photos.hero,
        to: '/collections'
      },
      {
        badge: 'BEDROOM EDIT',
        title: 'Sunday linen bedding',
        meta: '$240 · Washed European flax',
        image: photos.bed,
        to: '/shop/linen-bed'
      }
    ],
    footerNote: 'Order material swatches directly through our Haven & Oak Contact page.'
  },
  '/journal': {
    eyebrow: 'THE HAVEN & OAK JOURNAL',
    title: 'Notes on living well.',
    description: 'Essays and Haven & Oak reflections on slow mornings, honest materials, and homes that evolve with you.',
    ctaLabel: 'Read all stories',
    ctaTo: '/journal',
    columns: [
      {
        heading: 'LATEST STORIES',
        links: journalPosts.map((post) => ({
          label: post.title,
          sub: `${post.category} · ${post.readTime}`,
          to: `/journal/${post.slug}`
        }))
      },
      {
        heading: 'ABOUT & APPROACH',
        links: [
          { label: 'The Haven & Oak Philosophy', sub: 'Less, but more meaningful', to: '/about' },
          { label: 'How We Work', sub: 'From first thought to your home', to: '/about' },
          { label: 'Contact Haven & Oak', sub: 'Press, trade & consultations', to: '/contact' }
        ]
      }
    ],
    spotlights: journalPosts.slice(0, 2).map((post) => ({
      badge: post.category,
      title: post.title,
      meta: post.readTime,
      image: post.image,
      to: `/journal/${post.slug}`
    })),
    footerNote: 'New notes published monthly · Subscribe in the footer below.'
  }
};

export default function Header({ count, savedCount = 0, onOpenBag }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeMega, setActiveMega] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [hoverPreview, setHoverPreview] = useState(null);
  const [mobileExpanded, setMobileExpanded] = useState(null);
  const [query, setQuery] = useState('');
  const closeTimerRef = useRef(null);
  const headerShellRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const trimmedQuery = query.trim().toLowerCase();
  const searchMatches = trimmedQuery
    ? products.filter((item) => `${item.name} ${item.type} ${item.material}`.toLowerCase().includes(trimmedQuery)).slice(0, 4)
    : [];
  const quickSearches = ['Seating', 'Oak', 'Linen', 'Lighting', 'Table', 'Stoneware'];

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setActiveMega(null);
    setActiveTab(0);
    setHoverPreview(null);
    setMobileExpanded(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setActiveMega(null);
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!searchOpen) return undefined;
    const onPointerDown = (event) => {
      if (headerShellRef.current && !headerShellRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [searchOpen]);

  function openMega(path) {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    if (megaMenus[path]) {
      setSearchOpen(false);
      setActiveMega(path);
      setActiveTab(0);
      setHoverPreview(null);
    } else {
      setActiveMega(null);
    }
  }

  function scheduleCloseMega() {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setActiveMega(null), 140);
  }

  function cancelCloseMega() {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
  }

  const activeMenuData = activeMega ? megaMenus[activeMega] : null;
  const activeColumn = activeMenuData?.columns[activeTab] || activeMenuData?.columns[0];
  const activeSpotlight = activeMenuData?.spotlights[0];
  const previewData = hoverPreview || activeSpotlight;

  function previewForLink(item) {
    const label = item.label.toLowerCase();
    const to = item.to.toLowerCase();
    if (to.startsWith('/journal/')) {
      const post = journalPosts.find((entry) => to.endsWith(entry.slug));
      if (post) return { badge: post.category, title: post.title, meta: post.readTime, image: post.image, to: item.to };
    }
    if (to.includes('q=oak') || label.includes('oak') || label.includes('solid oak')) return { badge: 'WARM NATURAL OAK', title: products[0].name, meta: products[0].material, image: products[0].image, to: `/shop/${products[0].id}` };
    if (to.includes('q=linen') || to.includes('q=flax') || label.includes('linen') || label.includes('flax')) return { badge: 'WASHED LINEN', title: products[3].name, meta: products[3].material, image: products[3].image, to: `/shop/${products[3].id}` };
    if (to.includes('q=stoneware') || label.includes('stoneware')) return { badge: 'HAND-FINISHED', title: products[8].name, meta: products[8].material, image: products[8].image, to: `/shop/${products[8].id}` };
    if (to.includes('q=brass') || label.includes('brass')) return { badge: 'ARCHITECTURAL DETAIL', title: products[2].name, meta: products[2].material, image: products[2].image, to: `/shop/${products[2].id}` };
    if (to.includes('q=wool') || label.includes('wool')) return { badge: 'TACTILE TEXTURE', title: products[7].name, meta: products[7].material, image: products[7].image, to: `/shop/${products[7].id}` };
    if (label.includes('seating') || label.includes('chairs') || label.includes('sofas')) return { badge: 'SEATING EDIT', title: products[0].name, meta: products[0].material, image: products[0].image, to: `/shop/${products[0].id}` };
    if (label.includes('tables') || label.includes('console')) return { badge: 'TABLE EDIT', title: products[1].name, meta: products[1].material, image: products[1].image, to: `/shop/${products[1].id}` };
    if (label.includes('lighting') || label.includes('lamp')) return { badge: 'LIGHTING EDIT', title: products[2].name, meta: products[2].material, image: products[2].image, to: `/shop/${products[2].id}` };
    if (label.includes('bedroom sanctuary')) return { badge: 'ROOM 03', title: 'A calmer bedroom', meta: 'Soft linen and a quieter rhythm', image: photos.bed, to: '/rooms' };
    if (label.includes('bedroom') || label.includes('bedding') || label.includes('bed')) return { badge: 'BEDROOM EDIT', title: products[3].name, meta: products[3].material, image: products[3].image, to: `/shop/${products[3].id}` };
    if (label.includes('decor') || label.includes('mirrors') || label.includes('throws')) return { badge: 'OBJECTS EDIT', title: products[8].name, meta: products[8].material, image: products[8].image, to: `/shop/${products[8].id}` };
    if (label.includes('living room') || label.includes('living')) return { badge: 'ROOM 01', title: 'Living, slowly', meta: 'Spaces made for the long way round', image: photos.living, to: '/rooms' };
    if (label.includes('dining') || label.includes('gather')) return { badge: 'ROOM 02', title: 'Gather around', meta: 'Room for one more at the table', image: photos.dining, to: '/rooms' };
    if (label.includes('walnut residence') || label.includes('walnut')) return { badge: 'PRIVATE RESIDENCE', title: 'The Walnut Residence', meta: 'A warm study in texture and light', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1100&q=85', to: '/rooms' };
    if (label.includes('saved') || label.includes('shortlist')) return { badge: 'YOUR EDIT', title: 'Pieces to come back to', meta: 'Return to your saved shortlist', image: photos.detail, to: '/saved' };
    if (label.includes('consultation') || label.includes('contact') || label.includes('studio') || label.includes('philosophy') || label.includes('how we work') || label.includes('swatches') || label.includes('material')) return { badge: 'HAVEN & OAK', title: 'A second pair of eyes', meta: 'Start a considered conversation', image: photos.detail, to: '/contact' };
    if (label.includes('all pieces') || label.includes('haven & oak collection') || label.includes('quiet living')) return { badge: 'HAVEN & OAK COLLECTION', title: products[0].name, meta: products[0].material, image: products[0].image, to: `/shop/${products[0].id}` };
    return null;
  }

  return (
    <>
      <div className="announcement">
        Thoughtfully made, made to stay.{' '}
        <Link className="announcement-link" to="/about">
          Discover our approach <ArrowRight size={11} />
        </Link>
      </div>
      <div
        className="header-shell"
        ref={headerShellRef}
        onMouseLeave={scheduleCloseMega}
        onMouseEnter={cancelCloseMega}
      >
        <header className="header wrap">
          <Link className="brand-mark-link" to="/" aria-label="Haven & Oak home">
            <BrandLogo size="header" />
          </Link>

          <nav className="desktop-nav" aria-label="Main navigation">
            {navItems.map(([label, path]) => {
              const hasMega = Boolean(megaMenus[path]);
              const isOpen = activeMega === path;
              return (
                <div
                  key={path}
                  className={`nav-item-wrap ${isOpen ? 'is-mega-open' : ''}`}
                  onMouseEnter={() => openMega(path)}
                >
                  {hasMega ? (
                    <div className="mega-nav-trigger-wrap">
                      <NavLink
                        to={path}
                        className={`mega-nav-label ${location.pathname.startsWith(path) ? 'is-current' : ''}`}
                        onClick={() => setActiveMega(null)}
                      >
                        {label}
                      </NavLink>
                      <button
                        type="button"
                        className="mega-nav-toggle"
                        aria-label={`Open ${label} menu`}
                        aria-expanded={isOpen}
                        aria-controls={`mega-menu-${path.slice(1)}`}
                        onClick={() => {
                          if (isOpen) setActiveMega(null);
                          else openMega(path);
                        }}
                      >
                        <ChevronDown size={13} className="nav-chevron" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <NavLink to={path} onFocus={() => openMega(path)} onClick={() => setActiveMega(null)}>
                      {label}
                    </NavLink>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="header-actions">
            <button
              className="icon search-toggle"
              aria-label="Search products"
              aria-expanded={searchOpen}
              onClick={() => {
                setActiveMega(null);
                setSearchOpen(!searchOpen);
              }}
            >
              <Search size={17} />
            </button>
            <button
              type="button"
              className="icon-badge-btn"
              aria-label={`Open saved pieces, ${savedCount} items`}
              title={`Saved (${savedCount})`}
              onClick={() => navigate('/saved')}
            >
              <Heart size={18} strokeWidth={1.75} aria-hidden="true" />
              <span className="nav-badge-count">{savedCount}</span>
            </button>
            <button
              type="button"
              className="icon-badge-btn"
              aria-label={`Open shopping bag, ${count} items`}
              title={`Shopping bag (${count})`}
              onClick={onOpenBag}
            >
              <ShoppingBag size={18} strokeWidth={1.75} aria-hidden="true" />
              <span className="nav-badge-count">{count}</span>
            </button>
            <span className="header-actions-divider" aria-hidden="true" />
            <a
              href="tel:+919876543210"
              className="nav-call-btn"
              aria-label="Call Haven & Oak at +91 9876543210"
              title="Call +91 9876543210"
            >
              <Phone size={14} aria-hidden="true" />
              <span>+91 9876543210</span>
            </a>
            <Link to="/contact" state={{ scrollTo: 'inquiry' }} className="nav-cta-btn">
              <span>Book consultation</span>
              <ArrowUpRight size={14} />
            </Link>
            <button
              className="icon mobile-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </header>

        {activeMenuData && (
          <div
            className="mega-menu-panel"
            id={`mega-menu-${activeMega.slice(1)}`}
            role="region"
            aria-label={`${activeMenuData.eyebrow} menu`}
            onMouseEnter={cancelCloseMega}
          >
            <div className="wrap mega-menu-inner">
              <div className="mega-menu-main">
                <div className="mega-menu-top">
                  <div>
                    <span className="eyebrow">{activeMenuData.eyebrow}</span>
                    <h3>{activeMenuData.title}</h3>
                    <p>{activeMenuData.description}</p>
                  </div>
                  <button type="button" className="mega-menu-close" aria-label="Close mega menu" onClick={() => setActiveMega(null)}>
                    <X size={18} />
                  </button>
                </div>
                <div className="mega-menu-tabs" role="tablist" aria-label={`${activeMenuData.eyebrow} sections`}>
                  {activeMenuData.columns.map((col, index) => (
                    <button
                      type="button"
                      role="tab"
                      key={col.heading}
                      className={activeTab === index ? 'is-active' : ''}
                      aria-selected={activeTab === index}
                      onClick={() => {
                        setActiveTab(index);
                        setHoverPreview(null);
                      }}
                    >
                      {col.heading}
                    </button>
                  ))}
                </div>
                <div
                  className="mega-menu-link-grid"
                  role="tabpanel"
                  onMouseLeave={() => setHoverPreview(null)}
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setHoverPreview(null);
                  }}
                >
                  {activeColumn.links.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => setActiveMega(null)}
                      onMouseEnter={() => setHoverPreview(previewForLink(item))}
                      onFocus={() => setHoverPreview(previewForLink(item))}
                    >
                      <span className="mega-link-icon"><Sparkles size={18} /></span>
                      <span className="mega-link-copy">
                        <strong>{item.label}</strong>
                        <small>{item.sub}</small>
                      </span>
                      <ArrowUpRight size={16} className="mega-link-arrow" />
                    </Link>
                  ))}
                </div>
              </div>
              {previewData && (
                <aside className="mega-menu-side" key={previewData.title}>
                  <span className="eyebrow">{previewData.badge}</span>
                  <h4>{previewData.title}</h4>
                  <p>{previewData.meta}</p>
                  <Link to={previewData.to} onClick={() => setActiveMega(null)}>
                    <img src={previewData.image} alt={previewData.title} />
                    <span>Explore this edit <ArrowUpRight size={15} /></span>
                  </Link>
                </aside>
              )}
            </div>

            <div className="mega-menu-footer">
              <div className="wrap mega-menu-footer-inner">
                <span><Sparkles size={14} /> {activeMenuData.footerNote}</span>
                <div>
                  <Link to="/cart" onClick={() => setActiveMega(null)}>View shopping bag ({count})</Link>
                  <Link to="/contact" onClick={() => setActiveMega(null)}>Contact Haven & Oak <ArrowRight size={13} /></Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {menuOpen && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {navItems.map(([label, path]) => {
              const mega = megaMenus[path];
              const isExpanded = mobileExpanded === path;
              return (
                <div key={path} className="mobile-nav-group">
                  <div className="mobile-nav-row">
                    <NavLink to={path} className="mobile-row-link" onClick={() => setMenuOpen(false)}>
                      {label}
                    </NavLink>
                    {mega ? (
                      <button
                        type="button"
                        className="mobile-expand-btn"
                        aria-label={`Toggle ${label} submenu`}
                        aria-expanded={isExpanded}
                        onClick={() => setMobileExpanded(isExpanded ? null : path)}
                      >
                        <ChevronDown size={17} className={isExpanded ? 'is-rotated' : ''} />
                      </button>
                    ) : (
                      <NavLink to={path} className="mobile-row-arrow" aria-hidden="true" tabIndex={-1} onClick={() => setMenuOpen(false)}>
                        <ArrowUpRight size={17} />
                      </NavLink>
                    )}
                  </div>
                  {mega && isExpanded && (
                    <div className="mobile-sublinks">
                      {mega.columns.flatMap((col) => col.links).map((sub) => (
                        <Link key={`${sub.to}-${sub.label}`} to={sub.to} onClick={() => setMenuOpen(false)}>
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <div className="mobile-nav-actions">
              <a
                href="tel:+919876543210"
                className="button drawer-outline-button mobile-call-btn"
                onClick={() => setMenuOpen(false)}
              >
                <Phone size={15} aria-hidden="true" /> Call +91 9876543210
              </a>
              <Link to="/contact" state={{ scrollTo: 'inquiry' }} className="button dark-button mobile-cta-btn" onClick={() => setMenuOpen(false)}>
                Book a consultation <ArrowUpRight size={15} />
              </Link>
            </div>
          </nav>
        )}

        {searchOpen && (
          <div className="search-panel" role="search" aria-label="Search Haven & Oak catalog">
            <div className="search-panel-inner">
              <form
                className="search-bar-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  navigate(query.trim() ? `/shop?q=${encodeURIComponent(query.trim())}` : '/shop');
                  setSearchOpen(false);
                }}
              >
                <div className="search-input-box">
                  <Search size={17} className="search-input-icon" aria-hidden="true" />
                  <input
                    autoFocus
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search lounge chairs, oak tables, linen bedding..."
                    aria-label="Search products"
                  />
                  {query && (
                    <button
                      type="button"
                      className="search-clear-btn"
                      aria-label="Clear search"
                      onClick={() => setQuery('')}
                    >
                      <X size={15} />
                    </button>
                  )}
                  <button type="submit" className="button dark-button search-submit-btn">
                    Search
                  </button>
                </div>
                <button
                  type="button"
                  className="icon search-close-btn"
                  aria-label="Close search"
                  onClick={() => setSearchOpen(false)}
                >
                  <X size={18} />
                </button>
              </form>

              {trimmedQuery ? (
                <div className="search-results-area">
                  {searchMatches.length ? (
                    <>
                      <div className="search-results-head">
                        <span className="eyebrow">SUGGESTED PIECES</span>
                        <Link
                          to={`/shop?q=${encodeURIComponent(query.trim())}`}
                          className="text-link"
                          onClick={() => setSearchOpen(false)}
                        >
                          View all results <ArrowRight size={13} />
                        </Link>
                      </div>
                      <div className="search-results-grid">
                        {searchMatches.map((item) => (
                          <Link
                            key={item.id}
                            to={`/shop/${item.id}`}
                            className="search-result-card"
                            onClick={() => setSearchOpen(false)}
                          >
                            <img src={item.image} alt={item.name} />
                            <div>
                              <small>{item.type}</small>
                              <strong>{item.name}</strong>
                              <span>{item.price} · {item.material}</span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="search-no-results">
                      <span>No direct matches for &ldquo;{query.trim()}&rdquo;.</span>
                      <Link to="/shop" className="text-link" onClick={() => setSearchOpen(false)}>
                        Browse all pieces <ArrowRight size={13} />
                      </Link>
                    </div>
                  )}
                </div>
              ) : (
                <div className="search-suggestions">
                  <span className="eyebrow">POPULAR SEARCHES</span>
                  <div className="search-chips">
                    {quickSearches.map((term) => (
                      <button
                        type="button"
                        key={term}
                        className="search-chip"
                        onClick={() => {
                          navigate(`/shop?q=${encodeURIComponent(term)}`);
                          setSearchOpen(false);
                        }}
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
