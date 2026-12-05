import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Link, NavLink, Outlet, Route, Routes, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Heart, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext';
import { CartProvider, useCart } from './context/CartContext';
import { localize } from './components/ProductCard';

const lazyNamed = (path, name) => lazy(() => import(path).then((module) => ({ default: module[name] })));
const HomePage = lazyNamed('./pages/StorePages.jsx', 'HomePage');
const ProductsPage = lazyNamed('./pages/StorePages.jsx', 'ProductsPage');
const ProductPage = lazyNamed('./pages/StorePages.jsx', 'ProductPage');
const CartPage = lazyNamed('./pages/StorePages.jsx', 'CartPage');
const WishlistPage = lazyNamed('./pages/StorePages.jsx', 'WishlistPage');
const CheckoutPage = lazyNamed('./pages/StorePages.jsx', 'CheckoutPage');
const ConfirmationPage = lazyNamed('./pages/StorePages.jsx', 'ConfirmationPage');
const TrackPage = lazyNamed('./pages/StorePages.jsx', 'TrackPage');
const InfoPage = lazyNamed('./pages/StorePages.jsx', 'InfoPage');
const AdminLoginPage = lazyNamed('./pages/AdminPages.jsx', 'AdminLoginPage');
const ProtectedAdmin = lazyNamed('./pages/AdminPages.jsx', 'ProtectedAdmin');
const DashboardPage = lazyNamed('./pages/AdminPages.jsx', 'DashboardPage');
const ProductsAdminPage = lazyNamed('./pages/AdminPages.jsx', 'ProductsAdminPage');
const OrdersAdminPage = lazyNamed('./pages/AdminPages.jsx', 'OrdersAdminPage');
const CategoriesAdminPage = lazyNamed('./pages/AdminPages.jsx', 'CategoriesAdminPage');
const BrandsTagsAdminPage = lazyNamed('./pages/AdminPages.jsx', 'BrandsTagsAdminPage');
const SettingsAdminPage = lazyNamed('./pages/AdminPages.jsx', 'SettingsAdminPage');
const HomepageAdminPage = lazyNamed('./pages/AdminPages.jsx', 'HomepageAdminPage');
const ShippingAdminPage = lazyNamed('./pages/AdminPages.jsx', 'ShippingAdminPage');
const MediaAdminPage = lazyNamed('./pages/AdminPages.jsx', 'MediaAdminPage');
const ReturnsAdminPage = lazyNamed('./pages/AdminPages.jsx', 'ReturnsAdminPage');
const PasswordAdminPage = lazyNamed('./pages/AdminPages.jsx', 'PasswordAdminPage');

