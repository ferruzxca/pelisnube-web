import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ContentCard } from '../components/ui/ContentCard';
import { favoritesService } from '../lib/services';

export const FavoritesPage = () => {
  const queryClient = useQueryClient();

  const favoritesQuery = useQuery({
    queryKey: ['favorites'],
    queryFn: favoritesService.list,
  });

  const removeMutation = useMutation({
    mutationFn: (contentId: string) => favoritesService.remove(contentId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });

  if (favoritesQuery.isLoading) {
    return (
      <div className="center-state">
        <div className="loader" />
      </div>
    );
  }

  return (
    <div className="page-stack">
      <section className="panel compact">
        <h1>Mis favoritos</h1>
        <p>Tu lista personal para regresar cuando quieras.</p>
      </section>

      {favoritesQuery.data && favoritesQuery.data.length > 0 ? (
        <section className="content-grid">
          {favoritesQuery.data.map((item) => (
            <ContentCard
              key={item.id}
              item={item}
              favorite
              onToggleFavorite={(contentId) => removeMutation.mutate(contentId)}
            />
          ))}
        </section>
      ) : (
        <section className="panel compact">
          <p>Aun no agregas peliculas o series a favoritos.</p>
        </section>
      )}
    </div>
  );
};
