import { FormEvent, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../lib/services';
import type { AdminContent, AdminSection, ContentType } from '../lib/types';

type ContentFormState = {
  id: string | null;
  title: string;
  type: ContentType;
  synopsis: string;
  year: number;
  duration: number;
  rating: number;
  posterUrl: string;
  bannerUrl: string;
  trailerUrl: string;
  isActive: boolean;
  sectionIds: string[];
};

type SectionFormState = {
  id: string | null;
  key: string;
  name: string;
  description: string;
  isHomeVisible: boolean;
  sortOrder: number;
  contentIds: string[];
};

const defaultContentForm = (): ContentFormState => ({
  id: null,
  title: '',
  type: 'MOVIE',
  synopsis: '',
  year: new Date().getFullYear(),
  duration: 100,
  rating: 8,
  posterUrl: '',
  bannerUrl: '',
  trailerUrl: '',
  isActive: true,
  sectionIds: [],
});

const defaultSectionForm = (): SectionFormState => ({
  id: null,
  key: '',
  name: '',
  description: '',
  isHomeVisible: true,
  sortOrder: 0,
  contentIds: [],
});

export const AdminPage = () => {
  const queryClient = useQueryClient();

  const [contentForm, setContentForm] = useState<ContentFormState>(defaultContentForm());
  const [sectionForm, setSectionForm] = useState<SectionFormState>(defaultSectionForm());
  const [promoSubject, setPromoSubject] = useState('Promo de la semana');
  const [promoHtml, setPromoHtml] = useState(
    '<h2>Estrenos en PelisNube</h2><p>Tenemos nuevas peliculas y series para ti.</p>',
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const contentsQuery = useQuery({
    queryKey: ['admin-content'],
    queryFn: adminService.listContent,
  });

  const sectionsQuery = useQuery({
    queryKey: ['admin-sections'],
    queryFn: adminService.listSections,
  });

  const promotionsQuery = useQuery({
    queryKey: ['admin-promotions'],
    queryFn: adminService.listPromotions,
  });

  const sectionOptions = useMemo(() => sectionsQuery.data ?? [], [sectionsQuery.data]);

  const contentMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        title: contentForm.title,
        type: contentForm.type,
        synopsis: contentForm.synopsis,
        year: Number(contentForm.year),
        duration: Number(contentForm.duration),
        rating: Number(contentForm.rating),
        posterUrl: contentForm.posterUrl,
        bannerUrl: contentForm.bannerUrl,
        trailerUrl: contentForm.trailerUrl,
        isActive: contentForm.isActive,
        sectionIds: contentForm.sectionIds,
      };

      if (contentForm.id) {
        return adminService.updateContent(contentForm.id, payload);
      }
      return adminService.createContent(payload);
    },
    onSuccess: async () => {
      setNotice(contentForm.id ? 'Contenido actualizado.' : 'Contenido creado.');
      setError(null);
      setContentForm(defaultContentForm());
      await queryClient.invalidateQueries({ queryKey: ['admin-content'] });
      await queryClient.invalidateQueries({ queryKey: ['home-sections'] });
      await queryClient.invalidateQueries({ queryKey: ['catalog'] });
    },
    onError: (mutationError) => {
      setNotice(null);
      setError(mutationError instanceof Error ? mutationError.message : 'Error al guardar contenido.');
    },
  });

  const deleteContentMutation = useMutation({
    mutationFn: (id: string) => adminService.deleteContent(id),
    onSuccess: async () => {
      setNotice('Contenido eliminado.');
      setError(null);
      await queryClient.invalidateQueries({ queryKey: ['admin-content'] });
      await queryClient.invalidateQueries({ queryKey: ['home-sections'] });
      await queryClient.invalidateQueries({ queryKey: ['catalog'] });
    },
    onError: (mutationError) => {
      setNotice(null);
      setError(mutationError instanceof Error ? mutationError.message : 'No se pudo eliminar contenido.');
    },
  });

  const sectionMutation = useMutation({
    mutationFn: () =>
      adminService.upsertSection({
        id: sectionForm.id ?? undefined,
        key: sectionForm.key,
        name: sectionForm.name,
        description: sectionForm.description,
        isHomeVisible: sectionForm.isHomeVisible,
        sortOrder: Number(sectionForm.sortOrder),
        contentIds: sectionForm.contentIds,
      }),
    onSuccess: async () => {
      setNotice(sectionForm.id ? 'Seccion actualizada.' : 'Seccion creada.');
      setError(null);
      setSectionForm(defaultSectionForm());
      await queryClient.invalidateQueries({ queryKey: ['admin-sections'] });
      await queryClient.invalidateQueries({ queryKey: ['home-sections'] });
    },
    onError: (mutationError) => {
      setNotice(null);
      setError(mutationError instanceof Error ? mutationError.message : 'No se pudo guardar seccion.');
    },
  });

  const promotionMutation = useMutation({
    mutationFn: () => adminService.sendPromotion({ subject: promoSubject, htmlBody: promoHtml }),
    onSuccess: async (response) => {
      setNotice(
        `Promocion enviada. Total: ${response.totalRecipients}, enviados: ${response.sentCount}, fallidos: ${response.failedCount}.`,
      );
      setError(null);
      await queryClient.invalidateQueries({ queryKey: ['admin-promotions'] });
    },
    onError: (mutationError) => {
      setNotice(null);
      setError(
        mutationError instanceof Error ? mutationError.message : 'No se pudo enviar la promocion.',
      );
    },
  });

  const fillContentForm = (item: AdminContent) => {
    setContentForm({
      id: item.id,
      title: item.title,
      type: item.type,
      synopsis: item.synopsis ?? '',
      year: item.year,
      duration: item.duration ?? 100,
      rating: item.rating,
      posterUrl: item.posterUrl,
      bannerUrl: item.bannerUrl ?? '',
      trailerUrl: item.trailerUrl ?? '',
      isActive: item.isActive,
      sectionIds: item.sections.map((entry) => entry.section.id),
    });
  };

  const fillSectionForm = (item: AdminSection) => {
    setSectionForm({
      id: item.id,
      key: item.key,
      name: item.name,
      description: item.description,
      isHomeVisible: item.isHomeVisible,
      sortOrder: item.sortOrder,
      contentIds: item.contents.map((entry) => entry.contentId),
    });
  };

  const handleContentSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    contentMutation.mutate();
  };

  const handleSectionSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sectionMutation.mutate();
  };

  const handlePromotionSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    promotionMutation.mutate();
  };

  return (
    <div className="page-stack">
      <section className="panel compact">
        <h1>Panel admin</h1>
        <p>CRUD de catalogo, secciones destacadas y promociones por correo.</p>
        {notice ? <p className="status-text">{notice}</p> : null}
        {error ? <p className="error-text">{error}</p> : null}
      </section>

      <section className="panel">
        <h2>{contentForm.id ? 'Editar contenido' : 'Nuevo contenido'}</h2>
        <form className="form-grid" onSubmit={handleContentSubmit}>
          <input
            type="text"
            placeholder="Titulo"
            value={contentForm.title}
            onChange={(event) =>
              setContentForm((prev) => ({
                ...prev,
                title: event.target.value,
              }))
            }
            required
          />

          <select
            value={contentForm.type}
            onChange={(event) =>
              setContentForm((prev) => ({
                ...prev,
                type: event.target.value as ContentType,
              }))
            }
          >
            <option value="MOVIE">Pelicula</option>
            <option value="SERIES">Serie</option>
          </select>

          <input
            type="number"
            placeholder="Anio"
            value={contentForm.year}
            onChange={(event) =>
              setContentForm((prev) => ({
                ...prev,
                year: Number(event.target.value),
              }))
            }
            required
          />

          <input
            type="number"
            placeholder="Duracion (min)"
            value={contentForm.duration}
            onChange={(event) =>
              setContentForm((prev) => ({
                ...prev,
                duration: Number(event.target.value),
              }))
            }
            required
          />

          <input
            type="number"
            step="0.1"
            min="0"
            max="10"
            placeholder="Rating"
            value={contentForm.rating}
            onChange={(event) =>
              setContentForm((prev) => ({
                ...prev,
                rating: Number(event.target.value),
              }))
            }
            required
          />

          <label className="inline-check">
            <input
              type="checkbox"
              checked={contentForm.isActive}
              onChange={(event) =>
                setContentForm((prev) => ({
                  ...prev,
                  isActive: event.target.checked,
                }))
              }
            />
            Activo
          </label>

          <input
            type="url"
            placeholder="URL poster"
            value={contentForm.posterUrl}
            onChange={(event) =>
              setContentForm((prev) => ({
                ...prev,
                posterUrl: event.target.value,
              }))
            }
            required
          />

          <input
            type="url"
            placeholder="URL banner"
            value={contentForm.bannerUrl}
            onChange={(event) =>
              setContentForm((prev) => ({
                ...prev,
                bannerUrl: event.target.value,
              }))
            }
            required
          />

          <input
            type="url"
            placeholder="URL trailer"
            value={contentForm.trailerUrl}
            onChange={(event) =>
              setContentForm((prev) => ({
                ...prev,
                trailerUrl: event.target.value,
              }))
            }
            required
          />

          <textarea
            placeholder="Sinopsis"
            value={contentForm.synopsis}
            onChange={(event) =>
              setContentForm((prev) => ({
                ...prev,
                synopsis: event.target.value,
              }))
            }
            required
            rows={3}
          />

          <div className="checkbox-group">
            {sectionOptions.map((section) => (
              <label key={section.id} className="inline-check">
                <input
                  type="checkbox"
                  checked={contentForm.sectionIds.includes(section.id)}
                  onChange={(event) => {
                    setContentForm((prev) => ({
                      ...prev,
                      sectionIds: event.target.checked
                        ? [...prev.sectionIds, section.id]
                        : prev.sectionIds.filter((id) => id !== section.id),
                    }));
                  }}
                />
                {section.name}
              </label>
            ))}
          </div>

          <div className="actions-row">
            <button type="submit" className="btn primary" disabled={contentMutation.isPending}>
              {contentMutation.isPending
                ? 'Guardando...'
                : contentForm.id
                  ? 'Actualizar contenido'
                  : 'Crear contenido'}
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => setContentForm(defaultContentForm())}
            >
              Limpiar formulario
            </button>
          </div>
        </form>
      </section>

      <section className="panel">
        <h2>Catalogo actual</h2>
        <div className="table-like">
          {(contentsQuery.data ?? []).map((item) => (
            <article key={item.id}>
              <div>
                <strong>{item.title}</strong>
                <p>
                  {item.type} · {item.year} · rating {item.rating}
                </p>
                <p>
                  Secciones:{' '}
                  {item.sections.length > 0
                    ? item.sections.map((sectionRef) => sectionRef.section.name).join(', ')
                    : 'Sin secciones'}
                </p>
              </div>
              <div className="actions-row">
                <button type="button" className="btn ghost" onClick={() => fillContentForm(item)}>
                  Editar
                </button>
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => deleteContentMutation.mutate(item.id)}
                  disabled={deleteContentMutation.isPending}
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>{sectionForm.id ? 'Editar seccion' : 'Nueva seccion'}</h2>
        <form className="form-grid" onSubmit={handleSectionSubmit}>
          <input
            type="text"
            placeholder="Key"
            value={sectionForm.key}
            onChange={(event) => setSectionForm((prev) => ({ ...prev, key: event.target.value }))}
            required
          />
          <input
            type="text"
            placeholder="Nombre"
            value={sectionForm.name}
            onChange={(event) => setSectionForm((prev) => ({ ...prev, name: event.target.value }))}
            required
          />
          <textarea
            placeholder="Descripcion"
            value={sectionForm.description}
            onChange={(event) =>
              setSectionForm((prev) => ({
                ...prev,
                description: event.target.value,
              }))
            }
            rows={3}
            required
          />
          <input
            type="number"
            placeholder="Orden"
            value={sectionForm.sortOrder}
            onChange={(event) =>
              setSectionForm((prev) => ({
                ...prev,
                sortOrder: Number(event.target.value),
              }))
            }
            required
          />
          <label className="inline-check">
            <input
              type="checkbox"
              checked={sectionForm.isHomeVisible}
              onChange={(event) =>
                setSectionForm((prev) => ({
                  ...prev,
                  isHomeVisible: event.target.checked,
                }))
              }
            />
            Visible en home
          </label>

          <div className="checkbox-group">
            {(contentsQuery.data ?? []).map((contentItem) => (
              <label key={contentItem.id} className="inline-check">
                <input
                  type="checkbox"
                  checked={sectionForm.contentIds.includes(contentItem.id)}
                  onChange={(event) => {
                    setSectionForm((prev) => ({
                      ...prev,
                      contentIds: event.target.checked
                        ? [...prev.contentIds, contentItem.id]
                        : prev.contentIds.filter((id) => id !== contentItem.id),
                    }));
                  }}
                />
                {contentItem.title}
              </label>
            ))}
          </div>

          <div className="actions-row">
            <button type="submit" className="btn primary" disabled={sectionMutation.isPending}>
              {sectionMutation.isPending
                ? 'Guardando...'
                : sectionForm.id
                  ? 'Actualizar seccion'
                  : 'Crear seccion'}
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => setSectionForm(defaultSectionForm())}
            >
              Limpiar
            </button>
          </div>
        </form>

        <div className="table-like">
          {(sectionsQuery.data ?? []).map((item) => (
            <article key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <p>
                  key: {item.key} · orden: {item.sortOrder} · home:{' '}
                  {item.isHomeVisible ? 'si' : 'no'}
                </p>
                <p>Contenido vinculado: {item.contents.length}</p>
              </div>
              <div className="actions-row">
                <button type="button" className="btn ghost" onClick={() => fillSectionForm(item)}>
                  Editar
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Enviar promocion</h2>
        <form className="form-grid" onSubmit={handlePromotionSubmit}>
          <input
            type="text"
            placeholder="Asunto"
            value={promoSubject}
            onChange={(event) => setPromoSubject(event.target.value)}
            required
          />
          <textarea
            rows={5}
            placeholder="HTML del correo"
            value={promoHtml}
            onChange={(event) => setPromoHtml(event.target.value)}
            required
          />
          <button type="submit" className="btn primary" disabled={promotionMutation.isPending}>
            {promotionMutation.isPending ? 'Enviando...' : 'Enviar promocion'}
          </button>
        </form>

        <div className="table-like">
          {(promotionsQuery.data ?? []).map((promotion) => (
            <article key={promotion.id}>
              <div>
                <strong>{promotion.subject}</strong>
                <p>
                  Total: {promotion.totalRecipients} · enviados: {promotion.sentCount} · fallidos:{' '}
                  {promotion.failedCount}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
