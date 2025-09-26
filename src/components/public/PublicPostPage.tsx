import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiService, toApiError } from '../../services/api';
import type { ApiError, Post } from '../../types';
import LoadingSpinner from '../common/LoadingSpinner';
import PublicLayout from './PublicLayout';
import { formatDate } from '../../utils/helpers';
import { ROUTES } from '../../utils/constants';

const PublicPostPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    const fetchPost = async () => {
      if (!slug) {
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const data = await ApiService.fetchPost(slug);
        setPost(data);
      } catch (err) {
        setError(toApiError(err));
      } finally {
        setLoading(false);
      }
    };

    void fetchPost();
  }, [slug]);

  return (
    <PublicLayout>
      <article className="public-post">
        <div className="public-post__back">
          <Link to={ROUTES.HOME}>&larr; Back to stories</Link>
        </div>

        {loading && <LoadingSpinner message="Loading article." />}

        {error && !loading && (
          <div className="public-post__alert" role="alert">
            {error.status === 404 ? 'This story is unavailable.' : error.message}
          </div>
        )}

        {post && !loading && (
          <div className="public-post__content">
            {post.image_banner && (
              <figure className="public-post__banner">
                <img src={post.image_banner} alt={post.title} loading="lazy" />
              </figure>
            )}

            <header>
              <p className="public-post__date">{formatDate(post.published_at)}</p>
              <h1>{post.title}</h1>
              <div className="public-post__meta">
                {post.category && <span>{post.category.name}</span>}
                <span>By {post.author.name}</span>
              </div>
              {post.product_link && (
                <a
                  href={post.product_link}
                  className="public-post__cta"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View featured collection
                </a>
              )}
            </header>

            {post.image_primary && (
              <figure className="public-post__media">
                <img src={post.image_primary} alt={`${post.title} detail`} loading="lazy" />
              </figure>
            )}

            <section
              className="public-post__body"
              dangerouslySetInnerHTML={{ __html: post.body }}
            />

            <aside className="public-post__extras" aria-labelledby="public-post-extras-heading">
              <h2 id="public-post-extras-heading">Inside the CrownFurnish studio</h2>
              <div className="public-post__extras-grid">
                <section className="public-post__insight">
                  <h3>Design notes</h3>
                  <p>Our editors hand-select each vignette to showcase craftsmanship, scale, and materials you can bring home today.</p>
                </section>
                <section className="public-post__insight">
                  <h3>Styling cues we love</h3>
                  <ul className="public-post__list">
                    <li>Layer sculptural lighting to highlight natural textures.</li>
                    <li>Mix warm timber tones with matte black accents for balance.</li>
                    <li>Ground the palette with tactile weaves and plush upholstery.</li>
                  </ul>
                </section>
                <section className="public-post__insight">
                  <h3>Continue exploring</h3>
                  <p>Discover lookbooks, maker interviews, and seasonal trend reports curated by the CrownFurnish team.</p>
                  <Link to={`${ROUTES.HOME}#stories`} className="public-post__cta-secondary">
                    Browse latest stories
                  </Link>
                </section>
              </div>
            </aside>
          </div>
        )}
      </article>
    </PublicLayout>
  );
};

export default PublicPostPage;
