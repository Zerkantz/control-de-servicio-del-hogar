// Permite crear y consultar los hogares del usuario.
import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { cleanText, firstError, validateText } from '../utils/validation';
import './Hogares.css';

function Hogares() {
  const { addHogar, hogares, selectHogar, selectedHogarId } = useAuth();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');

    const formData = new FormData(event.currentTarget);
    const validationError = firstError([
      validateText(formData.get('nombre'), 'Nombre del hogar', { min: 3, max: 100 }),
      validateText(formData.get('direccion'), 'Direccion', { min: 3, max: 180, required: false })
    ]);

    if (validationError) {
      setError(validationError);
      setSaving(false);
      return;
    }

    try {
      await addHogar({
        nombre: cleanText(formData.get('nombre')),
        tipo: formData.get('tipo'),
        direccion: cleanText(formData.get('direccion'))
      });
      event.currentTarget.reset();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'No se pudo crear el hogar.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Estructura base</p>
          <h1>Hogares</h1>
          <p>Separa casa, departamento u oficina para que cada servicio y pago tenga su propio contexto.</p>
        </div>
      </div>

      <div className="split-layout">
        <form className="form-card" onSubmit={handleSubmit}>
          <label>
            <span><Icon name="home" size={17} /> Nombre del hogar</span>
            <div className="field-shell">
              <Icon name="home" size={18} />
              <input
                name="nombre"
                maxLength="100"
                minLength="3"
                pattern="[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 .,#/_-]+"
                placeholder="Casa principal"
                required
                title="Usa letras, numeros, espacios y signos basicos como .,#/_-"
              />
            </div>
          </label>
          <label>
            <span>Tipo</span>
            <div className="field-shell">
              <Icon name="service" size={18} />
              <select name="tipo" defaultValue="Casa">
                <option>Casa</option>
                <option>Departamento</option>
                <option>Oficina en casa</option>
                <option>Casa familiar</option>
              </select>
            </div>
          </label>
          <label>
            <span>Direccion opcional</span>
            <div className="field-shell">
              <Icon name="calendar" size={18} />
              <input
                name="direccion"
                maxLength="180"
                pattern="[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 .,#/_-]+"
                placeholder="Colonia o referencia"
                title="Usa letras, numeros, espacios y signos basicos como .,#/_-"
              />
            </div>
          </label>
          <button className="btn btn-primary" disabled={saving} type="submit">
            <Icon name="plus" size={18} />
            {saving ? 'Guardando...' : 'Agregar hogar'}
          </button>
          {error && <div className="alert error form-feedback">{error}</div>}
        </form>

        <div className="home-grid">
          {hogares.map((hogar) => (
            <button
              className={`home-card ${String(hogar.id) === String(selectedHogarId) ? 'active' : ''}`}
              key={hogar.id}
              type="button"
              onClick={() => selectHogar(hogar.id)}
            >
              <Icon name="home" size={24} />
              <strong>{hogar.nombre}</strong>
              <span>{hogar.tipo}</span>
              {hogar.direccion && <small>{hogar.direccion}</small>}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Hogares;
