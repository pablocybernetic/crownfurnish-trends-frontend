import { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { PRODUCT_SITEMAP } from '../../data/products';
import type { ProductSitemapEntry } from '../../data/products';
import { formatDate } from '../../utils/helpers';

const MAX_VISIBLE = 9;
const ALL_CATEGORY = 'All';

const sortProducts = (items: readonly ProductSitemapEntry[]) =>
  [...items].sort((a, b) => a.title.localeCompare(b.title));

const PRODUCTS_BY_CATEGORY = PRODUCT_SITEMAP.reduce<Map<string, ProductSitemapEntry[]>>(
  (acc, entry) => {
    if (!acc.has(entry.category)) {
      acc.set(entry.category, []);
    }
    acc.get(entry.category)?.push(entry);
    return acc;
  },
  new Map<string, ProductSitemapEntry[]>()
);

const PublicProductShowcase = () => {
  const categories = useMemo(() => {
    const unique = Array.from(PRODUCTS_BY_CATEGORY.keys());
    return [ALL_CATEGORY, ...unique.sort((a, b) => a.localeCompare(b))];
  }, []);

  const [activeCategory, setActiveCategory] = useState<string>(ALL_CATEGORY);

  const filteredProducts = useMemo(() => {
    const base =
      activeCategory === ALL_CATEGORY
        ? PRODUCT_SITEMAP
        : PRODUCTS_BY_CATEGORY.get(activeCategory) ?? [];

    return sortProducts(base).slice(0, MAX_VISIBLE);
  }, [activeCategory]);

  const totalAvailable = useMemo(() => {
    return activeCategory === ALL_CATEGORY
      ? PRODUCT_SITEMAP.length
      : PRODUCTS_BY_CATEGORY.get(activeCategory)?.length ?? 0;
  }, [activeCategory]);

  const summaryLabel = useMemo(() => {
    if (!totalAvailable) {
      return 'Nothing to preview yet.';
    }

    if (filteredProducts.length < totalAvailable) {
      return `Showing ${filteredProducts.length} of ${totalAvailable} picks`;
    }

    return `Showing ${totalAvailable} ${totalAvailable === 1 ? 'pick' : 'picks'}`;
  }, [filteredProducts.length, totalAvailable]);

  return (
    <section className="public-products" aria-labelledby="public-products-heading">
      <header
        className="public-products__header"
        data-animate="fade-up"
        style={{ '--animate-delay': '0.08s', '--animate-duration': '0.75s' } as CSSProperties}
      >
        <h2 id="public-products-heading">CrownFurnish marketplace</h2>
        <p>
          Explore the products featured across our editorial stories—from tech-forward accessories to tactile wellness
          finds curated for the design crowd.
        </p>
      </header>

      <div
        className="public-products__filters"
        role="tablist"
        aria-label="Filter products by category"
        data-animate="fade-up"
        style={{ '--animate-delay': '0.16s', '--animate-duration': '0.7s' } as CSSProperties}
      >
        {categories.map((category) => {
          const isActive = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`public-products__chip${isActive ? ' is-active' : ''}`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          );
        })}
      </div>

      <div
        className="public-products__meta"
        data-animate="fade-up"
        style={{ '--animate-delay': '0.2s', '--animate-duration': '0.65s' } as CSSProperties}
        aria-live="polite"
      >
        {summaryLabel}
      </div>

      <div className="public-products__grid">
        {filteredProducts.map((product, index) => (
          <article
            key={product.url}
            className="public-products__card"
            data-animate="fade-up"
            style={{
              '--animate-delay': `${(index * 0.06 + 0.22).toFixed(2)}s`,
              '--animate-duration': '0.75s',
            } as CSSProperties}
          >
            <div className="public-products__media" aria-hidden="true">
              <img src={product.image} alt="" loading="lazy" />
              <span className="public-products__category">{product.category}</span>
            </div>

            <div className="public-products__content">
              <h3>{product.title}</h3>
              <time dateTime={product.lastModified}>Updated {formatDate(product.lastModified)}</time>
              <a
                href={product.url}
                className="public-products__link"
                target="_blank"
                rel="noopener noreferrer"
              >
                View product
              </a>
            </div>
          </article>
        ))}

        {!filteredProducts.length && (
          <p className="public-products__empty" data-animate="fade-up">
            No products available in this category yet.
          </p>
        )}
      </div>
    </section>
  );
};

export default PublicProductShowcase;
