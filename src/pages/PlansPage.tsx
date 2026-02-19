import { FormEvent, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { subscriptionsService } from '../lib/services';
import type { PlanCode } from '../lib/types';

export const PlansPage = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedPlan, setSelectedPlan] = useState<PlanCode>('STANDARD');
  const [cardNumber, setCardNumber] = useState('4111111111111111');
  const [cardHolder, setCardHolder] = useState('Raul Ferruzca');
  const [expiryMonth, setExpiryMonth] = useState('12');
  const [expiryYear, setExpiryYear] = useState('2029');
  const [cvv, setCvv] = useState('123');
  const [message, setMessage] = useState<string | null>(null);

  const plansQuery = useQuery({
    queryKey: ['plans'],
    queryFn: subscriptionsService.plans,
  });

  const mySubscriptionQuery = useQuery({
    queryKey: ['subscription-me'],
    queryFn: subscriptionsService.me,
    enabled: Boolean(user),
  });

  const activePlanCode = useMemo(
    () => mySubscriptionQuery.data?.plan?.code,
    [mySubscriptionQuery.data],
  );

  const checkoutMutation = useMutation({
    mutationFn: subscriptionsService.checkout,
    onSuccess: async (response) => {
      setMessage(response.message);
      await queryClient.invalidateQueries({ queryKey: ['subscription-me'] });
    },
    onError: (error) => {
      const fallback = 'No fue posible procesar el pago simulado.';
      setMessage(error instanceof Error ? error.message : fallback);
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    checkoutMutation.mutate({
      planCode: selectedPlan,
      cardNumber,
      cardHolder,
      expiryMonth: Number(expiryMonth),
      expiryYear: Number(expiryYear),
      cvv,
    });
  };

  return (
    <div className="page-stack">
      <section className="panel compact">
        <h1>Planes de suscripcion</h1>
        <p>Checkout simulado para tu examen. Tarjeta terminada en 0000 falla a proposito.</p>
      </section>

      <section className="plans-grid">
        {plansQuery.data?.map((plan) => (
          <article
            key={plan.id}
            className={selectedPlan === plan.code ? 'plan-card selected' : 'plan-card'}
            onClick={() => setSelectedPlan(plan.code)}
          >
            <h3>{plan.name}</h3>
            <p className="plan-price">${plan.priceMonthly.toFixed(0)} MXN / mes</p>
            <ul>
              <li>
                <CheckCircle2 size={14} /> Calidad {plan.quality}
              </li>
              <li>
                <CheckCircle2 size={14} /> {plan.screens} pantalla(s)
              </li>
            </ul>
            {activePlanCode === plan.code ? <span className="badge">Plan activo</span> : null}
          </article>
        ))}
      </section>

      <section className="panel">
        <h2>Simulador de pago</h2>
        {!user ? (
          <p>Inicia sesion para activar una suscripcion.</p>
        ) : (
          <form className="form-grid" onSubmit={handleSubmit}>
            <input
              type="text"
              value={cardHolder}
              onChange={(event) => setCardHolder(event.target.value)}
              placeholder="Nombre en la tarjeta"
              required
            />
            <input
              type="text"
              value={cardNumber}
              onChange={(event) => setCardNumber(event.target.value)}
              placeholder="Numero de tarjeta"
              required
            />
            <input
              type="number"
              value={expiryMonth}
              onChange={(event) => setExpiryMonth(event.target.value)}
              placeholder="Mes"
              min={1}
              max={12}
              required
            />
            <input
              type="number"
              value={expiryYear}
              onChange={(event) => setExpiryYear(event.target.value)}
              placeholder="Anio"
              min={2025}
              required
            />
            <input
              type="text"
              value={cvv}
              onChange={(event) => setCvv(event.target.value)}
              placeholder="CVV"
              required
            />
            <button type="submit" className="btn primary" disabled={checkoutMutation.isPending}>
              {checkoutMutation.isPending ? 'Procesando...' : 'Confirmar suscripcion'}
            </button>
          </form>
        )}
        {message ? <p className="status-text">{message}</p> : null}
      </section>
    </div>
  );
};
