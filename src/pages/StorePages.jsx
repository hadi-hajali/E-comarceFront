import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  LoaderCircle,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { api, imageUrl, messageFrom } from '../lib/api';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { localize, ProductCard } from '../components/ProductCard';

function money(value, currency, language) {
  return new Intl.NumberFormat(language === 'ar' ? 'ar' : 'en', {
    style: 'currency',
    currency: currency || 'USD',
  }).format(Number(value || 0));
}

function EmptyState({ title, hint, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state__mark">✳</div>
      <h2>{title}</h2>
      {hint && <p>{hint}</p>}
      {action}
    </div>
  );
}

export function HomePage() {
  const { store } = useStore();
  const { i18n, t } = useTranslation();
  const [home, setHome] = useState(null);
  const [loading, setLoading] = useState(true);
  const currency = store?.settings?.currency || 'USD';

  useEffect(() => {
    api
      .get('/home')
      .then(({ data }) => setHome(data.data))
      .catch(() => setHome({ sections: [], featured_products: [], new_arrivals: [], categories: [] }))
      .finally(() => setLoading(false));
  }, []);
  const firstHero = home?.sections?.find((section) => section.type === 'hero');
  const heroTitle =
    localize(firstHero?.content?.headline || firstHero?.title, i18n.language) || t('heroHeading');
  const heroCopy =
    localize(firstHero?.content?.body, i18n.language) ||
    localize(store?.settings?.store?.description, i18n.language) ||
    t('heroDescription');
  const sections = home?.sections || [];
  const defaultLayout = sections.length === 0;
  const includes = (type) => defaultLayout || sections.some((section) => section.type === type);
  const renderProducts = (type, products, title, kicker) => {
    if (!includes(type) || (!products?.length && !loading)) return null;
    const section = sections.find((item) => item.type === type);
    return (
      <section className="section" key={type}>
        <div className="section-heading">
          <div>
            <p className="eyebrow">{kicker}</p>
            <h2>{localize(section?.title, i18n.language) || title}</h2>
          </div>
          <Link className="text-link" to="/products">
            {t('shop')} <ArrowRight size={16} />
          </Link>
        </div>
        {loading ? (
          <div className="product-grid">
            {[1, 2, 3, 4].map((item) => (
              <div className="skeleton-card" key={item}>
                <div className="skeleton-card__image" />
                <div className="skeleton-line" />
                <div className="skeleton-line skeleton-line--short" />
              </div>
            ))}
          </div>
        ) : (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} currency={currency} />
            ))}
          </div>
        )}
      </section>
    );
  };
  const heroImage = imageUrl(firstHero?.content?.image_url) || '/images/store-hero.png';

  return (
    <main>
      {(defaultLayout || firstHero) && (
        <section className="hero">
          <div className="hero__copy">
            <p className="eyebrow">
              {localize(store?.settings?.store?.name, i18n.language) || t('collectionLabel')}
            </p>
            <h1>{heroTitle}</h1>
            <p className="hero__description">{heroCopy}</p>
            <Link className="button button--dark" to="/products">
              {t('shop')} <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="hero__art" aria-hidden="true">
            {heroImage ? (
              <img className="hero__photo" src={heroImage} alt="" />
            ) : (
              <>
                <div className="hero__shape hero__shape--one" />
                <div className="hero__shape hero__shape--two" />
                <div className="hero__shape hero__shape--three" />
              </>
            )}
            <span className="hero__caption">{t('collectionLabel')}</span>
          </div>
        </section>
      )}

      {includes('categories') && home?.categories?.length > 0 && (
        <section className="section section--categories">
          <div className="section-heading">
            <div>
              <p className="eyebrow">01 — THE COLLECTION</p>
              <h2>{t('categories')}</h2>
            </div>
            <Link className="text-link" to="/products">
              {t('allProducts')} <ArrowRight size={16} />
            </Link>
          </div>
          <div className="category-grid">
            {home.categories.slice(0, 4).map((category, index) => (
              <Link
                className={`category-tile category-tile--${index + 1}`}
                key={category.id}
                to={`/products?category=${category.slug}`}
              >
                <span className="category-tile__number">0{index + 1}</span>
                <span className="category-tile__name">{localize(category.name, i18n.language)}</span>
                <ArrowUpRight size={19} />
              </Link>
            ))}
          </div>
        </section>
      )}

      {renderProducts('featured_products', home?.featured_products, t('featured'), '02 — SELECTED FOR YOU')}
      {renderProducts('new_arrivals', home?.new_arrivals, t('newArrivals'), '03 — JUST ARRIVED')}
      {renderProducts('best_sellers', home?.best_sellers, 'Best sellers', '04 — MOST LOVED')}
      {renderProducts('discounts', home?.discounted_products, 'On offer', '05 — SPECIAL FINDS')}

      {sections
        .filter((section) => section.type === 'promotion' || section.type === 'features')
        .map((section) => (
          <section className="editorial-banner" key={section.id}>
            <p className="eyebrow">{localize(section.title, i18n.language)}</p>
            <h2>
              {localize(section.content?.headline, i18n.language) || localize(section.title, i18n.language)}
            </h2>
            <p>{localize(section.content?.body, i18n.language)}</p>
            {section.content?.link && (
              <Link className="button button--outline" to={section.content.link}>
                {t('shop')} <ArrowUpRight size={16} />
              </Link>
            )}
          </section>
        ))}

      {includes('brands') && home?.brands?.length > 0 && (
        <section className="brand-strip">
          <p className="eyebrow">OUR LABELS</p>
          {home.brands.map((brand) => (
            <span key={brand.id}>{localize(brand.name, i18n.language)}</span>
          ))}
        </section>
      )}
      {!loading &&
        !home?.featured_products?.length &&
        !home?.new_arrivals?.length &&
        !home?.categories?.length &&
        !sections.length && (
          <section className="section">
            <EmptyState title={t('emptyTitle')} hint={t('homeEmptyHint')} />
          </section>
        )}
      <section className="promise-strip">
        <div>
          <Truck />
          <span>
            {t('shipping')}
            <small>Clear delivery pricing</small>
          </span>
        </div>
        <div>
          <ShieldCheck />
          <span>
            {t('secureCheckout')}
            <small>Private guest checkout</small>
          </span>
        </div>
        <div>
          <Check />
          <span>
            {t('returns')}
            <small>Simple return requests</small>
          </span>
        </div>
      </section>
    </main>
  );
}

