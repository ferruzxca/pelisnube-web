import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import type { ContentItem } from '../../lib/types';
import { ContentCard } from './ContentCard';

type SectionCarouselProps = {
  title: string;
  subtitle?: string;
  items: ContentItem[];
  favoriteIds?: string[];
  onToggleFavorite?: (contentId: string) => void;
};

export const SectionCarousel = ({
  title,
  subtitle,
  items,
  favoriteIds = [],
  onToggleFavorite,
}: SectionCarouselProps) => {
  const rowRef = useRef<HTMLDivElement | null>(null);

  const scrollRow = (direction: 'left' | 'right') => {
    const row = rowRef.current;
    if (!row) {
      return;
    }

    const amount = direction === 'left' ? -420 : 420;
    row.scrollBy({ left: amount, behavior: 'smooth' });
  };

  return (
    <section className="section-block">
      <div className="section-head">
        <div>
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>

        <div className="section-actions">
          <button type="button" className="icon-btn" onClick={() => scrollRow('left')}>
            <ChevronLeft size={16} />
          </button>
          <button type="button" className="icon-btn" onClick={() => scrollRow('right')}>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="carousel-row" ref={rowRef}>
        {items.map((item) => (
          <div className="carousel-item" key={item.id}>
            <ContentCard
              item={item}
              favorite={favoriteIds.includes(item.id)}
              onToggleFavorite={onToggleFavorite}
            />
          </div>
        ))}
      </div>
    </section>
  );
};
