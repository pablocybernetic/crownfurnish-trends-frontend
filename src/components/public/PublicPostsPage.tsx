import { FormEvent, useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ApiService, toApiError } from '../../services/api';
import type { ApiError, Post, PostFilters } from '../../types';
import { ROUTES } from '../../utils/constants';
import { formatDate, truncateText } from '../../utils/helpers';
import usePagination from '../../hooks/usePagination';
import LoadingSpinner from '../common/LoadingSpinner';
import PublicLayout from './PublicLayout';
import PublicProductShowcase from './PublicProductShowcase';

const PAGE_SIZE = 9;

const LOOKBOOK_IMAGES = [
  {
    src: 'https://images.unsplash.com/photo-1616627452154-21ec3053d177?auto=format&fit=crop&w=1100&q=80',
    alt: 'Sun-drenched living room with layered neutral seating and soft rug',
    title: 'Sunlit Lounge',
    description: 'Earthy neutrals, sculptural lighting, and soft curves for restorative afternoons.',
  },
  {
    src: 'https://images.unsplash.com/photo-1616627787425-2d7556b975a0?auto=format&fit=crop&w=1100&q=80',
    alt: 'Dining space with walnut table, contemporary chairs, and pendant lighting',
    title: 'Gathered Moments',
    description: 'Warm walnut, brushed brass, and quiet geometry set the tone for slow dinners.',
  },
  {
    src: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1100&q=80',
    alt: 'Minimalist bedroom with statement headboard and layered textiles',
    title: 'Tactile Retreat',
    description: 'Layered textiles and grounded palettes create a restorative city escape.',
  },
] as const;

const DESIGN_CALLOUTS = [
  {
    title: 'Artisan craftsmanship',
    summary:
      'We commission limited runs with ateliers across Europe and Southeast Asia to keep every story tactile.',
    metricLabel: 'Artisans featured',
    metricValue: '38 ateliers',
  },
  {
    title: 'Seasonal narratives',
    summary:
      'Each editorial drop pairs color theory, layout recipes, and interviews with the makers behind the pieces.',
    metricLabel: 'Stories this season',
    metricValue: '12 features',
  },
  {
    title: 'Materials that last',
    summary:
      'Responsibly sourced hardwoods, boucle, and polished metals that are traceable from workshop to living room.',
    metricLabel: 'Traceable materials',
    metricValue: '22 finishes',
  },
] as const;

