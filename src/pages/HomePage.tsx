import { motion } from 'framer-motion';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionCarousel } from '../components/ui/SectionCarousel';
import { useAuth } from '../context/AuthContext';
import { contentService, favoritesService } from '../lib/services';
import type { FavoriteItem } from '../lib/types';

export const HomePage = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const sectionsQuery = useQuery({
    queryKey: ['home-sections'],
    queryFn: contentService.homeSections,
  });

  const favoritesQuery = useQuery({
    queryKey: ['favorites'],
    queryFn: favoritesService.list,
    enabled: Boolean(user),
  });

  const toggleFavorite = useMutation({
    mutationFn: async (contentId: string) => {
      const favorites = (favoritesQuery.data ?? []) as FavoriteItem[];
      const isFavorite = favorites.some((item) => item.id === contentId);
      if (isFavorite) {
        return favoritesService.remove(contentId);
      }
      return favoritesService.add(contentId);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });

  if (sectionsQuery.isLoading) {
    return (
      <div className="center-state">
        <div className="loader" />
      </div>
    );
  }

  if (sectionsQuery.isError || !sectionsQuery.data) {
    return (
      <div className="center-state">
        <p>No se pudo cargar el home por ahora.</p>
      </div>
    );
  }

  const heroItem = sectionsQuery.data[0]?.items[0];
  const favoriteIds = (favoritesQuery.data ?? []).map((item) => item.id);

  return (
    <div className="page-stack">
      {heroItem ? (
        <motion.section
          className="hero"
          style={{ backgroundImage: `linear-gradient(to top, rgba(5,7,20,.85), rgba(5,7,20,.45)), url(${heroItem.bannerUrl})` }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="kicker">
            <Sparkles size={14} /> estreno destacado
          </span>
          <h1>{heroItem.title}</h1>
          <p>{heroItem.synopsis}</p>
          <div className="hero-actions">
            <Link to={`/detalle/${heroItem.slug}`} className="btn primary">
              Ver detalle
            </Link>
            <Link to="/catalogo" className="btn ghost">
              Explorar catalogo
            </Link>
          </div>
        </motion.section>
      ) : null}

      {sectionsQuery.data.map((section, index) => (
        <motion.div
          key={section.id}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.35, delay: index * 0.05 }}
        >
          <SectionCarousel
            title={section.name}
            subtitle={section.description}
            items={section.items}
            favoriteIds={favoriteIds}
            onToggleFavorite={
              user ? (contentId) => toggleFavorite.mutate(contentId) : undefined
            }
          />
        </motion.div>
      ))}
    </div>
  );
};
