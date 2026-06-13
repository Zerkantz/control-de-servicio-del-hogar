// Registro inicial de servicios de luz por hogar.
import { useEffect, useState } from 'react';
import { createServicio, getServicios } from '../api/serviciosApi';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatMoneyInput, parseMoney } from '../utils/money';
import { cleanText, firstError, validateAmount, validateDate, validateText } from '../utils/validation';
import './Servicios.css';

function Servicios() {
  const { selectedHogar, selectedHogarId } = useAuth();
  const [servicios, setServicios] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function handleMoneyInput(event) {
    event.target.value = formatMoneyInput(event.target.value);
  }

  async function loadServicios() {
    if (!selectedHogarId) return;
    try {
      const data = await getServicios(selectedHogarId);
      setServicios(data);
    } catch {
      setError('No se pudieron cargar los servicios.');
    }
  }

  useEffect(() => {
    loadServicios();
  }, [selectedHogarId]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');

    const formData = new FormData(event.currentTarget);
    const validationError = firstError([
      !selectedHogarId ? 'Selecciona un hogar antes de crear un servicio.' : '',
      validateText(formData.get('nombre'), 'Nombre del servicio', { min: 3, max: 80 }),
      validateText(formData.get('proveedor'), 'Proveedor', { min: 2, max: 80 }),
      validateAmount(formData.get('monto_estimado'), 'Monto estimado'),
      validateDate(formData.get('proximo_vencimiento'), 'Proximo vencimiento', { required: false, allowPast: false })
    ]);

    if (validationError) {
      setError(validationError);
      setSaving(false);
      return;
    }

    try {
      await createServicio({
        hogar_id: selectedHogarId,
        categoria: 'Luz',
        tipo: formData.get('tipo'),
        nombre: cleanText(formData.get('nombre')),
        proveedor: cleanText(formData.get('proveedor')),
        frecuencia: formData.get('frecuencia'),
        monto_estimado: parseMoney(formData.get('monto_estimado')),
        proximo_vencimiento: formData.get('proximo_vencimiento'),
        estado: 'Activo'
      });
      event.currentTarget.reset();
      await loadServicios();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'No se pudo crear el servicio.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Primer servicio formal</p>
          <h1>Servicios de luz</h1>
          <p>Registra contratos de CFE por hogar y usalos para crear pagos con contexto.</p>
        </div>
      </div>

      <div className="split-layout">
        <form className="form-card" onSubmit={handleSubmit}>
          <div className="context-pill">
            <Icon name="home" size={17} />
            Hogar activo: {selectedHogar?.nombre || 'Sin hogar'}
          </div>
          <label>
            <span><Icon name="service" size={17} /> Nombre del servicio</span>
            <div className="field-shell">
              <Icon name="service" size={18} />
              <input
                name="nombre"
                maxLength="80"
                minLength="3"
                pattern="[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 .,#/_-]+"
                placeholder="Servicio CFE principal"
                required
                title="Usa letras, numeros, espacios y signos basicos como .,#/_-"
              />
            </div>
          </label>
          <label>
            <span>Proveedor</span>
            <div className="field-shell">
              <Icon name="wallet" size={18} />
              <input
                name="proveedor"
                defaultValue="CFE"
                maxLength="80"
                minLength="2"
                pattern="[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 .,#/_-]+"
                required
                title="Usa letras, numeros, espacios y signos basicos como .,#/_-"
              />
            </div>
          </label>
          <label>
            <span>Tipo</span>
            <div className="field-shell">
              <Icon name="check" size={18} />
              <select name="tipo" defaultValue="Contrato formal">
                <option>Contrato formal</option>
                <option>Compartido</option>
                <option>Incluido en renta</option>
              </select>
            </div>
          </label>
          <label>
            <span>Frecuencia</span>
            <div className="field-shell">
              <Icon name="clock" size={18} />
              <select name="frecuencia" defaultValue="Bimestral">
                <option>Mensual</option>
                <option>Bimestral</option>
                <option>Variable</option>
              </select>
            </div>
          </label>
          <label>
            <span>Monto estimado</span>
            <div className="field-shell">
              <Icon name="coin" size={18} />
              <input
                name="monto_estimado"
                inputMode="decimal"
                maxLength="11"
                onInput={handleMoneyInput}
                placeholder="1200.00"
                required
                type="text"
              />
            </div>
          </label>
          <label>
            <span>Proximo vencimiento</span>
            <div className="field-shell">
              <Icon name="calendar" size={18} />
              <input name="proximo_vencimiento" type="date" />
            </div>
          </label>
          <button className="btn btn-primary" disabled={saving || !selectedHogarId} type="submit">
            <Icon name="plus" size={18} />
            {saving ? 'Guardando...' : 'Agregar servicio'}
          </button>
          {error && <div className="alert error form-feedback">{error}</div>}
        </form>

        <div className="service-list">
          {servicios.length === 0 ? (
            <p className="empty-state">
              <Icon name="service" size={22} />
              Aun no hay servicios de luz en este hogar.
            </p>
          ) : (
            servicios.map((servicio) => (
              <article className="service-card" key={servicio.id}>
                <div className="service-icon">
                  <Icon name="service" size={20} />
                </div>
                <div>
                  <strong>{servicio.nombre}</strong>
                  <span>{servicio.proveedor || 'Sin proveedor'} - {servicio.frecuencia}</span>
                </div>
                <small>{servicio.estado}</small>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

export default Servicios;
