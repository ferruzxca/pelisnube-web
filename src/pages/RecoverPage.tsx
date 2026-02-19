import { FormEvent, useState } from 'react';
import { authService } from '../lib/services';

export const RecoverPage = () => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const requestOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setMessage(null);

    try {
      const response = await authService.requestOtp({ email });
      setMessage(response.message);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'No se pudo solicitar OTP.');
    }
  };

  const verifyOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setMessage(null);

    try {
      const response = await authService.verifyOtp({ email, code: otp });
      setResetToken(response.resetToken);
      setMessage('OTP validado. Ahora define una nueva contrasena.');
    } catch (verifyError) {
      setError(verifyError instanceof Error ? verifyError.message : 'No se pudo validar OTP.');
    }
  };

  const resetPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setMessage(null);

    try {
      const response = await authService.resetPassword({ token: resetToken, newPassword });
      setMessage(response.message);
      setOtp('');
      setResetToken('');
      setNewPassword('');
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : 'No se pudo cambiar la contrasena.');
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1>Recuperar contrasena</h1>
        <p>Flujo OTP de 6 digitos con expiracion.</p>

        <form onSubmit={requestOtp} className="auth-inline-form">
          <input
            type="email"
            placeholder="Tu correo"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <button type="submit" className="btn ghost">
            Enviar OTP
          </button>
        </form>

        <form onSubmit={verifyOtp} className="auth-inline-form">
          <input
            type="text"
            placeholder="OTP de 6 digitos"
            value={otp}
            onChange={(event) => setOtp(event.target.value)}
            required
            minLength={6}
            maxLength={6}
          />
          <button type="submit" className="btn ghost">
            Validar OTP
          </button>
        </form>

        <form onSubmit={resetPassword} className="auth-inline-form">
          <input
            type="password"
            placeholder="Nueva contrasena"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            required
            minLength={6}
            disabled={!resetToken}
          />
          <button type="submit" className="btn primary" disabled={!resetToken}>
            Cambiar contrasena
          </button>
        </form>

        {message ? <p className="status-text">{message}</p> : null}
        {error ? <p className="error-text">{error}</p> : null}
      </div>
    </div>
  );
};
