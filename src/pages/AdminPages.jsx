import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api, apiRoot, beginAdminSession, imageUrl, messageFrom } from '../lib/api';
import { localize } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import {
  Activity,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Box,
  Check,
  ChevronDown,
  ClipboardList,
  CreditCard,
  Gauge,
  GripVertical,
  Image,
  Layers3,
  LoaderCircle,
  LogOut,
  Menu,
  Package,
  Plus,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tag,
  Truck,
  X,
} from 'lucide-react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

function Busy() {
  const { t } = useTranslation();
  return (
    <div className="busy-page">
      <LoaderCircle className="spin" />
      <span>{t('loading')}</span>
    </div>
  );
}

export function AdminLoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    if (form.variable && !form.variants.length) {
      setError('Add at least one option for this product.');
      setBusy(false);
      return;
    }
    try {
      await beginAdminSession(form);
      navigate('/admin', { replace: true });
    } catch (caught) {
      setError(messageFrom(caught, 'Unable to sign in with those details.'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="admin-login">
      <Link to="/" className="admin-login__brand">
        <span className="brand-mark">S</span>
        <span>
          STORE STUDIO<small>ADMINISTRATION</small>
        </span>
      </Link>
      <div className="admin-login__card">
        <p className="eyebrow">STORE ADMINISTRATION</p>
        <h1>{t('signIn')}</h1>
        <p className="muted">Sign in to manage your products, orders and storefront.</p>
        <form className="stack-form" onSubmit={submit}>
          <label>
            Email address
            <input
              type="email"
              autoComplete="username"
              required
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
            />
          </label>
          <label>
            {t('password')}
            <input
              type="password"
              autoComplete="current-password"
              required
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
          </label>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <button className="button button--dark button--wide" disabled={busy}>
            {busy ? <LoaderCircle className="spin" size={18} /> : t('signIn')} <ArrowRight size={17} />
          </button>
        </form>
        <p className="admin-login__secure">
          <ShieldCheck size={15} /> Protected administrator access
        </p>
      </div>
      <Link to="/" className="admin-login__back">
        <ArrowLeft size={15} /> Back to storefront
      </Link>
    </main>
  );
}

function AdminGuard() {
  const [state, setState] = useState({ loading: true, user: null });
  useEffect(() => {
    let active = true;
    api
      .get('/admin/me')
      .then(({ data }) => active && setState({ loading: false, user: data.data }))
      .catch(() => active && setState({ loading: false, user: null }));
    return () => {
      active = false;
    };
  }, []);
  if (state.loading) return <Busy />;
  return state.user ? <AdminShell user={state.user} /> : <Navigate to="/admin/login" replace />;
}

export function ProtectedAdmin() {
  return <AdminGuard />;
}

const adminLinks = [
  { to: '/admin', key: 'dashboard', icon: Gauge, end: true },
  { to: '/admin/orders', key: 'orders', icon: ClipboardList },
  { to: '/admin/products', key: 'manageProducts', icon: Package },
  { to: '/admin/categories', key: 'categoriesAdmin', icon: Layers3 },
  { to: '/admin/brands', key: 'brandsTags', icon: Tag },
  { to: '/admin/shipping', key: 'shippingZones', icon: Truck },
  { to: '/admin/homepage', key: 'homepage', icon: Store },
  { to: '/admin/media', key: 'media', icon: Image },
  { to: '/admin/returns', key: 'returnsManagement', icon: ArrowDownRight },
  { to: '/admin/password', key: 'passwordSettings', icon: ShieldCheck },
  { to: '/admin/settings', key: 'settings', icon: Settings },
];

function AdminShell({ user }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const signOut = async () => {
    try {
      await api.post('/admin/logout');
    } finally {
      navigate('/admin/login', { replace: true });
    }
  };
  const changeLanguage = () => {
    const next = i18n.language === 'ar' ? 'en' : 'ar';
    i18n.changeLanguage(next);
    localStorage.setItem('store-locale', next);
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = next;
  };
  return (
    <div className={`admin-app ${mobileOpen ? 'admin-app--menu-open' : ''}`}>
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <span className="brand-mark">S</span>
          <span>
            STORE STUDIO<small>CONTROL ROOM</small>
          </span>
          <button
            className="icon-button admin-mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label={t('close')}
          >
            <X size={18} />
          </button>
        </div>
        <div className="admin-sidebar__label">WORKSPACE</div>
        <nav>
          {adminLinks.map(({ to, key, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)}>
              <Icon size={17} />
              <span>{t(key)}</span>
              {key === 'orders' && <span className="nav-ping" />}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar__bottom">
          <div className="admin-store-card">
            <span className="admin-store-card__logo">
              <Store size={17} />
            </span>
            <span>
              Storefront<small>Live preview</small>
            </span>
            <Link to="/" target="_blank" aria-label="Open storefront">
              <ArrowUpRight size={15} />
            </Link>
          </div>
          <button type="button" className="admin-user" onClick={signOut}>
            <span className="admin-user__avatar">{user.name?.slice(0, 1)?.toUpperCase() || 'A'}</span>
            <span>
              {user.name}
              <small>{user.email}</small>
            </span>
            <LogOut size={16} />
          </button>
        </div>
      </aside>
      {mobileOpen && (
        <button aria-label={t('close')} className="admin-backdrop" onClick={() => setMobileOpen(false)} />
      )}
      <div className="admin-main">
        <header className="admin-topbar">
          <button
            className="icon-button admin-menu-toggle"
            onClick={() => setMobileOpen(true)}
            aria-label={t('menu')}
          >
            <Menu size={19} />
          </button>
          <div className="admin-topbar__crumb">
            <span>Workspace</span>
            <span>/</span>
            <strong>
              {t(
                adminLinks.find(
                  (link) =>
                    location.pathname === link.to ||
                    (link.to !== '/admin' && location.pathname.startsWith(link.to)),
                )?.key || 'dashboard',
              )}
            </strong>
          </div>
          <div className="admin-topbar__actions">
            <button type="button" className="language-switch" onClick={changeLanguage}>
              {i18n.language === 'ar' ? 'EN' : 'عربي'}
            </button>
            <Link className="icon-button" to="/admin/returns" aria-label={t('returnsManagement')}>
              <Bell size={18} />
            </Link>
            <span className="topbar-avatar">{user.name?.slice(0, 1)?.toUpperCase() || 'A'}</span>
          </div>
        </header>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { t, i18n } = useTranslation();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const { store } = useStore();
  const currency = store?.settings?.currency || 'USD';
  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then(({ data: response }) => setData(response.data))
      .catch((caught) => setError(messageFrom(caught)));
  }, []);
  if (error) return <div className="notice notice--error">{error}</div>;
  if (!data) return <Busy />;
  const stats = [
    {
      label: t('sales30'),
      value: new Intl.NumberFormat(i18n.language, {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
      }).format(data.sales_30_days),
      icon: CreditCard,
      tone: 'green',
    },
    { label: t('openOrders'), value: data.open_orders, icon: ShoppingBag, tone: 'orange' },
    { label: t('orderCount'), value: data.orders_today, icon: Activity, tone: 'blue' },
    { label: t('lowStock'), value: data.low_stock, icon: Box, tone: 'red' },
  ];
  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <p className="eyebrow">
            {new Intl.DateTimeFormat(i18n.language, {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })
              .format(new Date())
              .toUpperCase()}{' '}
            · STORE OVERVIEW
          </p>
          <h1>Good to see you.</h1>
          <p className="muted">Here’s what’s happening in your store today.</p>
        </div>
        <Link to="/admin/products" className="button button--dark">
          <Plus size={17} />
          {t('addProduct')}
        </Link>
      </div>
      <div className="stats-grid">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <article className="stat-card" key={label}>
            <div className={`stat-card__icon stat-card__icon--${tone}`}>
              <Icon size={18} />
            </div>
            <p>{label}</p>
            <strong>{value}</strong>
            <span>From your store data</span>
          </article>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="admin-panel dashboard-chart">
          <div className="panel-heading">
            <div>
              <h2>Sales activity</h2>
              <p>Completed orders over the last 30 days</p>
            </div>
            <span className="chart-legend">
              <i /> Revenue
            </span>
          </div>
          <div className="chart-frame">
            {data.daily_sales.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.daily_sales}>
                  <defs>
                    <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#416953" stopOpacity={0.24} />
                      <stop offset="95%" stopColor="#416953" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="#ecebe5" />
                  <XAxis
                    dataKey="day"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: '#888b81', fontSize: 10 }}
                    tickFormatter={(value) => value.slice(5)}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: '#888b81', fontSize: 10 }}
                    width={42}
                  />
                  <Tooltip contentStyle={{ borderRadius: 8, borderColor: '#e6e5dd', fontSize: 12 }} />
                  <Area
                    type="monotone"
                    dataKey="total"
                    stroke="#416953"
                    strokeWidth={2}
                    fill="url(#salesFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="chart-empty">Sales activity will appear as orders are completed.</div>
            )}
          </div>
        </section>
        <section className="admin-panel">
          <div className="panel-heading">
            <div>
              <h2>Popular products</h2>
              <p>Ranked by units sold</p>
            </div>
          </div>
          {data.top_products.length ? (
            <div className="popular-list">
              {data.top_products.map((product, index) => (
                <div key={product.product_id}>
                  <span className="popular-list__index">0{index + 1}</span>
                  <span className="popular-list__name">
                    {localize(product.name, i18n.language) || 'Deleted product'}
                  </span>
                  <strong>
                    {product.units} <small>sold</small>
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="chart-empty">Your best sellers will appear here.</div>
          )}
        </section>
      </div>
      <section className="admin-panel recent-orders">
        <div className="panel-heading">
          <div>
            <h2>{t('recentOrders')}</h2>
            <p>Your latest customer orders</p>
          </div>
          <Link className="text-link" to="/admin/orders">
            View all <ArrowUpRight size={15} />
          </Link>
        </div>
        {data.recent_orders.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {data.recent_orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.order_number}</strong>
                    </td>
                    <td>{order.customer_name}</td>
                    <td>{new Date(order.placed_at).toLocaleDateString(i18n.language)}</td>
                    <td>
                      <span className={`status-pill status-pill--${order.status}`}>{t(order.status)}</span>
                    </td>
                    <td>
                      {new Intl.NumberFormat(i18n.language, { style: 'currency', currency }).format(
                        order.total,
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="chart-empty">No orders yet. Customer orders will show up here.</div>
        )}
      </section>
    </div>
  );
}

const emptyProduct = {
  name: { en: '', ar: '' },
  description: { en: '', ar: '' },
  slug: '',
  sku: '',
  category_id: '',
  brand_id: '',
  tags: [],
  price: '',
  compare_at_price: '',
  stock: 0,
  track_inventory: true,
  status: 'draft',
  is_featured: false,
  image: '',
  variable: false,
  variants: [],
};

function ProductEditor({ product, categories, brands = [], tags = [], onClose, onSaved }) {
  const { t } = useTranslation();
  const [form, setForm] = useState(
    product
      ? {
          ...emptyProduct,
          ...product,
          name: product.name || { en: '', ar: '' },
          description: product.description || { en: '', ar: '' },
          category_id: product.category_id || '',
          brand_id: product.brand_id || '',
          tags: product.tags?.map((tag) => tag.id) || [],
          image: product.images?.[0]?.url || '',
          variable: Boolean(product.variants?.length),
          variants:
            product.variants?.map((variant) => ({ ...variant, attributes: variant.attributes || {} })) || [],
        }
      : emptyProduct,
  );
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const setTranslation = (key, language, value) =>
    setForm((current) => ({ ...current, [key]: { ...current[key], [language]: value } }));
  const setVariant = (index, key, value) =>
    setForm((current) => ({
      ...current,
      variants: current.variants.map((variant, i) => (i === index ? { ...variant, [key]: value } : variant)),
    }));
  const addVariant = () =>
    set('variants', [
      ...form.variants,
      {
        name: { en: '', ar: '' },
        sku: '',
        price: form.price || '',
        compare_at_price: '',
        stock: 0,
        attributes: {},
        is_active: true,
      },
    ]);
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    const payload = {
      name: form.name,
      description: form.description,
      slug: form.slug,
      sku: form.sku || null,
      category_id: form.category_id || null,
      brand_id: form.brand_id || null,
      tags: form.tags,
      price: Number(form.price),
      compare_at_price: form.compare_at_price ? Number(form.compare_at_price) : null,
      stock: form.variable ? 0 : Number(form.stock),
      track_inventory: true,
      status: form.status,
      is_featured: Boolean(form.is_featured),
      images: form.image ? [{ url: form.image, alt: form.name }] : [],
      attributes: {},
    };
    try {
      const response = product
        ? await api.put(`/admin/products/${product.id}`, payload)
        : await api.post('/admin/products', payload);
      const saved = response.data.data;
      if (form.variable) {
        const variants = form.variants.map((variant) => ({
          id: variant.id,
          name: variant.name,
          sku: variant.sku,
          price: Number(variant.price),
          compare_at_price: variant.compare_at_price ? Number(variant.compare_at_price) : null,
          stock: Number(variant.stock),
          attributes: variant.attributes || {},
          is_active: variant.is_active !== false,
        }));
        await api.post(`/admin/products/${saved.id}/variants`, { variants });
      } else if (product?.variants?.length) {
        await api.delete(`/admin/products/${saved.id}/variants`);
      }
      onSaved();
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        className="editor-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-editor-title"
      >
        <div className="editor-modal__heading">
          <div>
            <p className="eyebrow">CATALOG MANAGEMENT</p>
            <h2 id="product-editor-title">{product ? 'Edit product' : t('addProduct')}</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label={t('close')}>
            <X size={19} />
          </button>
        </div>
        <form onSubmit={submit} className="editor-form">
          <div className="form-grid">
            <label>
              Product name · English
              <input
                required
                maxLength="160"
                value={form.name.en}
                onChange={(e) => setTranslation('name', 'en', e.target.value)}
              />
            </label>
            <label>
              اسم المنتج · العربية
              <input
                required
                maxLength="160"
                dir="rtl"
                value={form.name.ar}
                onChange={(e) => setTranslation('name', 'ar', e.target.value)}
              />
            </label>
            <label>
              URL slug
              <input
                required
                maxLength="180"
                pattern="[A-Za-z0-9_-]+"
                value={form.slug}
                onChange={(e) => set('slug', e.target.value)}
              />
            </label>
            <label>
              SKU
              <input maxLength="80" value={form.sku || ''} onChange={(e) => set('sku', e.target.value)} />
            </label>
            <label>
              Category
              <select value={form.category_id} onChange={(e) => set('category_id', e.target.value)}>
                <option value="">No category</option>
                {categories.map((category) => (
                  <option value={category.id} key={category.id}>
                    {localize(category.name, 'en')}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Brand
              <select value={form.brand_id} onChange={(e) => set('brand_id', e.target.value)}>
                <option value="">No brand</option>
                {brands.map((brand) => (
                  <option value={brand.id} key={brand.id}>
                    {localize(brand.name, 'en')}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-grid__full">
              Tags
              <select
                multiple
                value={form.tags.map(String)}
                onChange={(e) =>
                  set(
                    'tags',
                    Array.from(e.target.selectedOptions, (option) => Number(option.value)),
                  )
                }
              >
                {tags.map((tag) => (
                  <option value={tag.id} key={tag.id}>
                    {localize(tag.name, 'en')}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Product type
              <select
                value={form.variable ? 'variable' : 'simple'}
                onChange={(e) => set('variable', e.target.value === 'variable')}
              >
                <option value="simple">Simple product</option>
                <option value="variable">Product with options</option>
              </select>
            </label>
            <label>
              Price
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => set('price', e.target.value)}
              />
            </label>
            <label>
              Compare at price
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.compare_at_price || ''}
                onChange={(e) => set('compare_at_price', e.target.value)}
              />
            </label>
            {!form.variable && (
              <label>
                Stock quantity
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={(e) => set('stock', e.target.value)}
                />
              </label>
            )}
            <label>
              Status
              <select value={form.status} onChange={(e) => set('status', e.target.value)}>
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </label>
            <label className="form-grid__full">
              Image URL
              <input
                type="url"
                placeholder="https://… or /storage/…"
                value={form.image}
                onChange={(e) => set('image', e.target.value)}
              />
            </label>
            <label className="form-grid__full">
              Description · English
              <textarea
                rows="3"
                value={form.description.en}
                onChange={(e) => setTranslation('description', 'en', e.target.value)}
              />
            </label>
            <label className="form-grid__full">
              الوصف · العربية
              <textarea
                dir="rtl"
                rows="3"
                value={form.description.ar}
                onChange={(e) => setTranslation('description', 'ar', e.target.value)}
              />
            </label>
          </div>
          {form.variable && (
            <div className="variant-editor">
              <div className="variant-editor__heading">
                <div>
                  <h3>Product options</h3>
                  <p>Set a price and inventory for each option.</p>
                </div>
                <button type="button" className="button button--outline button--small" onClick={addVariant}>
                  <Plus size={15} />
                  Add option
                </button>
              </div>
              {form.variants.map((variant, index) => (
                <div className="variant-row" key={variant.id || index}>
                  <label>
                    Option name
                    <input
                      required
                      value={variant.name.en}
                      onChange={(e) => setVariant(index, 'name', { ...variant.name, en: e.target.value })}
                    />
                  </label>
                  <label>
                    اسم الخيار
                    <input
                      required
                      dir="rtl"
                      value={variant.name.ar}
                      onChange={(e) => setVariant(index, 'name', { ...variant.name, ar: e.target.value })}
                    />
                  </label>
                  <label>
                    SKU
                    <input
                      required
                      value={variant.sku}
                      onChange={(e) => setVariant(index, 'sku', e.target.value)}
                    />
                  </label>
                  <label>
                    Price
                    <input
                      required
                      type="number"
                      min="0"
                      step="0.01"
                      value={variant.price}
                      onChange={(e) => setVariant(index, 'price', e.target.value)}
                    />
                  </label>
                  <label>
                    Stock
                    <input
                      required
                      type="number"
                      min="0"
                      value={variant.stock}
                      onChange={(e) => setVariant(index, 'stock', e.target.value)}
                    />
                  </label>
                  <button
                    className="icon-button"
                    type="button"
                    aria-label="Remove option"
                    disabled={form.variants.length === 1}
                    onClick={() =>
                      set(
                        'variants',
                        form.variants.filter((_, i) => i !== index),
                      )
                    }
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <div className="editor-modal__actions">
            <button type="button" className="button button--outline" onClick={onClose}>
              {t('cancel')}
            </button>
            <button className="button button--dark" disabled={busy}>
              {busy ? <LoaderCircle size={17} className="spin" /> : <Check size={17} />} {t('saveProduct')}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export function ProductsAdminPage() {
  const { t, i18n } = useTranslation();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editor, setEditor] = useState(null);
  const [error, setError] = useState('');
  const load = async () => {
    setLoading(true);
    try {
      const [p, c, b, tg] = await Promise.all([
        api.get('/admin/products?per_page=100'),
        api.get('/admin/categories'),
        api.get('/admin/brands'),
        api.get('/admin/tags'),
      ]);
      setProducts(p.data.data);
      setCategories(c.data.data);
      setBrands(b.data.data);
      setTags(tg.data.data);
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const remove = async (product) => {
    if (!window.confirm(`Delete ${localize(product.name, i18n.language)}?`)) return;
    try {
      await api.delete(`/admin/products/${product.id}`);
      load();
    } catch (caught) {
      setError(messageFrom(caught));
    }
  };
  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <p className="eyebrow">CATALOG · PRODUCTS</p>
          <h1>{t('manageProducts')}</h1>
          <p className="muted">Keep your product range, pricing and stock up to date.</p>
        </div>
        <button className="button button--dark" onClick={() => setEditor({ product: null })}>
          <Plus size={17} />
          {t('addProduct')}
        </button>
      </div>
      {error && <div className="notice notice--error">{error}</div>}
      {loading ? (
        <Busy />
      ) : products.length ? (
        <section className="admin-panel table-panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="table-product">
                        <span className="table-product__image">
                          {product.images?.[0]?.url ? (
                            <img src={imageUrl(product.images[0].url)} alt="" />
                          ) : (
                            <Package size={17} />
                          )}
                        </span>
                        <span>
                          <strong>{localize(product.name, i18n.language)}</strong>
                          <small>{localize(product.category?.name, i18n.language) || 'Uncategorized'}</small>
                        </span>
                      </div>
                    </td>
                    <td>{product.sku || '—'}</td>
                    <td>{Number(product.price).toFixed(2)}</td>
                    <td>
                      {product.variants?.length
                        ? `${product.variants.reduce((sum, item) => sum + item.stock, 0)} across options`
                        : product.track_inventory
                          ? product.stock
                          : '∞'}
                    </td>
                    <td>
                      <span className={`status-pill status-pill--${product.status}`}>{product.status}</span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button className="text-button" onClick={() => setEditor({ product })}>
                          {t('edit')}
                        </button>
                        <button className="text-button text-button--danger" onClick={() => remove(product)}>
                          {t('delete')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <div className="admin-panel">
          <div className="chart-empty">Your catalog is empty. Add the first product to start.</div>
        </div>
      )}
      {editor && (
        <ProductEditor
          product={editor.product}
          categories={categories}
          brands={brands}
          tags={tags}
          onClose={() => setEditor(null)}
          onSaved={() => {
            setEditor(null);
            load();
          }}
        />
      )}
    </div>
  );
}

export function OrdersAdminPage() {
  const { t, i18n } = useTranslation();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/orders?per_page=100${filter ? `&status=${filter}` : ''}`);
      setOrders(data.data);
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setLoading(false);
    }
  }, [filter]);
  useEffect(() => {
    load();
  }, [load]);
  const changeStatus = async (order, status) => {
    try {
      await api.put(`/admin/orders/${order.id}/status`, { status });
      load();
    } catch (caught) {
      setError(messageFrom(caught));
    }
  };
  const printInvoice = async (order) => {
    try {
      const { data } = await api.get(`/admin/orders/${order.id}/invoice`);
      const invoice = data.data;
      const text = `${invoice.order_number}\n${invoice.customer_name}\n${invoice.customer_phone}\n${invoice.total}`;
      const win = window.open('', '_blank', 'width=600,height=700');
      if (!win) return;
      win.document.write(
        `<pre style="font:16px/1.8 Arial;padding:40px">${text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])}</pre>`,
      );
      win.document.close();
      win.print();
    } catch (caught) {
      setError(messageFrom(caught));
    }
  };
  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <p className="eyebrow">COMMERCE · FULFILLMENT</p>
          <h1>{t('orders')}</h1>
          <p className="muted">Confirm, prepare and follow customer orders.</p>
        </div>
        <a
          className="button button--outline"
          href={`${apiRoot}/admin/orders-export`}
          onClick={(event) => {
            event.preventDefault();
            api
              .get('/admin/orders-export', { responseType: 'blob' })
              .then(({ data }) => {
                const url = URL.createObjectURL(data);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'orders.csv';
                a.click();
                URL.revokeObjectURL(url);
              })
              .catch((caught) => setError(messageFrom(caught)));
          }}
        >
          Export CSV <ArrowUpRight size={16} />
        </a>
      </div>
      {error && <div className="notice notice--error">{error}</div>}
      <section className="admin-panel table-panel">
        <div className="panel-heading">
          <div>
            <h2>All orders</h2>
            <p>Personal details are available to administrators only.</p>
          </div>
          <select
            className="compact-select"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="">All statuses</option>
            {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'].map(
              (status) => (
                <option value={status} key={status}>
                  {t(status)}
                </option>
              ),
            )}
          </select>
        </div>
        {loading ? (
          <Busy />
        ) : orders.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Placed</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.order_number}</strong>
                      <small className="table-sub">{order.items?.length} line items</small>
                    </td>
                    <td>
                      {order.customer_name}
                      <small className="table-sub">{order.customer_phone}</small>
                    </td>
                    <td>{new Date(order.placed_at).toLocaleDateString(i18n.language)}</td>
                    <td>
                      {new Intl.NumberFormat(i18n.language, { style: 'currency', currency: 'USD' }).format(
                        order.total,
                      )}
                    </td>
                    <td>
                      <span className={`status-pill status-pill--${order.status}`}>{t(order.status)}</span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <select
                          className="compact-select"
                          value={order.status}
                          onChange={(event) => changeStatus(order, event.target.value)}
                          aria-label={`Update ${order.order_number} status`}
                        >
                          {[
                            'pending',
                            'confirmed',
                            'processing',
                            'shipped',
                            'delivered',
                            'cancelled',
                            'returned',
                          ].map((status) => (
                            <option value={status} key={status}>
                              {t(status)}
                            </option>
                          ))}
                        </select>
                        <button className="text-button" onClick={() => printInvoice(order)}>
                          Invoice
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="chart-empty">No orders match this filter.</div>
        )}
      </section>
    </div>
  );
}

function CategoryForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(
    initial || {
      name: { en: '', ar: '' },
      slug: '',
      description: { en: '', ar: '' },
      is_active: true,
      sort_order: 0,
    },
  );
  const [error, setError] = useState('');
  const submit = async (event) => {
    event.preventDefault();
    try {
      await onSave(form);
    } catch (caught) {
      setError(messageFrom(caught));
    }
  };
  return (
    <form className="inline-editor" onSubmit={submit}>
      <div className="form-grid">
        <label>
          Name · English
          <input
            required
            value={form.name.en}
            onChange={(e) => setForm({ ...form, name: { ...form.name, en: e.target.value } })}
          />
        </label>
        <label>
          الاسم · العربية
          <input
            required
            dir="rtl"
            value={form.name.ar}
            onChange={(e) => setForm({ ...form, name: { ...form.name, ar: e.target.value } })}
          />
        </label>
        <label>
          Slug
          <input required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
        </label>
        <label>
          Sort order
          <input
            type="number"
            min="0"
            value={form.sort_order || 0}
            onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
          />
        </label>
      </div>
      {error && <div className="form-error">{error}</div>}
      <div className="editor-modal__actions">
        <button type="button" className="button button--outline" onClick={onCancel}>
          Cancel
        </button>
        <button className="button button--dark">Save category</button>
      </div>
    </form>
  );
}

export function CategoriesAdminPage() {
  const { t, i18n } = useTranslation();
  const [categories, setCategories] = useState([]);
  const [edit, setEdit] = useState(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const load = () =>
    api
      .get('/admin/categories')
      .then(({ data }) => setCategories(data.data))
      .catch((caught) => setError(messageFrom(caught)));
  useEffect(() => {
    load();
  }, []);
  const save = async (form) => {
    if (edit) await api.put(`/admin/categories/${edit.id}`, form);
    else await api.post('/admin/categories', form);
    setEdit(null);
    setCreating(false);
    load();
  };
  const remove = async (category) => {
    if (window.confirm(`Delete ${localize(category.name, i18n.language)}?`)) {
      try {
        await api.delete(`/admin/categories/${category.id}`);
        load();
      } catch (caught) {
        setError(messageFrom(caught));
      }
    }
  };
  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <p className="eyebrow">CATALOG · ORGANIZATION</p>
          <h1>{t('categoriesAdmin')}</h1>
          <p className="muted">Organize products in bilingual collections.</p>
        </div>
        <button className="button button--dark" onClick={() => setCreating(true)}>
          <Plus size={16} />
          Add category
        </button>
      </div>
      {error && <div className="notice notice--error">{error}</div>}
      {(creating || edit) && (
        <div className="admin-panel">
          <CategoryForm
            key={edit?.id || 'new'}
            initial={edit}
            onSave={save}
            onCancel={() => {
              setCreating(false);
              setEdit(null);
            }}
          />
        </div>
      )}
      <section className="admin-panel table-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th>Products</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td>
                    <strong>{localize(category.name, i18n.language)}</strong>
                    {category.children?.length > 0 && (
                      <small className="table-sub">{category.children.length} subcategories</small>
                    )}
                  </td>
                  <td>{category.slug}</td>
                  <td>—</td>
                  <td>{category.is_active ? 'Active' : 'Hidden'}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="text-button"
                        onClick={() => {
                          setEdit(category);
                          setCreating(false);
                        }}
                      >
                        {t('edit')}
                      </button>
                      <button className="text-button text-button--danger" onClick={() => remove(category)}>
                        {t('delete')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!categories.length && <div className="chart-empty">No categories added yet.</div>}
        </div>
      </section>
    </div>
  );
}

export function BrandsTagsAdminPage() {
  const { t, i18n } = useTranslation();
  const [kind, setKind] = useState('brands');
  const [rows, setRows] = useState([]);
  const [editor, setEditor] = useState(null);
  const [error, setError] = useState('');
  const endpoint = kind === 'brands' ? '/admin/brands' : '/admin/tags';
  const load = useCallback(async () => {
    try {
      const { data } = await api.get(endpoint);
      setRows(data.data);
    } catch (caught) {
      setError(messageFrom(caught));
    }
  }, [endpoint]);
  useEffect(() => {
    load();
  }, [load]);
  const save = async (event) => {
    event.preventDefault();
    setError('');
    try {
      if (editor.id) await api.put(`${endpoint}/${editor.id}`, editor);
      else await api.post(endpoint, editor);
      setEditor(null);
      load();
    } catch (caught) {
      setError(messageFrom(caught));
    }
  };
  const remove = async (row) => {
    if (!window.confirm(`Delete ${localize(row.name, i18n.language)}?`)) return;
    try {
      await api.delete(`${endpoint}/${row.id}`);
      load();
    } catch (caught) {
      setError(messageFrom(caught));
    }
  };
  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <p className="eyebrow">CATALOG · ORGANIZATION</p>
          <h1>{t('brandsTags')}</h1>
          <p className="muted">Manage bilingual brands and product tags.</p>
        </div>
        <button
          className="button button--dark"
          onClick={() => setEditor({ name: { en: '', ar: '' }, slug: '', is_active: true })}
        >
          <Plus size={17} />
          Add {kind === 'brands' ? 'brand' : 'tag'}
        </button>
      </div>
      <div className="catalog-tabs">
        <button
          className={kind === 'brands' ? 'is-active' : ''}
          onClick={() => {
            setKind('brands');
            setEditor(null);
          }}
        >
          Brands
        </button>
        <button
          className={kind === 'tags' ? 'is-active' : ''}
          onClick={() => {
            setKind('tags');
            setEditor(null);
          }}
        >
          Tags
        </button>
      </div>
      {error && <div className="notice notice--error">{error}</div>}
      {editor && (
        <section className="admin-panel">
          <form className="inline-editor" onSubmit={save}>
            <div className="form-grid">
              <label>
                Name · English
                <input
                  required
                  value={editor.name.en}
                  onChange={(e) => setEditor({ ...editor, name: { ...editor.name, en: e.target.value } })}
                />
              </label>
              <label>
                الاسم · العربية
                <input
                  required
                  dir="rtl"
                  value={editor.name.ar}
                  onChange={(e) => setEditor({ ...editor, name: { ...editor.name, ar: e.target.value } })}
                />
              </label>
              <label>
                Slug
                <input
                  required
                  value={editor.slug}
                  onChange={(e) => setEditor({ ...editor, slug: e.target.value })}
                />
              </label>
              {kind === 'brands' && (
                <label>
                  Logo path or URL
                  <input
                    value={editor.logo_path || ''}
                    onChange={(e) => setEditor({ ...editor, logo_path: e.target.value })}
                  />
                </label>
              )}
            </div>
            <div className="editor-modal__actions">
              <button type="button" className="button button--outline" onClick={() => setEditor(null)}>
                {t('cancel')}
              </button>
              <button className="button button--dark">Save {kind === 'brands' ? 'brand' : 'tag'}</button>
            </div>
          </form>
        </section>
      )}
      <section className="admin-panel table-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Slug</th>
                {kind === 'brands' && <th>State</th>}
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{localize(row.name, i18n.language)}</strong>
                  </td>
                  <td>{row.slug}</td>
                  {kind === 'brands' && <td>{row.is_active ? 'Active' : 'Hidden'}</td>}
                  <td>
                    <div className="row-actions">
                      <button className="text-button" onClick={() => setEditor({ ...row })}>
                        {t('edit')}
                      </button>
                      <button className="text-button text-button--danger" onClick={() => remove(row)}>
                        {t('delete')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <div className="chart-empty">No {kind} created yet.</div>}
        </div>
      </section>
    </div>
  );
}

export function SettingsAdminPage() {
  const { t } = useTranslation();
  const { refresh } = useStore();
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api
      .get('/admin/settings')
      .then(({ data }) => setSettings(data.data))
      .catch((caught) => setError(messageFrom(caught)));
  }, []);
  const setNested = (path, value) =>
    setSettings((current) => {
      const next = structuredClone(current);
      const keys = path.split('.');
      let pointer = next;
      for (const key of keys.slice(0, -1)) pointer[key] ??= {};
      pointer[keys.at(-1)] = value;
      return next;
    });
  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const { data } = await api.put('/admin/settings', { settings });
      setSettings(data.data);
      setMessage(t('saveSuccess'));
      await refresh();
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setBusy(false);
    }
  };
  if (!settings) return error ? <div className="notice notice--error">{error}</div> : <Busy />;
  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <p className="eyebrow">STORE IDENTITY</p>
          <h1>{t('settings')}</h1>
          <p className="muted">Customize the storefront identity and customer-facing information.</p>
        </div>
      </div>
      <form onSubmit={save} className="settings-layout">
        <section className="admin-panel settings-panel">
          <div className="panel-heading">
            <div>
              <h2>Store information</h2>
              <p>Your name and description appear across the storefront.</p>
            </div>
            <Store size={19} />
          </div>
          <div className="form-grid">
            <label>
              Store name · English
              <input
                required
                value={settings.store?.name?.en || ''}
                onChange={(e) => setNested('store.name.en', e.target.value)}
              />
            </label>
            <label>
              اسم المتجر · العربية
              <input
                required
                dir="rtl"
                value={settings.store?.name?.ar || ''}
                onChange={(e) => setNested('store.name.ar', e.target.value)}
              />
            </label>
            <label>
              Description · English
              <textarea
                rows="3"
                value={settings.store?.description?.en || ''}
                onChange={(e) => setNested('store.description.en', e.target.value)}
              />
            </label>
            <label>
              الوصف · العربية
              <textarea
                dir="rtl"
                rows="3"
                value={settings.store?.description?.ar || ''}
                onChange={(e) => setNested('store.description.ar', e.target.value)}
              />
            </label>
          </div>
        </section>
        <section className="admin-panel settings-panel">
          <div className="panel-heading">
            <div>
              <h2>{t('colors')}</h2>
              <p>Validated theme tokens are applied without custom CSS.</p>
            </div>
            <Activity size={19} />
          </div>
          <div className="color-fields">
            {[
              ['primary_color', 'Primary'],
              ['secondary_color', 'Secondary'],
              ['accent_color', 'Accent'],
              ['background_color', 'Background'],
            ].map(([key, label]) => (
              <label key={key}>
                <span>{label}</span>
                <div>
                  <input
                    type="color"
                    value={settings.branding?.[key] || '#18392B'}
                    onChange={(e) => setNested(`branding.${key}`, e.target.value)}
                  />
                  <input
                    className="color-value"
                    value={settings.branding?.[key] || ''}
                    onChange={(e) => setNested(`branding.${key}`, e.target.value)}
                    pattern="#[0-9a-fA-F]{6}"
                  />
                </div>
              </label>
            ))}
          </div>
          <div className="form-grid">
            <label>
              Arabic font
              <select
                value={settings.branding?.arabic_font || 'Cairo'}
                onChange={(e) => setNested('branding.arabic_font', e.target.value)}
              >
                <option>Cairo</option>
                <option>Noto Sans Arabic</option>
                <option>Arial</option>
                <option>System UI</option>
              </select>
            </label>
            <label>
              English font
              <select
                value={settings.branding?.english_font || 'Inter'}
                onChange={(e) => setNested('branding.english_font', e.target.value)}
              >
                <option>Inter</option>
                <option>Lato</option>
                <option>Arial</option>
                <option>System UI</option>
                <option>Georgia</option>
              </select>
            </label>
          </div>
        </section>
        <section className="admin-panel settings-panel">
          <div className="panel-heading">
            <div>
              <h2>Contact and currency</h2>
              <p>How customers can reach you and how prices are displayed.</p>
            </div>
            <ShoppingBag size={19} />
          </div>
          <div className="form-grid">
            <label>
              Phone
              <input
                value={settings.contact?.phone || ''}
                onChange={(e) => setNested('contact.phone', e.target.value)}
              />
            </label>
            <label>
              WhatsApp
              <input
                value={settings.contact?.whatsapp || ''}
                onChange={(e) => setNested('contact.whatsapp', e.target.value)}
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={settings.contact?.email || ''}
                onChange={(e) => setNested('contact.email', e.target.value)}
              />
            </label>
            <label>
              {t('currency')}
              <select
                value={settings.currency || 'USD'}
                onChange={(e) => setNested('currency', e.target.value)}
              >
                {['USD', 'JOD', 'ILS', 'EUR', 'GBP', 'SAR', 'AED', 'EGP'].map((code) => (
                  <option key={code}>{code}</option>
                ))}
              </select>
            </label>
            <label>
              Address · English
              <input
                value={settings.contact?.address?.en || ''}
                onChange={(e) => setNested('contact.address.en', e.target.value)}
              />
            </label>
            <label>
              العنوان · العربية
              <input
                dir="rtl"
                value={settings.contact?.address?.ar || ''}
                onChange={(e) => setNested('contact.address.ar', e.target.value)}
              />
            </label>
            <label className="form-grid__full">
              Announcement · English
              <input
                maxLength="300"
                value={settings.navigation?.announcement?.en || ''}
                onChange={(e) => setNested('navigation.announcement.en', e.target.value)}
              />
            </label>
            <label className="form-grid__full">
              الشريط الإعلاني · العربية
              <input
                dir="rtl"
                maxLength="300"
                value={settings.navigation?.announcement?.ar || ''}
                onChange={(e) => setNested('navigation.announcement.ar', e.target.value)}
              />
            </label>
          </div>
        </section>
        {error && <div className="notice notice--error">{error}</div>}
        {message && <div className="notice notice--success">{message}</div>}
        <div className="settings-actions">
          <button className="button button--dark" disabled={busy}>
            {busy ? <LoaderCircle size={17} className="spin" /> : <Check size={17} />} {t('save')}
          </button>
        </div>
      </form>
    </div>
  );
}

export function PasswordAdminPage() {
  const { t } = useTranslation();
  const [form, setForm] = useState({ current_password: '', password: '', password_confirmation: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      await api.put('/admin/password', form);
      setForm({ current_password: '', password: '', password_confirmation: '' });
      setMessage('Password changed successfully.');
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <p className="eyebrow">ACCOUNT SECURITY</p>
          <h1>{t('passwordSettings')}</h1>
          <p className="muted">Change the password used to access your store administration.</p>
        </div>
      </div>
      <section className="admin-panel password-panel">
        <div className="panel-heading">
          <div>
            <h2>Update password</h2>
            <p>Use at least 12 characters and avoid reusing a password.</p>
          </div>
          <ShieldCheck size={19} />
        </div>
        <form className="stack-form" onSubmit={submit}>
          <label>
            Current password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={form.current_password}
              onChange={(event) => setForm({ ...form, current_password: event.target.value })}
            />
          </label>
          <label>
            New password
            <input
              type="password"
              autoComplete="new-password"
              minLength="12"
              required
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
          </label>
          <label>
            Confirm new password
            <input
              type="password"
              autoComplete="new-password"
              minLength="12"
              required
              value={form.password_confirmation}
              onChange={(event) => setForm({ ...form, password_confirmation: event.target.value })}
            />
          </label>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          {message && <div className="notice notice--success">{message}</div>}
          <button className="button button--dark" disabled={busy}>
            {busy ? <LoaderCircle size={17} className="spin" /> : <Check size={17} />} Change password
          </button>
        </form>
      </section>
    </div>
  );
}

function SortableSection({ section, onToggle, onDelete, locale }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
  });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`builder-row ${isDragging ? 'is-dragging' : ''}`}
    >
      <button className="builder-row__handle" {...attributes} {...listeners} aria-label="Reorder section">
        <GripVertical size={18} />
      </button>
      <span className="builder-row__type">{section.type.replaceAll('_', ' ')}</span>
      <span className="builder-row__title">
        {localize(section.title, locale) || localize(section.content?.headline, locale) || 'Untitled section'}
      </span>
      <button
        className={`toggle-switch ${section.is_active ? 'is-on' : ''}`}
        type="button"
        onClick={() => onToggle(section)}
        aria-label={section.is_active ? 'Hide section' : 'Show section'}
      >
        <i />
      </button>
      <button className="text-button text-button--danger" onClick={() => onDelete(section)}>
        Remove
      </button>
    </div>
  );
}

export function HomepageAdminPage() {
  const { t, i18n } = useTranslation();
  const [sections, setSections] = useState([]);
  const [form, setForm] = useState(false);
  const [error, setError] = useState('');
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const load = () =>
    api
      .get('/admin/homepage-sections')
      .then(({ data }) => setSections(data.data))
      .catch((caught) => setError(messageFrom(caught)));
  useEffect(() => {
    load();
  }, []);
  const dragEnd = async ({ active, over }) => {
    if (!over || active.id === over.id) return;
    const next = arrayMove(
      sections,
      sections.findIndex((item) => item.id === active.id),
      sections.findIndex((item) => item.id === over.id),
    );
    setSections(next);
    try {
      await api.put('/admin/homepage-sections/reorder', { ids: next.map((item) => item.id) });
    } catch (caught) {
      setError(messageFrom(caught));
      load();
    }
  };
  const toggle = async (section) => {
    try {
      await api.put(`/admin/homepage-sections/${section.id}`, {
        type: section.type,
        title: section.title,
        content: section.content,
        is_active: !section.is_active,
        sort_order: section.sort_order,
      });
      load();
    } catch (caught) {
      setError(messageFrom(caught));
    }
  };
  const remove = async (section) => {
    if (window.confirm('Remove this section from the homepage?')) {
      try {
        await api.delete(`/admin/homepage-sections/${section.id}`);
        load();
      } catch (caught) {
        setError(messageFrom(caught));
      }
    }
  };
  const add = async (event) => {
    event.preventDefault();
    try {
      await api.post('/admin/homepage-sections', {
        type: form.type,
        title: { en: form.title_en, ar: form.title_ar },
        content: {
          headline: { en: form.headline_en, ar: form.headline_ar },
          body: { en: form.body_en, ar: form.body_ar },
        },
        is_active: true,
        sort_order: sections.length,
      });
      setForm(false);
      load();
    } catch (caught) {
      setError(messageFrom(caught));
    }
  };
  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <p className="eyebrow">STOREFRONT · CONTENT</p>
          <h1>{t('homepage')}</h1>
          <p className="muted">Arrange homepage sections and control what customers see.</p>
        </div>
        <button className="button button--dark" onClick={() => setForm((value) => !value)}>
          <Plus size={17} />
          {t('addSection')}
        </button>
      </div>
      {error && <div className="notice notice--error">{error}</div>}
      {form && (
        <section className="admin-panel">
          <form className="inline-editor" onSubmit={add}>
            <div className="form-grid">
              <label>
                {t('sectionType')}
                <select
                  value={form.type || 'hero'}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  {[
                    'hero',
                    'categories',
                    'featured_products',
                    'new_arrivals',
                    'best_sellers',
                    'discounts',
                    'brands',
                    'promotion',
                    'features',
                  ].map((type) => (
                    <option key={type} value={type}>
                      {type.replaceAll('_', ' ')}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t('sectionTitle')} · EN
                <input
                  required
                  value={form.title_en || ''}
                  onChange={(e) => setForm({ ...form, title_en: e.target.value })}
                />
              </label>
              <label>
                {t('sectionTitle')} · AR
                <input
                  required
                  dir="rtl"
                  value={form.title_ar || ''}
                  onChange={(e) => setForm({ ...form, title_ar: e.target.value })}
                />
              </label>
              <label>
                Headline · EN
                <input
                  value={form.headline_en || ''}
                  onChange={(e) => setForm({ ...form, headline_en: e.target.value })}
                />
              </label>
              <label>
                Headline · AR
                <input
                  dir="rtl"
                  value={form.headline_ar || ''}
                  onChange={(e) => setForm({ ...form, headline_ar: e.target.value })}
                />
              </label>
              <label className="form-grid__full">
                Body · EN
                <textarea
                  rows="2"
                  value={form.body_en || ''}
                  onChange={(e) => setForm({ ...form, body_en: e.target.value })}
                />
              </label>
              <label className="form-grid__full">
                Body · AR
                <textarea
                  dir="rtl"
                  rows="2"
                  value={form.body_ar || ''}
                  onChange={(e) => setForm({ ...form, body_ar: e.target.value })}
                />
              </label>
            </div>
            <div className="editor-modal__actions">
              <button type="button" className="button button--outline" onClick={() => setForm(false)}>
                Cancel
              </button>
              <button className="button button--dark">Add section</button>
            </div>
          </form>
        </section>
      )}
      <section className="admin-panel builder-panel">
        <div className="panel-heading">
          <div>
            <h2>Homepage flow</h2>
            <p>Drag to reorder. Use keyboard arrows when a section handle is focused.</p>
          </div>
          <Store size={18} />
        </div>
        {sections.length ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={dragEnd}>
            <SortableContext
              items={sections.map((section) => section.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="builder-list">
                {sections.map((section) => (
                  <SortableSection
                    key={section.id}
                    section={section}
                    locale={i18n.language}
                    onToggle={toggle}
                    onDelete={remove}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="chart-empty">
            Your homepage is empty. Add a hero, product collection or feature section.
          </div>
        )}
      </section>
    </div>
  );
}

export function ShippingAdminPage() {
  const { t, i18n } = useTranslation();
  const [zones, setZones] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState(null);
  const load = () =>
    api
      .get('/admin/shipping-zones')
      .then(({ data }) => setZones(data.data))
      .catch((caught) => setError(messageFrom(caught)));
  useEffect(() => {
    load();
  }, []);
  const start = (zone = null) =>
    setForm(
      zone
        ? { ...zone }
        : {
            name: { en: '', ar: '' },
            region_code: '',
            fee: '0',
            free_shipping_threshold: '',
            is_active: true,
          },
    );
  const save = async (event) => {
    event.preventDefault();
    try {
      const payload = {
        ...form,
        fee: Number(form.fee),
        free_shipping_threshold:
          form.free_shipping_threshold === '' ? null : Number(form.free_shipping_threshold),
      };
      if (form.id) await api.put(`/admin/shipping-zones/${form.id}`, payload);
      else await api.post('/admin/shipping-zones', payload);
      setForm(null);
      load();
    } catch (caught) {
      setError(messageFrom(caught));
    }
  };
  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <p className="eyebrow">DELIVERY · RATES</p>
          <h1>{t('shippingZones')}</h1>
          <p className="muted">Set delivery charges and free delivery thresholds.</p>
        </div>
        <button className="button button--dark" onClick={() => start()}>
          <Plus size={17} />
          Add delivery area
        </button>
      </div>
      {error && <div className="notice notice--error">{error}</div>}
      {form && (
        <section className="admin-panel">
          <form className="inline-editor" onSubmit={save}>
            <div className="form-grid">
              <label>
                Zone name · EN
                <input
                  required
                  value={form.name.en}
                  onChange={(e) => setForm({ ...form, name: { ...form.name, en: e.target.value } })}
                />
              </label>
              <label>
                اسم المنطقة · AR
                <input
                  required
                  dir="rtl"
                  value={form.name.ar}
                  onChange={(e) => setForm({ ...form, name: { ...form.name, ar: e.target.value } })}
                />
              </label>
              <label>
                Region code
                <input
                  required
                  value={form.region_code}
                  onChange={(e) => setForm({ ...form, region_code: e.target.value.toUpperCase() })}
                />
              </label>
              <label>
                Delivery fee
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={form.fee}
                  onChange={(e) => setForm({ ...form, fee: e.target.value })}
                />
              </label>
              <label>
                Free delivery over
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.free_shipping_threshold || ''}
                  onChange={(e) => setForm({ ...form, free_shipping_threshold: e.target.value })}
                />
              </label>
            </div>
            <div className="editor-modal__actions">
              <button type="button" className="button button--outline" onClick={() => setForm(null)}>
                Cancel
              </button>
              <button className="button button--dark">Save delivery area</button>
            </div>
          </form>
        </section>
      )}
      <section className="admin-panel table-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Area</th>
                <th>Code</th>
                <th>Fee</th>
                <th>Free over</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {zones.map((zone) => (
                <tr key={zone.id}>
                  <td>
                    <strong>{localize(zone.name, i18n.language)}</strong>
                  </td>
                  <td>{zone.region_code}</td>
                  <td>{zone.fee}</td>
                  <td>{zone.free_shipping_threshold || '—'}</td>
                  <td>
                    <div className="row-actions">
                      <button className="text-button" onClick={() => start(zone)}>
                        {t('edit')}
                      </button>
                      <button
                        className="text-button text-button--danger"
                        onClick={async () => {
                          if (window.confirm('Remove this delivery area?')) {
                            try {
                              await api.delete(`/admin/shipping-zones/${zone.id}`);
                              load();
                            } catch (caught) {
                              setError(messageFrom(caught));
                            }
                          }
                        }}
                      >
                        {t('delete')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!zones.length && (
            <div className="chart-empty">Create a delivery area before customers can check out.</div>
          )}
        </div>
      </section>
    </div>
  );
}

export function MediaAdminPage() {
  const { t } = useTranslation();
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const load = () =>
    api
      .get('/admin/media')
      .then(({ data }) => setFiles(data.data.data || data.data))
      .catch((caught) => setError(messageFrom(caught)));
  useEffect(() => {
    load();
  }, []);
  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const body = new FormData();
    body.append('file', file);
    setBusy(true);
    setError('');
    setProgress('Uploading image…');
    try {
      await api.post('/admin/media', body);
      setProgress('');
      load();
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setBusy(false);
      event.target.value = '';
    }
  };
  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <p className="eyebrow">STOREFRONT · ASSETS</p>
          <h1>{t('media')}</h1>
          <p className="muted">Store product and brand images in your local public media library.</p>
        </div>
        <label className="button button--dark upload-button">
          <Plus size={17} />
          {busy ? 'Uploading…' : t('upload')}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={upload}
            disabled={busy}
          />
        </label>
      </div>
      {progress && <div className="notice">{progress}</div>}
      {error && <div className="notice notice--error">{error}</div>}
      <section className="media-grid">
        {files.map((file) => (
          <article key={file.id} className="media-card">
            <div className="media-card__image">
              <img
                src={imageUrl(file.url || `/storage/${file.path}`)}
                alt={file.alt_text || file.original_name}
              />
            </div>
            <div className="media-card__meta">
              <strong>{file.original_name}</strong>
              <span>{(Number(file.size) / 1024).toFixed(0)} KB</span>
            </div>
            <button
              className="text-button text-button--danger"
              onClick={async () => {
                if (window.confirm('Delete this media file?')) {
                  try {
                    await api.delete(`/admin/media/${file.id}`);
                    load();
                  } catch (caught) {
                    setError(messageFrom(caught));
                  }
                }
              }}
            >
              {t('delete')}
            </button>
          </article>
        ))}
        {!files.length && (
          <div className="admin-panel media-empty">
            Your image library is empty. Upload a product or brand image.
          </div>
        )}
      </section>
    </div>
  );
}

export function ReturnsAdminPage() {
  const { t } = useTranslation();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const load = () =>
    api
      .get('/admin/returns')
      .then(({ data }) => setRows(data.data.data || []))
      .catch((caught) => setError(messageFrom(caught)))
      .finally(() => setLoading(false));
  useEffect(() => {
    load();
  }, []);
  const update = async (row, status) => {
    try {
      await api.put(`/admin/returns/${row.id}`, { status });
      load();
    } catch (caught) {
      setError(messageFrom(caught));
    }
  };
  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <p className="eyebrow">CUSTOMER CARE</p>
          <h1>{t('returnsManagement')}</h1>
          <p className="muted">Review guest return and exchange requests.</p>
        </div>
      </div>
      {error && <div className="notice notice--error">{error}</div>}
      <section className="admin-panel table-panel">
        {loading ? (
          <Busy />
        ) : rows.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Request</th>
                  <th>Order</th>
                  <th>Type</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <strong>{row.request_number}</strong>
                    </td>
                    <td>{row.order?.order_number}</td>
                    <td>{row.type}</td>
                    <td>{row.reason}</td>
                    <td>{row.status}</td>
                    <td>
                      <div className="row-actions">
                        {row.status === 'requested' && (
                          <>
                            <button className="text-button" onClick={() => update(row, 'approved')}>
                              Approve
                            </button>
                            <button
                              className="text-button text-button--danger"
                              onClick={() => update(row, 'rejected')}
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {row.status === 'approved' && (
                          <button className="text-button" onClick={() => update(row, 'completed')}>
                            Mark complete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="chart-empty">No customer requests yet.</div>
        )}
      </section>
    </div>
  );
}