export function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const { store } = useStore();
  const { i18n, t } = useTranslation();
  const [result, setResult] = useState({ data: [], meta: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState(params.get('q') || '');
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('store-wishlist-v1') || '[]');
    } catch {
      return [];
    }
  });
  const currency = store?.settings?.currency || 'USD';
  const queryString = params.toString();

  useEffect(() => {
    setQuery(params.get('q') || '');
  }, [params]);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .get(`/products?${queryString}`)
      .then(({ data }) => {
        if (active) setResult(data);
      })
      .catch(() => {
        if (active) setError(t('error'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [queryString, t]);

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === '' || value === false) next.delete(key);
    else next.set(key, String(value));
    next.delete('page');
    setParams(next);
  };
  const toggleWishlist = (product) => {
    const next = wishlist.includes(product.id)
      ? wishlist.filter((id) => id !== product.id)
      : [...wishlist, product.id];
    setWishlist(next);
    localStorage.setItem('store-wishlist-v1', JSON.stringify(next));
  };
  const submitSearch = (event) => {
    event.preventDefault();
    setFilter('q', query.trim());
  };
  const productCount = Number(result.meta?.total ?? result.data?.length ?? 0);
  const activeFilters = ['q', 'category', 'brand', 'min_price', 'max_price', 'available', 'discounted'];
  const emptyCatalog =
    !loading && !error && productCount === 0 && !activeFilters.some((key) => params.get(key));

  return (
    <main className="page-shell">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">{t('catalogEyebrow')}</p>
          <h1>{t('allProducts')}</h1>
          <p className="muted">
            {productCount} {t('products')}
          </p>
        </div>
        {!emptyCatalog && (
          <form className="catalog-search" onSubmit={submitSearch}>
            <Search size={18} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('search')}
              aria-label={t('search')}
            />
            <button className="icon-button" aria-label={t('search')}>
              <ArrowRight size={17} />
            </button>
          </form>
        )}
      </div>
      <div className={`catalog-layout ${emptyCatalog ? 'catalog-layout--empty' : ''}`}>
        {!emptyCatalog && (
          <aside className="filter-panel">
            <div className="filter-panel__heading">
              <span>{t('filter')}</span>
              <button className="text-button" type="button" onClick={() => setParams(new URLSearchParams())}>
                {t('clear')}
              </button>
            </div>
            <label className="field-label" htmlFor="category-filter">
              {t('category')}
            </label>
            <select
              id="category-filter"
              value={params.get('category') || ''}
              onChange={(event) => setFilter('category', event.target.value)}
            >
              <option value="">{t('all')}</option>
              {(store?.categories || []).map((category) => (
                <option value={category.slug} key={category.id}>
                  {localize(category.name, i18n.language)}
                </option>
              ))}
            </select>
            <label className="field-label" htmlFor="brand-filter">
              {t('brand')}
            </label>
            <select
              id="brand-filter"
              value={params.get('brand') || ''}
              onChange={(event) => setFilter('brand', event.target.value)}
            >
              <option value="">{t('all')}</option>
              {(store?.brands || []).map((brand) => (
                <option value={brand.slug} key={brand.id}>
                  {localize(brand.name, i18n.language)}
                </option>
              ))}
            </select>
            <p className="field-label">{t('price')}</p>
            <div className="filter-price">
              <input
                aria-label={`${t('price')} min`}
                type="number"
                min="0"
                placeholder="Min"
                value={params.get('min_price') || ''}
                onChange={(event) => setFilter('min_price', event.target.value)}
              />
              <span>—</span>
              <input
                aria-label={`${t('price')} max`}
                type="number"
                min="0"
                placeholder="Max"
                value={params.get('max_price') || ''}
                onChange={(event) => setFilter('max_price', event.target.value)}
              />
            </div>
            <label className="check-row">
              <input
                type="checkbox"
                checked={params.get('available') === '1'}
                onChange={(event) => setFilter('available', event.target.checked ? '1' : '')}
              />
              <span>{t('inStock')}</span>
            </label>
            <label className="check-row">
              <input
                type="checkbox"
                checked={params.get('discounted') === '1'}
                onChange={(event) => setFilter('discounted', event.target.checked ? '1' : '')}
              />
              <span>{t('discounted')}</span>
            </label>
          </aside>
        )}
        <section className="catalog-results">
          {!emptyCatalog && (
            <div className="catalog-toolbar">
              <span>
                {result.meta?.total ?? 0} {t('products')}
              </span>
              <label>
                <span>{t('sort')}</span>
                <select
                  value={params.get('sort') || 'newest'}
                  onChange={(event) => setFilter('sort', event.target.value)}
                >
                  <option value="newest">{t('newest')}</option>
                  <option value="price_asc">{t('priceLow')}</option>
                  <option value="price_desc">{t('priceHigh')}</option>
                  <option value="featured">{t('featured')}</option>
                </select>
              </label>
            </div>
          )}
          {emptyCatalog ? (
            <div className="collection-empty">
              <div className="collection-empty__visual" aria-hidden="true" />
              <div className="collection-empty__content">
                <p className="eyebrow">{t('collectionLabel')}</p>
                <h2>{t('emptyCatalogTitle')}</h2>
                <p>{t('emptyCatalogHint')}</p>
                <Link className="button button--outline" to="/">
                  {t('home')}
                </Link>
              </div>
            </div>
          ) : error ? (
            <EmptyState
              title={error}
              action={
                <button className="button button--outline" onClick={() => setFilter('page', '')}>
                  {t('retry')}
                </button>
              }
            />
          ) : loading ? (
            <div className="product-grid">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div className="skeleton-card" key={item}>
                  <div className="skeleton-card__image" />
                  <div className="skeleton-line" />
                  <div className="skeleton-line skeleton-line--short" />
                </div>
              ))}
            </div>
          ) : result.data?.length ? (
            <>
              <div className="product-grid">
                {result.data.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    currency={currency}
                    onWishlist={toggleWishlist}
                    wished={wishlist.includes(product.id)}
                  />
                ))}
              </div>
              {result.meta?.last_page > 1 && (
                <div className="pagination">
                  <button
                    className="button button--outline"
                    disabled={result.meta.current_page <= 1}
                    onClick={() => setFilter('page', result.meta.current_page - 1)}
                  >
                    ←
                  </button>
                  <span>
                    {result.meta.current_page} / {result.meta.last_page}
                  </span>
                  <button
                    className="button button--outline"
                    disabled={result.meta.current_page >= result.meta.last_page}
                    onClick={() => setFilter('page', result.meta.current_page + 1)}
                  >
                    →
                  </button>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              title={t('noProducts')}
              hint={t('noProductsHint')}
              action={
                <button className="text-button" onClick={() => setParams(new URLSearchParams())}>
                  {t('clear')}
                </button>
              }
            />
          )}
        </section>
      </div>
    </main>
  );
}

