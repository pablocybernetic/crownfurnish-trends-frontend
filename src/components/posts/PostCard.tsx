import type { FC } from 'react';
import { formatDate, formatRelativeTime, truncateText } from '../../utils/helpers';
import type { Post } from '../../types';

interface PostCardProps {
  post: Post;
  onEdit?: (post: Post) => void;
  onDelete?: (post: Post) => void;
}

const PostCard: FC<PostCardProps> = ({ post, onEdit, onDelete }) => {
  const publishedAt = post.published_at ? formatDate(post.published_at) : 'Unpublished';

  const readableProductLink = post.product_link ? post.product_link.replace(/^https?:\/\//i, '') : '';

  return (
    <article className="post-card" aria-labelledby={`post-${post.id}`}>
      <header className="post-card__header">
        <div>
          <h3 id={`post-${post.id}`}>{post.title}</h3>
          <p className="post-card__excerpt">{truncateText(post.excerpt, 160)}</p>
        </div>
        <span className={`post-card__status post-card__status--${post.status}`}>
          {post.status}
        </span>
      </header>

      <dl className="post-card__meta">
        <div>
          <dt>Published</dt>
          <dd>{publishedAt}</dd>
        </div>
        <div>
          <dt>Updated</dt>
          <dd>{formatRelativeTime(post.updated_at)}</dd>
        </div>
        <div>
          <dt>Category</dt>
          <dd>{post.category ? post.category.name : 'Unassigned'}</dd>
        </div>
        <div>
          <dt>Tags</dt>
          <dd>{post.tags.length ? post.tags.map((tag) => tag.name).join(', ') : 'None'}</dd>
        </div>
        {post.product_link && (
          <div>
            <dt>Product link</dt>
            <dd>
              <a href={post.product_link} target="_blank" rel="noopener noreferrer">
                {truncateText(readableProductLink, 50)}
              </a>
            </dd>
          </div>
        )}
        {post.image_banner && (
          <div>
            <dt>Banner image</dt>
            <dd>{truncateText(post.image_banner, 60)}</dd>
          </div>
        )}
        {post.image_primary && (
          <div>
            <dt>Primary image</dt>
            <dd>{truncateText(post.image_primary, 60)}</dd>
          </div>
        )}
      </dl>

      <footer className="post-card__footer">
        <span className="post-card__author">By {post.author.name}</span>
        <div className="post-card__actions">
          {onEdit && (
            <button type="button" onClick={() => onEdit(post)}>
              Edit
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="danger"
              onClick={() => onDelete(post)}
            >
              Delete
            </button>
          )}
        </div>
      </footer>
    </article>
  );
};

export default PostCard;
