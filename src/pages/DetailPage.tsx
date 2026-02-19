import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Heart, PlayCircle, Star } from 'lucide-react';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { contentService, favoritesService } from '../lib/services';

const getEmbedUrl = (url: string): string => {
  const match = url.match(/(?:v=|be\/)([a-zA-Z0-9_-]{11})/);
  if (!match) {
    return url;
  }
  return `https://www.youtube.com/embed/${match[1]}`;
};

export const DetailPage = () => {
  const { slug = '' } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const detailQuery = useQuery({
    queryKey: ['content-detail', slug],
    queryFn: () => contentService.byIdOrSlug(slug),
    enabled: Boolean(slug),
  });

  const favoritesQuery = useQuery({
    queryKey: ['favorites'],
    queryFn: favoritesService.list,
    enabled: Boolean(user),
  });

  const favoriteIds = useMemo(
    () => (favoritesQuery.data ? favoritesQuery.data.map((item) => item.id) : []),
    [favoritesQuery.data],
  );

  const toggleFavorite = useMutation({
    mutationFn: async () => {
      if (!detailQuery.data) {
        return;
      }

      if (favoriteIds.includes(detailQuery.data.id)) {
        return favoritesService.remove(detailQuery.data.id);
      }

      return favoritesService.add(detailQuery.data.id);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });

  if (detailQuery.isLoading) {
    return (
      <div className="center-state">
        <div className="loader" />
      </div>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <div className="panel compact">
        <p>No encontramos este contenido.</p>
      </div>
    );
  }

  const item = detailQuery.data;

  return (
    <div className="page-stack">
      <section
        className="detail-banner"
        style={{ backgroundImage: `linear-gradient(to top, rgba(5,7,20,.92), rgba(5,7,20,.4)), url(${item.bannerUrl})` }}
      >
        <div className="detail-info">
          <h1>{item.title}</h1>
          <p>{item.synopsis}</p>
          <div className="meta-row">
            <span>{item.year}</span>
            <span>{item.duration} min</span>
            <span>{item.type === 'MOVIE' ? 'Pelicula' : 'Serie'}</span>
            <span>
              <Star size={14} /> {item.rating}
            </span>
          </div>

          <div className="hero-actions">
            <a href={item.trailerUrl} target="_blank" rel="noreferrer" className="btn primary">
              <PlayCircle size={16} /> Abrir trailer
            </a>
            {user ? (
              <button
                type="button"
                className={favoriteIds.includes(item.id) ? 'btn ghost is-favorite' : 'btn ghost'}
                onClick={() => toggleFavorite.mutate()}
              >
                <Heart size={16} />
                {favoriteIds.includes(item.id) ? 'Quitar de favoritos' : 'Agregar a favoritos'}
              </button>
            ) : null}
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>Trailer</h2>
        <div className="video-frame">
          <iframe
            src={getEmbedUrl(item.trailerUrl)}
            title={`Trailer de ${item.title}`}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </section>
    </div>
  );
};
