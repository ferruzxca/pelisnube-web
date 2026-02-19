import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { ContentCard } from '../components/ui/ContentCard';
import { contentService } from '../lib/services';

export const CatalogPage = () => {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [section, setSection] = useState('');

  const sectionsQuery = useQuery({
    queryKey: ['home-sections'],
    queryFn: contentService.homeSections,
  });

  const contentQuery = useQuery({
    queryKey: ['catalog', type, section, search],
    queryFn: () =>
      contentService.list({
        type: type || undefined,
        section: section || undefined,
        search: search || undefined,
      }),
  });

  const sectionOptions = useMemo(() => {
    if (!sectionsQuery.data) {
      return [];
    }

    return sectionsQuery.data.map((item) => ({ key: item.key, name: item.name }));
  }, [sectionsQuery.data]);

  return (
    <div className="page-stack">
      <section className="panel">
        <h1>Catalogo</h1>
        <p>Filtra por tipo, seccion o palabra clave.</p>
        <div className="filters-grid">
          <input
            type="text"
            placeholder="Buscar titulo o sinopsis"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select value={type} onChange={(event) => setType(event.target.value)}>
            <option value="">Todo tipo</option>
            <option value="MOVIE">Peliculas</option>
            <option value="SERIES">Series</option>
          </select>

          <select value={section} onChange={(event) => setSection(event.target.value)}>
            <option value="">Todas las secciones</option>
            {sectionOptions.map((option) => (
              <option key={option.key} value={option.key}>
                {option.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {contentQuery.isLoading ? (
        <div className="center-state">
          <div className="loader" />
        </div>
      ) : null}

      {contentQuery.data ? (
        <section className="content-grid">
          {contentQuery.data.map((item) => (
            <ContentCard key={item.id} item={item} />
          ))}
        </section>
      ) : null}

      {contentQuery.data && contentQuery.data.length === 0 ? (
        <div className="panel compact">
          <p>No hay resultados con esos filtros.</p>
        </div>
      ) : null}
    </div>
  );
};
