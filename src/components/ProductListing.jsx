import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { products as fallbackProducts } from '../data/siteData';
import ProductCard from './ProductCard';

const categoryLabels = ['Seating', 'Tables', 'Lighting', 'Bedroom', 'Decor'];

function normalizeCategory(value) {
  const normalized = String(value || '').trim().toLowerCase();
  return categoryLabels.find((label) => label.toLowerCase() === normalized) || String(value || '').trim();
}

export default function ProductListing({ title, eyebrow, description, onAdd, onToggleSave, savedItems = [], initialProducts = fallbackProducts, ending = null, titleLevel = 'h1' }) {
  const [catalog, setCatalog] = useState(initialProducts);
  const [sort, setSort] = useState('featured');
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const TitleTag = titleLevel === 'h2' ? 'h2' : 'h1';

  const urlCategory = normalizeCategory(searchParams.get('category')) || 'All pieces';
  const [category, setCategory] = useState(urlCategory);
  const query = (searchParams.get('q') || '').trim().toLowerCase();

  useEffect(() => {
    setCategory(normalizeCategory(searchParams.get('category')) || 'All pieces');
  }, [searchParams]);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/products', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data) => {
        if (Array.isArray(data) && data.length) {
          const apiProducts = data.map((item) => ({
            ...item,
            type: normalizeCategory(item.category || item.type),
            price: `$${Number(item.price).toLocaleString()}`
          }));
          const apiIds = new Set(apiProducts.map((item) => item.id));
          setCatalog([...apiProducts, ...initialProducts.filter((item) => !apiIds.has(item.id))]);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [initialProducts]);

  const normalizedCatalog = catalog.map((product) => ({
    ...product,
    type: normalizeCategory(product.type || product.category)
  }));
  const categories = ['All pieces', ...new Set(normalizedCatalog.map((product) => product.type).filter(Boolean))];
  const activeCategory = categories.includes(category) ? category : 'All pieces';

  const visible = normalizedCatalog.filter((product) => (
    (activeCategory === 'All pieces' || product.type === activeCategory) &&
    (!query || `${product.name} ${product.type} ${product.material}`.toLowerCase().includes(query))
  ));

  if (sort === 'price-low') visible.sort((a, b) => Number(String(a.price).replace(/[^0-9.]/g, '')) - Number(String(b.price).replace(/[^0-9.]/g, '')));
  if (sort === 'price-high') visible.sort((a, b) => Number(String(b.price).replace(/[^0-9.]/g, '')) - Number(String(a.price).replace(/[^0-9.]/g, '')));
  if (sort === 'name') visible.sort((a, b) => a.name.localeCompare(b.name));

  function selectCategory(nextCategory) {
    setCategory(nextCategory);
    const nextParams = new URLSearchParams(searchParams);
    if (nextCategory === 'All pieces') nextParams.delete('category');
    else nextParams.set('category', nextCategory);
    setSearchParams(nextParams, { replace: true });
  }

  const clearFilters = () => {
    setCategory('All pieces');
    navigate('/shop');
  };

  return (
    <>
      <section className="page-intro wrap">
        <span className="eyebrow">{eyebrow}</span>
        <TitleTag>{title}</TitleTag>
        <p>{description}</p>
      </section>
      <section className="listing wrap">
        <div className="listing-top">
          <span aria-live="polite">
            {query
              ? `${visible.length} results for “${searchParams.get('q')}”`
              : `${visible.length} considered ${visible.length === 1 ? 'piece' : 'pieces'}`}
          </span>
          <label className="sort-control">
            Sort by{' '}
            <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products">
              <option value="featured">Featured</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="name">Name</option>
            </select>
          </label>
        </div>

        <div className="product-filters" role="group" aria-label="Filter products by category">
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              className={activeCategory === item ? 'active' : ''}
              aria-pressed={activeCategory === item}
              onClick={() => selectCategory(item)}
            >
              {item}
            </button>
          ))}
          {(activeCategory !== 'All pieces' || query) && (
            <button type="button" className="clear-filters" onClick={clearFilters}>
              Clear filters <span aria-hidden="true">×</span>
            </button>
          )}
        </div>

        {visible.length ? (
          <div className="product-grid">
            {visible.map((product) => (
              <ProductCard
                product={product}
                onAdd={onAdd}
                saved={savedItems.some((item) => item.id === product.id)}
                onToggleSave={onToggleSave}
                key={product.id}
              />
            ))}
          </div>
        ) : (
          <div className="empty-search">
            <span className="eyebrow">NO MATCHES JUST YET</span>
            <h2>We couldn&apos;t find that piece.</h2>
            <p>Try another category or clear your filters to browse the complete collection.</p>
            <button type="button" className="button dark-button" onClick={clearFilters}>
              Clear filters <ArrowRight size={14} />
            </button>
          </div>
        )}
      </section>
      {ending}
    </>
  );
}
