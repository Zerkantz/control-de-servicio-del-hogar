// Pantalla de acceso para identificar usuarios y separar sus hogares.
import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import './Login.css';

function Login() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');

    const formData = new FormData(event.currentTarget);
    const payload = {
      nombre: formData.get('nombre'),
      email: formData.get('email'),
      password: formData.get('password')
    };

    try {
      if (mode === 'login') {
        await login({ email: payload.email, password: payload.password });
      } else {
        await register(payload);
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'No se pudo completar el acceso. Revisa los datos capturados.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-hero">
        <div className="brand-mark large">
          <Icon name="home" size={30} />
        </div>
        <p className="eyebrow">Servicios del hogar 2.0</p>
        <h1>Controla varios hogares sin perder ningun vencimiento.</h1>
        <p>
          Organiza luz, pagos y proveedores por usuario y por casa. Empieza con CFE y evoluciona hacia una operacion
          domestica completa.
        </p>
        <div className="login-highlights">
          <span><Icon name="check" size={17} /> Hogares separados</span>
          <span><Icon name="clock" size={17} /> Pagos por vencer</span>
          <span><Icon name="chart" size={17} /> Reporte claro</span>
        </div>
      </section>

      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-tabs">
          <button className={mode === 'login' ? 'active' : ''} type="button" onClick={() => setMode('login')}>
            Entrar
          </button>
          <button className={mode === 'register' ? 'active' : ''} type="button" onClick={() => setMode('register')}>
            Crear cuenta
          </button>
        </div>

        <h2>{mode === 'login' ? 'Bienvenido de nuevo' : 'Crea tu espacio'}</h2>
        <p className="login-demo">
          {mode === 'login'
            ? 'Accede con tu cuenta para consultar tus hogares y pagos.'
            : 'Registra tu usuario oficial para separar hogares, servicios y reportes.'}
        </p>

        {error && <div className="alert error">{error}</div>}

        {mode === 'register' && (
          <label>
            Nombre
            <input name="nombre" placeholder="Ricardo" required />
          </label>
        )}

        <label>
          Email
          <input name="email" placeholder="correo@ejemplo.com" required type="email" />
        </label>

        <label>
          Contrasena
          <input name="password" minLength="6" placeholder="Minimo 6 caracteres" required type="password" />
        </label>

        <button className="btn btn-primary" disabled={saving} type="submit">
          <Icon name={saving ? 'clock' : 'check'} size={18} />
          {saving ? 'Procesando...' : mode === 'login' ? 'Entrar' : 'Crear cuenta'}
        </button>
      </form>
    </main>
  );
}

export default Login;
