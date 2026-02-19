import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { subscriptionsService } from '../lib/services';

export const AccountPage = () => {
  const { user, refreshUser } = useAuth();
  const queryClient = useQueryClient();

  const subscriptionQuery = useQuery({
    queryKey: ['subscription-me'],
    queryFn: subscriptionsService.me,
    enabled: Boolean(user),
  });

  const cancelMutation = useMutation({
    mutationFn: subscriptionsService.cancel,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['subscription-me'] });
      await refreshUser();
    },
  });

  return (
    <div className="page-stack">
      <section className="panel compact">
        <h1>Mi cuenta</h1>
        <p>Gestion de perfil y estado de suscripcion.</p>
      </section>

      <section className="panel">
        <h2>Perfil</h2>
        <div className="profile-grid">
          <div>
            <span className="label">Nombre</span>
            <p>{user?.name}</p>
          </div>
          <div>
            <span className="label">Correo</span>
            <p>{user?.email}</p>
          </div>
          <div>
            <span className="label">Rol</span>
            <p>{user?.role}</p>
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>Suscripcion</h2>
        {subscriptionQuery.isLoading ? <div className="loader" /> : null}

        {subscriptionQuery.data ? (
          <>
            <p>
              Plan actual: <strong>{subscriptionQuery.data.plan.name}</strong>
            </p>
            <p>Estado: {subscriptionQuery.data.status}</p>
            <p>Renovacion: {new Date(subscriptionQuery.data.renewalAt).toLocaleDateString()}</p>

            {subscriptionQuery.data.status === 'ACTIVE' ? (
              <button
                type="button"
                className="btn ghost"
                onClick={() => cancelMutation.mutate()}
                disabled={cancelMutation.isPending}
              >
                {cancelMutation.isPending ? 'Cancelando...' : 'Cancelar suscripcion'}
              </button>
            ) : null}
          </>
        ) : (
          <p>No tienes suscripcion activa.</p>
        )}
      </section>
    </div>
  );
};
