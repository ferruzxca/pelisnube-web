import { motion } from 'framer-motion';
import { Heart, PlayCircle, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ContentItem } from '../../lib/types';

type ContentCardProps = {
  item: ContentItem;
  favorite?: boolean;
  onToggleFavorite?: (contentId: string) => void;
};

export const ContentCard = ({ item, favorite = false, onToggleFavorite }: ContentCardProps) => {
  return (
    <motion.article
      className="content-card"
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.4 }}
    >
      <div className="content-card-media" style={{ backgroundImage: `url(${item.posterUrl})` }}>
        <div className="content-card-overlay">
          <Link to={`/detalle/${item.slug}`} className="icon-btn" aria-label={`Ver ${item.title}`}>
            <PlayCircle size={18} />
          </Link>
          {onToggleFavorite ? (
            <button
              type="button"
              className={favorite ? 'icon-btn is-favorite' : 'icon-btn'}
              onClick={() => onToggleFavorite(item.id)}
              aria-label="toggle-favorite"
            >
              <Heart size={18} />
            </button>
          ) : null}
        </div>
      </div>

      <div className="content-card-body">
        <h3>{item.title}</h3>
        <p>{item.synopsis}</p>
        <div className="meta-row">
          <span>{item.year}</span>
          <span>{item.type === 'MOVIE' ? 'Pelicula' : 'Serie'}</span>
          <span>
            <Star size={14} /> {item.rating}
          </span>
        </div>
      </div>
    </motion.article>
  );
};
