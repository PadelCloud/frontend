import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { LogIn } from 'lucide-react';
import Brand from '../layout/Brand.jsx';
import CourtArt from '../components/CourtArt.jsx';
import Button from '../components/Button.jsx';
import Field from '../components/Field.jsx';
import Notice from '../components/Notice.jsx';
import ErrorNotice from '../components/ErrorNotice.jsx';
import Avatar from '../components/Avatar.jsx';
import { homeFor, useAuth } from '../auth/AuthProvider.jsx';
import { USE_MOCKS } from '../config.js';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '../auth/demoAccounts.js';

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Pista con una pelota que cruza la red y bota (SMIL). Se repite al pulsarla. */
function BallCourt() {
  const svg = useRef(null);
  const play = (delay = 0) => {
    const root = svg.current;
    if (!root || reduceMotion()) return;
    setTimeout(() => {
      root.querySelector('.ball').style.display = 'none';
      root.querySelector('.ball-anim').style.display = '';
      root.querySelectorAll('.ball-anim animate, .ball-anim animateMotion').forEach((a) => a.beginElement?.());
      setTimeout(() => root.querySelectorAll('.ripple animate').forEach((a) => a.beginElement?.()), 1110);
    }, delay);
  };
  useEffect(() => play(500), []);
  return (
    <button type="button" className="login-court" ref={svg} onClick={() => play()} aria-label="Repetir animación">
      <CourtArt turf="blue" label="Pista de pádel">
        <circle className="ripple" cx="163" cy="46" r="0" fill="none" stroke="#ddf247" strokeWidth="1.4" opacity="0">
          <animate attributeName="r" from="1" to="16" dur="0.7s" begin="indefinite" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.2 0.8 0.3 1" />
          <animate attributeName="opacity" from="0.95" to="0" dur="0.7s" begin="indefinite" fill="freeze" />
        </circle>
        <circle className="ball" r="4.6" fill="#ddf247" stroke="#9fb417" strokeWidth=".8" transform="translate(66 90)" />
        <g className="ball-anim" style={{ display: 'none' }}>
          <circle r="4.6" fill="#ddf247" stroke="#9fb417" strokeWidth=".8">
            <animateMotion dur="2.1s" begin="indefinite" fill="freeze" calcMode="linear" path="M 66 90 Q 112 28 163 46 Q 193 38 214 30 Q 205 50 186 60" />
            <animate attributeName="r" values="4.6;8.2;4.6;6;4.8;5.4;4.6" keyTimes="0;0.27;0.53;0.66;0.79;0.9;1" dur="2.1s" begin="indefinite" fill="freeze" />
          </circle>
        </g>
      </CourtArt>
    </button>
  );
}

export default function LoginPage() {
  const { user, login, expired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={homeFor(user)} replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const claims = await login(email.trim(), password);
      navigate(location.state?.from || homeFor(claims), { replace: true });
    } catch (err) {
      setError(err);
      setLoading(false);
    }
  };

  const pick = (acct) => {
    setEmail(acct.email);
    setPassword(DEMO_PASSWORD);
    setError(null);
  };

  return (
    <section className="login">
      <div className="login-art">
        <Brand to="/login" />
        <BallCourt />
        <div className="login-copy">
          <h1 className="display">
            Reserva pista, juega a tu nivel y <em>que no te pille la lluvia</em>.
          </h1>
          <p>Los clubes de tu ciudad, sus pistas libres y los partidos que encajan contigo. Si va a llover en una pista exterior, cancelamos la reserva y os avisamos.</p>
        </div>
      </div>

      <div className="login-form-wrap">
        <form className="login-form" onSubmit={onSubmit} noValidate>
          <h2 className="h2">Hola de nuevo</h2>
          {expired && !error && <Notice>Tu sesión ha caducado. Vuelve a entrar.</Notice>}
          <ErrorNotice error={error} />
          <Field label="Email">
            {(p) => <input {...p} className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@email.com" autoComplete="email" required />}
          </Field>
          <Field label="Contraseña">
            {(p) => <input {...p} className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />}
          </Field>

          {USE_MOCKS && (
            <div className="field">
              <span className="tiny muted">Cuentas de prueba (modo sin backend)</span>
              <div className="demo-accounts">
                {DEMO_ACCOUNTS.map((a) => (
                  <button key={a.email} type="button" className="acct" aria-pressed={email === a.email} onClick={() => pick(a)}>
                    <Avatar name={a.claims.nombre} size="sm" me={a.claims.rol === 'jugador'} />
                    <span>
                      <b>{a.claims.nombre.split(' ')[0]}</b>
                      <span>{a.label}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <Button type="submit" variant="court" block loading={loading} icon={LogIn} disabled={!email || !password}>
            Entrar
          </Button>
          <p className="hint">
            ¿No tienes cuenta? <Link to="/registro">Crea tu cuenta de jugador</Link>
          </p>
        </form>
      </div>
    </section>
  );
}