export function ProductPage() {
  const { slug } = useParams();
  const { store } = useStore();
  const { i18n, t } = useTranslation();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [selected, setSelected] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/products/${slug}`)
      .then(({ data }) => {
        const value = data.data;
        setProduct(value);
        setSelected(value.variants?.find((item) => item.is_active) || null);
      })
      .catch(() => setError(t('error')))
      .finally(() => setLoading(false));
  }, [slug, t]);
  if (loading)
    return (
      <main className="page-shell">
        <div className="product-detail-skeleton" />
      </main>
    );
  if (!product)
    return (
      <main className="page-shell">
        <EmptyState
          title={error || t('noProducts')}
          action={
            <Link to="/products" className="button button--outline">
              {t('continueShopping')}
            </Link>
          }
        />
      </main>
    );

  const title = localize(product.name, i18n.language);
  const images = (product.images || []).map((item) =>
    typeof item === 'string' ? { url: item, alt: title } : item,
  );
  const selectedImage = imageUrl(images[activeImage]?.url);
  const hasVariants = product.variants?.length > 0;
  const available = hasVariants
    ? Boolean(selected?.is_active && selected.stock > 0)
    : !product.track_inventory || product.stock > 0;
  const price = selected?.price ?? product.price;
  const oldPrice = selected?.compare_at_price ?? product.compare_at_price;
  const attributes = selected?.attributes || {};
  const add = () => {
    if (!available) return;
    addItem(product, selected, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <main className="page-shell">
      <div className="breadcrumbs">
        <Link to="/">{t('home')}</Link>
        <span>/</span>
        <Link to="/products">{t('products')}</Link>
        <span>/</span>
        <span>{title}</span>
      </div>
      <div className="product-detail">
        <div className="product-gallery">
          <div className="product-gallery__main">
            {selectedImage ? (
              <img src={selectedImage} alt={localize(images[activeImage]?.alt, i18n.language) || title} />
            ) : (
              <div className="product-placeholder product-placeholder--large">
                <span>{title.slice(0, 1)}</span>
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="product-gallery__thumbs">
              {images.map((image, index) => (
                <button
                  key={`${image.url}-${index}`}
                  type="button"
                  className={activeImage === index ? 'is-selected' : ''}
                  onClick={() => setActiveImage(index)}
                  aria-label={`Image ${index + 1}`}
                >
                  <img src={imageUrl(image.url)} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="product-detail__content">
          <p className="eyebrow">
            {localize(product.brand?.name, i18n.language) ||
              localize(product.category?.name, i18n.language) ||
              'THE COLLECTION'}
          </p>
          <h1>{title}</h1>
          <div className="product-detail__price">
            {money(price, store?.settings?.currency, i18n.language)}
            {oldPrice > price && <del>{money(oldPrice, store?.settings?.currency, i18n.language)}</del>}
          </div>
          {product.description && (
            <p className="product-description">{localize(product.description, i18n.language)}</p>
          )}
          {hasVariants && (
            <div className="variant-picker">
              <label className="field-label" htmlFor="variant-option">
                {t('selectOption')}
              </label>
              <select
                id="variant-option"
                value={selected?.id || ''}
                onChange={(event) =>
                  setSelected(product.variants.find((variant) => String(variant.id) === event.target.value))
                }
              >
                <option value="">{t('selectOption')}</option>
                {product.variants
                  .filter((variant) => variant.is_active)
                  .map((variant) => (
                    <option key={variant.id} value={variant.id}>
                      {localize(variant.name, i18n.language)}{' '}
                      {variant.stock < 1 ? `— ${t('outOfStock')}` : ''}
                    </option>
                  ))}
              </select>
              {Object.entries(attributes).length > 0 && (
                <div className="variant-chips">
                  {Object.entries(attributes).map(([key, value]) => (
                    <span key={key}>
                      {key}: {Array.isArray(value) ? value.join(', ') : value}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
          <div className="quantity-picker">
            <span className="field-label">{t('quantity')}</span>
            <div>
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                aria-label="Decrease quantity"
              >
                <Minus size={15} />
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.min(30, value + 1))}
                aria-label="Increase quantity"
              >
                <Plus size={15} />
              </button>
            </div>
          </div>
          <button
            className="button button--dark button--wide product-add"
            type="button"
            onClick={add}
            disabled={!available || (hasVariants && !selected)}
          >
            {added ? (
              <>
                <Check size={17} />
                {t('added')}
              </>
            ) : available ? (
              <>
                {t('addToBag')}
                <ArrowUpRight size={17} />
              </>
            ) : (
              t('outOfStock')
            )}
          </button>
          <div className="product-detail__promise">
            <p>
              <Truck size={18} />
              <span>
                <strong>{t('shipping')}</strong>Delivery options at checkout
              </span>
            </p>
            <p>
              <ShieldCheck size={18} />
              <span>
                <strong>{t('secureCheckout')}</strong>We protect your order details
              </span>
            </p>
          </div>
          <details className="product-accordion">
            <summary>
              {t('details')} <ChevronDown size={16} />
            </summary>
            <p>{localize(product.description, i18n.language) || title}</p>
          </details>
          <details className="product-accordion">
            <summary>
              {t('returns')} <ChevronDown size={16} />
            </summary>
            <p>Contact the store with your order reference to request a return or exchange after delivery.</p>
          </details>
        </div>
      </div>
    </main>
  );
}

export function CartPage() {
  const { items, subtotal, updateQuantity, removeItem } = useCart();
  const { store } = useStore();
  const { i18n, t } = useTranslation();
  if (!items.length)
    return (
      <main className="page-shell">
        <EmptyState
          title={t('cartEmpty')}
          hint={t('cartEmptyHint')}
          action={
            <Link className="button button--dark" to="/products">
              {t('continueShopping')} <ArrowRight size={17} />
            </Link>
          }
        />
      </main>
    );
  return (
    <main className="page-shell">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">YOUR SELECTION</p>
          <h1>{t('cart')}</h1>
        </div>
        <Link to="/products" className="text-link">
          {t('continueShopping')} <ArrowRight size={16} />
        </Link>
      </div>
      <div className="cart-layout">
        <div className="cart-list">
          {items.map(({ key, product, variant, quantity }) => {
            const image = imageUrl(product.images?.[0]?.url || product.images?.[0]);
            return (
              <article className="cart-item" key={key}>
                <Link to={`/products/${product.slug}`} className="cart-item__image">
                  {image ? (
                    <img src={image} alt="" />
                  ) : (
                    <div className="product-placeholder">
                      <span>{localize(product.name, i18n.language).slice(0, 1)}</span>
                    </div>
                  )}
                </Link>
                <div className="cart-item__details">
                  <Link to={`/products/${product.slug}`} className="cart-item__title">
                    {localize(product.name, i18n.language)}
                  </Link>
                  {variant && <p className="muted">{localize(variant.name, i18n.language)}</p>}
                  <span>
                    {money(variant?.price ?? product.price, store?.settings?.currency, i18n.language)}
                  </span>
                  <div className="cart-item__controls">
                    <div className="quantity-inline">
                      <button
                        onClick={() => updateQuantity(key, quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span>{quantity}</span>
                      <button
                        onClick={() => updateQuantity(key, quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <button className="text-button" onClick={() => removeItem(key)}>
                      {t('remove')}
                    </button>
                  </div>
                </div>
                <strong>
                  {money(
                    (variant?.price ?? product.price) * quantity,
                    store?.settings?.currency,
                    i18n.language,
                  )}
                </strong>
              </article>
            );
          })}
        </div>
        <aside className="cart-summary">
          <h2>Order summary</h2>
          <div>
            <span>{t('subtotal')}</span>
            <span>{money(subtotal, store?.settings?.currency, i18n.language)}</span>
          </div>
          <div>
            <span>{t('delivery')}</span>
            <span>Calculated next</span>
          </div>
          <hr />
          <div className="cart-summary__total">
            <strong>{t('total')}</strong>
            <strong>{money(subtotal, store?.settings?.currency, i18n.language)}</strong>
          </div>
          <Link className="button button--dark button--wide" to="/checkout">
            {t('checkout')} <ArrowRight size={17} />
          </Link>
          <p className="cart-summary__note">
            <ShieldCheck size={15} /> {t('secureCheckout')}
          </p>
        </aside>
      </div>
    </main>
  );
}

export function WishlistPage() {
  const { store } = useStore();
  const { t } = useTranslation();
  const [ids, setIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('store-wishlist-v1') || '[]');
    } catch {
      return [];
    }
  });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const idsKey = ids.join(',');
  useEffect(() => {
    if (!idsKey) {
      setProducts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .get(`/products?ids=${idsKey}&per_page=48`)
      .then(({ data }) => setProducts(data.data || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [idsKey]);
  const remove = (product) => {
    const next = ids.filter((id) => id !== product.id);
    setIds(next);
    localStorage.setItem('store-wishlist-v1', JSON.stringify(next));
  };
  return (
    <main className="page-shell">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">YOUR SHORTLIST</p>
          <h1>{t('wishlist')}</h1>
          <p className="muted">A collection of pieces you’ve saved for later.</p>
        </div>
        <Link to="/products" className="text-link">
          {t('continueShopping')} <ArrowRight size={16} />
        </Link>
      </div>
      {loading ? (
        <div className="busy-page">{t('loading')}</div>
      ) : products.length ? (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              currency={store?.settings?.currency || 'USD'}
              onWishlist={remove}
              wished
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title={t('wishlist')}
          hint="Save products you love and they will appear here."
          action={
            <Link className="button button--dark" to="/products">
              {t('shop')} <ArrowRight size={16} />
            </Link>
          }
        />
      )}
    </main>
  );
}

export function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const { store } = useStore();
  const { i18n, t } = useTranslation();
  const navigate = useNavigate();
  const [zones, setZones] = useState(store?.shipping_zones || []);
  const [zoneId, setZoneId] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    line1: '',
    city: '',
    region: '',
    postal_code: '',
    country: '',
    customer_note: '',
  });
  useEffect(() => {
    if (!store?.shipping_zones?.length)
      api
        .get('/shipping-zones')
        .then(({ data }) => setZones(data.data))
        .catch(() => setZones([]));
  }, [store]);
  useEffect(() => {
    if (!zoneId && zones.length) setZoneId(String(zones[0].id));
  }, [zoneId, zones]);
  const zone = zones.find((item) => String(item.id) === String(zoneId));
  const shipping =
    zone && zone.free_shipping_threshold && subtotal >= Number(zone.free_shipping_threshold)
      ? 0
      : Number(zone?.fee || 0);
  const setField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!items.length) return navigate('/cart');
    setBusy(true);
    try {
      const key = sessionStorage.getItem('checkout-request-key') || crypto.randomUUID();
      sessionStorage.setItem('checkout-request-key', key);
      const { data } = await api.post('/orders', {
        request_key: key,
        customer_name: form.customer_name,
        customer_phone: form.customer_phone,
        customer_email: form.customer_email || undefined,
        shipping_zone_id: Number(zoneId),
        shipping_address: {
          line1: form.line1,
          city: form.city,
          region: form.region,
          postal_code: form.postal_code,
          country: form.country,
        },
        customer_note: form.customer_note,
        items: items.map((item) => ({
          product_id: item.product.id,
          variant_id: item.variant?.id || null,
          quantity: item.quantity,
        })),
      });
      clear();
      sessionStorage.removeItem('checkout-request-key');
      navigate(`/order-confirmation/${data.data.order_number}`, { state: data.data });
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setBusy(false);
    }
  };
  if (!items.length)
    return (
      <main className="page-shell">
        <EmptyState
          title={t('cartEmpty')}
          action={
            <Link className="button button--dark" to="/products">
              {t('continueShopping')}
            </Link>
          }
        />
      </main>
    );
  return (
    <main className="page-shell">
      <div className="breadcrumbs">
        <Link to="/cart">{t('cart')}</Link>
        <span>/</span>
        <span>{t('checkout')}</span>
      </div>
      <div className="checkout-heading">
        <p className="eyebrow">{t('guestCheckout')}</p>
        <h1>{t('checkoutTitle')}</h1>
      </div>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={submit}>
          <h2>
            01 <span>{t('guestCheckout')}</span>
          </h2>
          <div className="form-grid">
            <label>
              {t('fullName')}
              <input
                name="customer_name"
                required
                maxLength="150"
                value={form.customer_name}
                onChange={setField}
              />
            </label>
            <label>
              {t('phone')}
              <input
                name="customer_phone"
                type="tel"
                required
                maxLength="30"
                autoComplete="tel"
                value={form.customer_phone}
                onChange={setField}
              />
            </label>
            <label className="form-grid__full">
              {t('email')}
              <input
                name="customer_email"
                type="email"
                autoComplete="email"
                value={form.customer_email}
                onChange={setField}
              />
            </label>
          </div>
          <h2>
            02 <span>{t('delivery')}</span>
          </h2>
          <div className="form-grid">
            <label className="form-grid__full">
              {t('deliveryZone')}
              <select required value={zoneId} onChange={(event) => setZoneId(event.target.value)}>
                <option value="">—</option>
                {zones.map((option) => (
                  <option key={option.id} value={option.id}>
                    {localize(option.name, i18n.language)} ·{' '}
                    {money(option.fee, store?.settings?.currency, i18n.language)}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-grid__full">
              {t('address')}
              <input
                name="line1"
                required
                maxLength="200"
                autoComplete="street-address"
                value={form.line1}
                onChange={setField}
              />
            </label>
            <label>
              {t('city')}
              <input
                name="city"
                required
                maxLength="100"
                autoComplete="address-level2"
                value={form.city}
                onChange={setField}
              />
            </label>
            <label>
              {t('region')}
              <input
                name="region"
                required
                maxLength="100"
                autoComplete="address-level1"
                value={form.region}
                onChange={setField}
              />
            </label>
            <label>
              {t('postalCode')}
              <input
                name="postal_code"
                maxLength="30"
                autoComplete="postal-code"
                value={form.postal_code}
                onChange={setField}
              />
            </label>
            <label>
              {t('country')}
              <input
                name="country"
                required
                maxLength="80"
                autoComplete="country-name"
                value={form.country}
                onChange={setField}
              />
            </label>
            <label className="form-grid__full">
              {t('note')}
              <textarea
                name="customer_note"
                rows="3"
                maxLength="1000"
                value={form.customer_note}
                onChange={setField}
              />
            </label>
          </div>
          <div className="payment-note">
            <span className="payment-note__icon">01</span>
            <span>
              <strong>{t('cod')}</strong>
              <small>Pay when your order arrives.</small>
            </span>
            <Check size={17} />
          </div>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <button className="button button--dark button--wide" type="submit" disabled={busy || !zoneId}>
            {busy ? <LoaderCircle className="spin" size={18} /> : t('placeOrder')} <ArrowRight size={17} />
          </button>
        </form>
        <aside className="checkout-summary">
          <p className="eyebrow">YOUR ORDER</p>
          {items.map((item) => (
            <div key={item.key} className="checkout-summary__item">
              <span>
                {localize(item.product.name, i18n.language)}
                {item.variant && ` · ${localize(item.variant.name, i18n.language)}`} × {item.quantity}
              </span>
              <span>
                {money(
                  Number(item.variant?.price ?? item.product.price) * item.quantity,
                  store?.settings?.currency,
                  i18n.language,
                )}
              </span>
            </div>
          ))}
          <hr />
          <div>
            <span>{t('subtotal')}</span>
            <span>{money(subtotal, store?.settings?.currency, i18n.language)}</span>
          </div>
          <div>
            <span>{t('delivery')}</span>
            <span>{money(shipping, store?.settings?.currency, i18n.language)}</span>
          </div>
          <div className="checkout-summary__total">
            <strong>{t('total')}</strong>
            <strong>{money(subtotal + shipping, store?.settings?.currency, i18n.language)}</strong>
          </div>
          <p className="cart-summary__note">
            <ShieldCheck size={15} />
            {t('secureCheckout')}
          </p>
        </aside>
      </div>
    </main>
  );
}

export function ConfirmationPage() {
  const { orderNumber } = useParams();
  const { t } = useTranslation();
  const location = useMemo(() => window.history.state?.usr, []);
  return (
    <main className="page-shell confirmation">
      <div className="confirmation__icon">
        <Check size={35} />
      </div>
      <p className="eyebrow">ORDER RECEIVED</p>
      <h1>{t('orderPlaced')}</h1>
      <p>{t('orderThanks')}</p>
      <div className="confirmation__number">
        <span>{t('orderNumber')}</span>
        <strong>{orderNumber}</strong>
      </div>
      {location?.total && <p className="confirmation__total">Total: {location.total}</p>}
      <Link className="button button--dark" to="/track-order">
        {t('trackOrder')} <ArrowRight size={17} />
      </Link>
    </main>
  );
}

export function TrackPage() {
  const { i18n, t } = useTranslation();
  const { store } = useStore();
  const [form, setForm] = useState({ order_number: '', phone: '' });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setResult(null);
    setBusy(true);
    try {
      const { data } = await api.post('/orders/track', form);
      setResult(data.data);
    } catch {
      setError('We could not find an order with those details. Check the reference and phone number.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="page-shell track-page">
      <div className="eyebrow">ORDER CARE</div>
      <h1>{t('tracking')}</h1>
      <p className="muted">Enter your order reference and the phone number used at checkout.</p>
      <form className="track-form" onSubmit={submit}>
        <label>
          {t('orderNumber')}
          <input
            required
            value={form.order_number}
            onChange={(event) => setForm({ ...form, order_number: event.target.value })}
          />
        </label>
        <label>
          {t('phone')}
          <input
            required
            type="tel"
            value={form.phone}
            onChange={(event) => setForm({ ...form, phone: event.target.value })}
          />
        </label>
        <button className="button button--dark" disabled={busy}>
          {busy ? <LoaderCircle className="spin" /> : t('track')} <ArrowRight size={17} />
        </button>
      </form>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {result && (
        <section className="track-result">
          <div>
            <span>{t('orderNumber')}</span>
            <strong>{result.order_number}</strong>
          </div>
          <div>
            <span>{t('status')}</span>
            <strong className="status-pill">{t(result.status) || result.status}</strong>
          </div>
          <div>
            <span>{t('total')}</span>
            <strong>{money(result.total, store?.settings?.currency, i18n.language)}</strong>
          </div>
          <div className="track-result__items">
            {result.items.map((item, index) => (
              <p key={index}>
                {localize(item.name, i18n.language)} · {item.quantity}
              </p>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export function InfoPage() {
  const { slug } = useParams();
  const { store } = useStore();
  const { i18n, t } = useTranslation();
  const page = store?.settings?.pages?.[slug];
  return (
    <main className="page-shell info-page">
      <p className="eyebrow">{t('storeName')}</p>
      <h1>{localize(page?.title, i18n.language) || slug?.replaceAll('-', ' ')}</h1>
      <div className="info-page__content">
        {localize(page?.content, i18n.language) || (
          <p>This information page has not been set up yet. Please contact the store for help.</p>
        )}
      </div>
    </main>
  );
}
