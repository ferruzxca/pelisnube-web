import { Link } from 'react-router-dom';

export const NotFoundPage = () => {
  return (
    <div className="center-state">
      <div className="panel compact">
        <h1>404</h1>
        <p>La ruta que buscas no existe.</p>
        <Link to="/" className="btn primary">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
};