function StoreChrome() {
  const { store } = useStore();
  const { count } = useCart();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const changeLanguage = () => {
    const next = i18n.language === 'ar' ? 'en' : 'ar';
    i18n.changeLanguage(next);
    localStorage.setItem('store-locale', next);
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = next;
  };
  const search = (event) => {
    event.preventDefault();
    navigate(`/products${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
    setSearchOpen(false);
  };
  const announcement =
    localize(store?.settings?.navigation?.announcement, i18n.language) || t('announcement');
  const name = localize(store?.settings?.store?.name, i18n.language) || 'Form & Field';
  return (
    <>
      <div className="announcement-bar">
        <span>{announcement}</span>
        <span className="announcement-bar__right">
          FREE DELIVERY ON SELECT ORDERS <span>✳</span>
        </span>
      </div>
      <header className="store-header">
        <button className="icon-button menu-toggle" onClick={() => setMenuOpen(true)} aria-label={t('menu')}>
          <span />
          <span />
        </button>
        <Link to="/" className="store-brand">
          <span className="brand-mark">S</span>
          <span>
            {name}
            <small>OBJECTS FOR LIVING</small>
          </span>
        </Link>
        <nav className="store-nav" aria-label="Main navigation">
          <NavLink to="/products">{t('shop')}</NavLink>
          <NavLink to="/products?sort=newest">{t('newArrivals')}</NavLink>
          <NavLink to="/products">{t('categories')}</NavLink>
        </nav>
        <div className="store-actions">
          <button
            className="icon-button search-toggle"
            onClick={() => setSearchOpen((value) => !value)}
            aria-label={t('search')}
          >
            <Search size={19} />
          </button>
          <NavLink className="icon-button wishlist-nav" to="/wishlist" aria-label={t('wishlist')}>
            <Heart size={18} />
          </NavLink>
          <button className="language-switch" onClick={changeLanguage} aria-label="Change language">
            {i18n.language === 'ar' ? 'EN' : 'عربي'}
          </button>
          <Link className="icon-button admin-link" to="/admin/login" aria-label={t('account')}>
            <UserRound size={19} />
          </Link>
          <Link className="cart-link" to="/cart" aria-label={`${t('cart')}, ${count} items`}>
            <ShoppingBag size={18} />
            <span>{t('cart')}</span>
            <b>{count}</b>
          </Link>
        </div>
      </header>
      {searchOpen && (
        <form className="search-overlay" onSubmit={search}>
          <Search size={19} />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('search')}
            aria-label={t('search')}
          />
          <button
            className="icon-button"
            aria-label={t('close')}
            onClick={() => setSearchOpen(false)}
            type="button"
          >
            <X size={18} />
          </button>
        </form>
      )}
      {menuOpen && (
        <div className="mobile-menu-backdrop" onClick={() => setMenuOpen(false)}>
          <nav className="mobile-menu" aria-label={t('menu')} onClick={(event) => event.stopPropagation()}>
            <div className="mobile-menu__top">
              <Link to="/" className="store-brand" onClick={() => setMenuOpen(false)}>
                <span className="brand-mark">S</span>
                <span>
                  {name}
                  <small>OBJECTS FOR LIVING</small>
                </span>
              </Link>
              <button className="icon-button" onClick={() => setMenuOpen(false)} aria-label={t('close')}>
                <X size={19} />
              </button>
            </div>
            <NavLink to="/" onClick={() => setMenuOpen(false)}>
              {t('home')} <ArrowRight size={17} />
            </NavLink>
            <NavLink to="/products" onClick={() => setMenuOpen(false)}>
              {t('shop')} <ArrowRight size={17} />
            </NavLink>
            <NavLink to="/products?sort=newest" onClick={() => setMenuOpen(false)}>
              {t('newArrivals')} <ArrowRight size={17} />
            </NavLink>
            <NavLink to="/wishlist" onClick={() => setMenuOpen(false)}>
              {t('wishlist')} <Heart size={17} />
            </NavLink>
            <NavLink to="/track-order" onClick={() => setMenuOpen(false)}>
              {t('trackOrder')} <ArrowRight size={17} />
            </NavLink>
            <NavLink to="/admin/login" onClick={() => setMenuOpen(false)}>
              {t('admin')} <ArrowRight size={17} />
            </NavLink>
          </nav>
        </div>
      )}
      <Outlet />
      <footer className="store-footer">
        <div className="store-footer__main">
          <div>
            <Link to="/" className="store-brand store-brand--footer">
              <span className="brand-mark">S</span>
              <span>
                {name}
                <small>OBJECTS FOR LIVING</small>
              </span>
            </Link>
            <p className="store-footer__description">
              {localize(store?.settings?.store?.description, i18n.language) ||
                'A thoughtful collection of useful, beautiful things for everyday life.'}
            </p>
          </div>
          <div className="store-footer__links">
            <h3>{t('shop')}</h3>
            <Link to="/products">{t('allProducts')}</Link>
            <Link to="/track-order">{t('trackOrder')}</Link>
            <Link to="/pages/about-us">{t('about')}</Link>
          </div>
          <div className="store-footer__links">
            <h3>{t('help')}</h3>
            <Link to="/pages/shipping-policy">{t('shippingPolicy')}</Link>
            <Link to="/pages/return-policy">{t('returnPolicy')}</Link>
            <Link to="/pages/privacy-policy">{t('privacy')}</Link>
            <Link to="/pages/terms">{t('terms')}</Link>
          </div>
          <div className="store-footer__contact">
            <h3>{t('contact')}</h3>
            {store?.settings?.contact?.email && (
              <a href={`mailto:${store.settings.contact.email}`}>{store.settings.contact.email}</a>
            )}
            {store?.settings?.contact?.phone && (
              <a href={`tel:${store.settings.contact.phone}`}>{store.settings.contact.phone}</a>
            )}
            <Link to="/track-order">
              Order care <ArrowRight size={14} />
            </Link>
          </div>
        </div>
        <div className="store-footer__bottom">
          <span>
            © {new Date().getFullYear()} {name}
          </span>
          <span>MADE WITH CARE · BUILT TO LAST</span>
          <span>EN / AR</span>
        </div>
      </footer>
    </>
  );
}

function StoreLayout() {
  const { store } = useStore();
  const { i18n } = useTranslation();
  useEffect(() => {
    const root = document.documentElement;
    const locale = localStorage.getItem('store-locale') || i18n.language || 'en';
    root.dir = locale === 'ar' ? 'rtl' : 'ltr';
    root.lang = locale;
    const branding = store?.settings?.branding || {};
    for (const [key, property] of [
      ['primary_color', '--brand'],
      ['secondary_color', '--sand'],
      ['accent_color', '--accent'],
      ['background_color', '--paper'],
    ]) {
      const value = branding[key];
      if (/^#[0-9a-fA-F]{6}$/.test(value || '')) root.style.setProperty(property, value);
    }
    const fonts = ['Cairo', 'Noto Sans Arabic', 'Arial', 'System UI', 'Inter', 'Lato', 'Georgia'];
    if (fonts.includes(branding.arabic_font))
      root.style.setProperty('--font-arabic', `'${branding.arabic_font}', Arial, sans-serif`);
    if (fonts.includes(branding.english_font))
      root.style.setProperty('--font-english', `'${branding.english_font}', Arial, sans-serif`);
    if (store?.settings?.store?.name)
      document.title = `${localize(store.settings.store.name, locale)} — Store`;
  }, [store, i18n.language]);
  return <StoreChrome />;
}

function NotFound() {
  const { t } = useTranslation();
  return (
    <main className="page-shell">
      <div className="empty-state">
        <div className="empty-state__mark">404</div>
        <h1>{t('noProducts')}</h1>
        <Link className="button button--dark" to="/">
          {t('home')} <ArrowRight size={16} />
        </Link>
      </div>
    </main>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<StoreLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:slug" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/order-confirmation/:orderNumber" element={<ConfirmationPage />} />
        <Route path="/track-order" element={<TrackPage />} />
        <Route path="/pages/:slug" element={<InfoPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin" element={<ProtectedAdmin />}>
        <Route index element={<DashboardPage />} />
        <Route path="orders" element={<OrdersAdminPage />} />
        <Route path="products" element={<ProductsAdminPage />} />
        <Route path="categories" element={<CategoriesAdminPage />} />
        <Route path="brands" element={<BrandsTagsAdminPage />} />
        <Route path="shipping" element={<ShippingAdminPage />} />
        <Route path="homepage" element={<HomepageAdminPage />} />
        <Route path="media" element={<MediaAdminPage />} />
        <Route path="returns" element={<ReturnsAdminPage />} />
        <Route path="settings" element={<SettingsAdminPage />} />
        <Route path="password" element={<PasswordAdminPage />} />
        <Route path="*" element={<DashboardPage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <CartProvider>
        <BrowserRouter>
          <Suspense fallback={<div className="busy-page">Loading store…</div>}>
            <AppRoutes />
          </Suspense>
        </BrowserRouter>
      </CartProvider>
    </StoreProvider>
  );
}