const PublicPostsPage = () => {
  const pagination = usePagination({ initialPageSize: PAGE_SIZE });
  const { page, pageSize, updateFromMeta, goToPage, canGoNext, canGoPrevious, nextPage, previousPage } = pagination;
  const navigate = useNavigate();

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    document.body.classList.add('is-animation-enabled');
    return () => {
      document.body.classList.remove('is-animation-enabled');
    };
  }, []);

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      setError(null);

      const filters: PostFilters = {
        page,
        per_page: pageSize,
        status: 'published',
      };

      if (searchTerm.trim()) {
        filters.search = searchTerm.trim();
      }

      try {
        const response = await ApiService.fetchPosts(filters);
        const nextPosts = Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
            ? response.data
            : [];

        setPosts(nextPosts);
        if (!Array.isArray(response) && response.meta) {
          updateFromMeta(response.meta);
        }
      } catch (err) {
        setError(toApiError(err));
      } finally {
        setLoading(false);
      }
    };

    void fetchPosts();
  }, [page, pageSize, searchTerm, updateFromMeta]);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    const animatedElements = Array.from(
      document.querySelectorAll<HTMLElement>('[data-animate]')
    );

    if (!animatedElements.length) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.2,
        rootMargin: '0px 0px -10% 0px',
      }
    );

    animatedElements.forEach((element) => {
      if (!element.classList.contains('is-visible')) {
        observer.observe(element);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, [posts]);

  const paginationLabel = useMemo(() => {
    const meta = pagination.total ? pagination : null;
    if (!meta) {
      return null;
    }

    const from = (page - 1) * pageSize + (posts.length ? 1 : 0);
    const to = (page - 1) * pageSize + posts.length;
    return posts.length ? `Showing ${from}-${to} of ${pagination.total}` : null;
  }, [page, pageSize, pagination, posts]);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearchTerm(searchInput);
    goToPage(1);
  };

  return (
    <PublicLayout>
      <section className="public-hero">
        <div className="public-hero__copy">
          <span
            className="public-hero__eyebrow"
            data-animate="fade-up"
            style={{ '--animate-delay': '0.05s' } as CSSProperties}
          >
            Fall / Winter 2025 Lookbook
          </span>
          <h1
            data-animate="fade-up"
            style={{ '--animate-delay': '0.12s', '--animate-duration': '0.9s' } as CSSProperties}
          >
            Curated spaces for the design-obsessed
          </h1>
          <p
            data-animate="fade-up"
            style={{ '--animate-delay': '0.18s', '--animate-duration': '0.85s' } as CSSProperties}
          >
            CrownFurnish Trends pairs editorial storytelling with tactile interior palettes so your next feature is
            ready to pitch, moodboard, and share.
          </p>
          <div
            className="public-hero__actions"
            data-animate="fade-up"
            style={{ '--animate-delay': '0.26s', '--animate-duration': '0.8s' } as CSSProperties}
          >
            <a className="public-hero__link" href="#stories">
              Browse latest stories
            </a>
            <Link className="public-hero__link public-hero__link--secondary" to={ROUTES.LOGIN}>
              Join the editorial desk
            </Link>
          </div>
          <div className="public-hero__stats" aria-label="CrownFurnish editorial reach">
            <div
              data-animate="fade-up"
              style={{ '--animate-delay': '0.34s', '--animate-duration': '0.75s' } as CSSProperties}
            >
              <strong>04</strong>
              <span>Seasonal lookbooks</span>
            </div>
            <div
              data-animate="fade-up"
              style={{ '--animate-delay': '0.42s', '--animate-duration': '0.75s' } as CSSProperties}
            >
              <strong>120+</strong>
              <span>Curated pieces</span>
            </div>
            <div
              data-animate="fade-up"
              style={{ '--animate-delay': '0.5s', '--animate-duration': '0.75s' } as CSSProperties}
            >
              <strong>24h</strong>
              <span>Trend alerts</span>
            </div>
          </div>
        </div>

        <div
          className="public-hero__media"
          aria-hidden="true"
          data-animate="fade-left"
          style={{ '--animate-delay': '0.32s', '--animate-duration': '0.9s' } as CSSProperties}
        >
          <div className="public-hero__image public-hero__image--primary">
            <img
              src="https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=950&q=80"
              alt=""
              loading="lazy"
            />
          </div>
          <div className="public-hero__image public-hero__image--secondary">
            <img
              src="https://images.unsplash.com/photo-1616627562145-45efc9260a7d?auto=format&fit=crop&w=720&q=80"
              alt=""
              loading="lazy"
            />
          </div>
          <div className="public-hero__badge">
            <span>Editor pick</span>
            <small>Paris Design Week</small>
          </div>
        </div>
      </section>

      <section className="public-highlights" aria-label="Editorial pillars">
        {DESIGN_CALLOUTS.map(({ title, summary, metricLabel, metricValue }, index) => (
          <article
            key={title}
            className="public-highlights__card"
            data-animate="scale-in"
            style={
              {
                '--animate-delay': `${(index * 0.08 + 0.1).toFixed(2)}s`,
                '--animate-duration': '0.7s',
              } as CSSProperties
            }
          >
            <header>
              <h2>{title}</h2>
            </header>
            <p>{summary}</p>
            <div className="public-highlights__stat">
              <strong>{metricValue}</strong>
              <span>{metricLabel}</span>
            </div>
          </article>
        ))}
      </section>

      <section className="public-gallery" id="collection">
        <header
          className="public-gallery__header"
          data-animate="fade-right"
          style={{ '--animate-delay': '0.12s', '--animate-duration': '0.85s' } as CSSProperties}
        >
          <span>2025 Lookbook</span>
          <h2>Layered spaces, ready to pitch</h2>
          <p>
            Photographed in collaboration with studio stylists and lighting designers, the CrownFurnish lookbook keeps
            your next feature or client presentation a step ahead of the trend cycle.
          </p>
        </header>

        <div className="public-gallery__grid">
          {LOOKBOOK_IMAGES.map(({ src, alt, title, description }, index) => (
            <figure
              key={title}
              className="public-gallery__item"
              data-animate="fade-up"
              style={{
                '--animate-delay': `${(index * 0.12 + 0.18).toFixed(2)}s`,
                '--animate-duration': '0.8s',
              } as CSSProperties}
            >
              <img src={src} alt={alt} loading="lazy" />
              <figcaption>
                <strong>{title}</strong>
                <span>{description}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="public-marquee" aria-hidden="true">
        <div className="public-marquee__track">
          <span>Layered textures | Statement lighting | Sculptural silhouettes | Capsule palettes | </span>
          <span>Layered textures | Statement lighting | Sculptural silhouettes | Capsule palettes | </span>
        </div>
      </section>

      <section className="public-posts" id="stories">
        <header
          className="public-posts__header"
          data-animate="fade-up"
          style={{ '--animate-delay': '0.08s', '--animate-duration': '0.75s' } as CSSProperties}
        >
          <div>
            <h1>Latest furniture trends</h1>
            <p>Discover stories curated by the CrownFurnish editorial team.</p>
          </div>

          <form onSubmit={handleSearchSubmit} className="public-posts__search">
            <label htmlFor="public-posts-search" className="sr-only">
              Search posts
            </label>
            <input
              id="public-posts-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search articles"
            />
            <button type="submit">Search</button>
          </form>
        </header>

        {error && (
          <div
            className="public-posts__alert"
            role="alert"
            data-animate="fade-up"
            style={{ '--animate-delay': '0.08s' } as CSSProperties}
          >
            {error.message}
          </div>
        )}

        {loading ? (
          <LoadingSpinner message="Loading stories." />
        ) : (
          <div className="public-posts__grid">
            {posts.map((post, index) => (
              <article
                key={post.id}
                className="public-posts__card"
                data-animate="fade-up"
                style={{
                  '--animate-delay': `${(index * 0.06 + 0.16).toFixed(2)}s`,
                  '--animate-duration': '0.75s',
                } as CSSProperties}
                role="link"
                tabIndex={0}
                aria-label={`View post: ${post.title}`}
                onClick={() => navigate(ROUTES.POST_DETAIL.replace(':slug', post.slug))}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    navigate(ROUTES.POST_DETAIL.replace(':slug', post.slug));
                  }
                }}
              >
                {post.image_primary && (
                  <Link
                    to={ROUTES.POST_DETAIL.replace(':slug', post.slug)}
                    className="public-posts__card-media"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <img src={post.image_primary} alt={post.title} loading="lazy" />
                  </Link>
                )}
                <div className="public-posts__card-content">
                  <p className="public-posts__date">{formatDate(post.published_at)}</p>
                  <h2 className="public-posts__title">
                    <Link
                      to={ROUTES.POST_DETAIL.replace(':slug', post.slug)}
                      onClick={(event) => event.stopPropagation()}
                    >
                      {post.title}
                    </Link>
                  </h2>
                  <p>{truncateText(post.excerpt, 160)}</p>
                  <div className="public-posts__meta">
                    {post.category && <span>{post.category.name}</span>}
                    <span>{post.author.name}</span>
                  </div>
                  {post.product_link && (
                    <a
                      href={post.product_link}
                      className="public-posts__card-link"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => event.stopPropagation()}
                    >
                      View featured collection
                    </a>
                  )}
                </div>
              </article>
            ))}
            {!posts.length && !loading && (
              <p className="public-posts__empty">No stories found. Try adjusting your search.</p>
            )}
          </div>
        )}

        {posts.length > 0 && (
          <footer
            className="public-posts__pagination"
            aria-live="polite"
            data-animate="fade-up"
            style={{ '--animate-delay': '0.12s', '--animate-duration': '0.75s' } as CSSProperties}
          >
            {paginationLabel && <span>{paginationLabel}</span>}
            <div className="public-posts__pagination-controls">
              <button type="button" onClick={() => previousPage()} disabled={!canGoPrevious}>
                Previous
              </button>
              <span>
                Page {page} of {pagination.totalPages}
              </span>
              <button type="button" onClick={() => nextPage()} disabled={!canGoNext}>
                Next
              </button>
            </div>
          </footer>
        )}
      </section>

      <PublicProductShowcase />
    </PublicLayout>
  );
};

export default PublicPostsPage;

