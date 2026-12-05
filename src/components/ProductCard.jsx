import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { imageUrl } from '../lib/api';

export function localize(value, language = 'en') {
  if (value && typeof value === 'object') return value[language] || value.en || value.ar || '';
  return value || '';
}

export function ProductCard({ product, currency = 'USD', onWishlist, wished = false }) {
  const { i18n, t } = useTranslation();
  const title = localize(product.name, i18n.language);
  const image = imageUrl(product.images?.[0]?.url || product.images?.[0]);
  const available = product.variants?.length
    ? product.variants.some((item) => item.is_active && item.stock > 0)
    : !product.track_inventory || product.stock > 0;
  const price = Number(product.price || 0);
  const oldPrice = Number(product.compare_at_price || 0);
  const formatted = new Intl.NumberFormat(i18n.language === 'ar' ? 'ar' : 'en', {
    style: 'currency',
    currency,
  }).format(price);

  return (
    <article className="product-card">
      <div className="product-card__image-wrap">
        <Link to={`/products/${product.slug}`} className="product-card__image-link" aria-label={title}>
          {image ? (
            <img
              className="product-card__image"
              src={image}
              alt={localize(product.images?.[0]?.alt, i18n.language) || title}
              loading="lazy"
            />
          ) : (
            <div className="product-placeholder">
              <span>{title.slice(0, 1)}</span>
            </div>
          )}
        </Link>
        {oldPrice > price && (
          <span className="badge badge--sale">{Math.round((1 - price / oldPrice) * 100)}% off</span>
        )}
        {onWishlist && (
          <button
            className={`icon-button wishlist-button ${wished ? 'is-active' : ''}`}
            type="button"
            onClick={() => onWishlist(product)}
            aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
            aria-pressed={wished}
          >
            <span aria-hidden="true">{wished ? '♥' : '♡'}</span>
          </button>
        )}
      </div>
      <div className="product-card__info">
        <div className="product-card__meta">
          {localize(product.category?.name, i18n.language) || 'Collection'}
          {product.brand?.name ? ` · ${localize(product.brand.name, i18n.language)}` : ''}
        </div>
        <Link to={`/products/${product.slug}`} className="product-card__title">
          {title}
        </Link>
        <div className="product-card__bottom">
          <span className="product-card__price">{formatted}</span>
          {oldPrice > price && (
            <del>
              {new Intl.NumberFormat(i18n.language, { style: 'currency', currency }).format(oldPrice)}
            </del>
          )}
          <span className="product-card__arrow">
            <ArrowUpRight size={17} aria-hidden="true" />
          </span>
        </div>
        {!available && <span className="stock-note">{t('outOfStock')}</span>}
      </div>
    </article>
  );
}
