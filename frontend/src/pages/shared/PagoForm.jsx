// Formulario compartido para registrar y editar pagos.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getServicios } from '../../api/serviciosApi';
import Icon from '../../components/Icon.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatMoneyInput, parseMoney } from '../../utils/money';
import {
  cleanText,
  firstError,
  futureInputValue,
  todayInputValue,
  validateAmount,
  validateDate,
  validateText
} from '../../utils/validation';
import './PagoForm.css';

function PagoForm({ error, initialValues, onSubmit, saving, submitLabel }) {
  const { selectedHogarId } = useAuth();
  const [servicios, setServicios] = useState([]);
  const [clientError, setClientError] = useState('');

  function handleMoneyInput(event) {
    event.target.value = formatMoneyInput(event.target.value);
  }

  function validatePaymentBeforeLimit(paymentDate, limitDate) {
    if (!paymentDate || !limitDate) return '';
    return paymentDate >= limitDate ? 'Fecha limite debe ser posterior a la fecha de pago.' : '';
  }

  useEffect(() => {
    const hogarId = initialValues.hogar_id || selectedHogarId;
    if (!hogarId) return;

    getServicios(hogarId)
      .then(setServicios)
      .catch(() => setServicios([]));
  }, [initialValues.hogar_id, selectedHogarId]);

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const servicioId = formData.get('servicio_id');
    const selectedService = servicios.find((servicio) => String(servicio.id) === String(servicioId));
    const estado = formData.get('estado');
    const manualService = cleanText(formData.get('servicio'));
    const fechaPago = formData.get('fecha_pago');
    const validationError = firstError([
      !formData.get('hogar_id') ? 'Selecciona un hogar antes de registrar un pago.' : '',
      !servicioId ? validateText(manualService, 'Nombre manual del servicio', { min: 3, max: 50 }) : '',
      validateText(formData.get('proveedor'), 'Proveedor', { min: 2, max: 80, required: false }),
      validateAmount(formData.get('monto')),
      validateDate(formData.get('fecha_limite'), 'Fecha limite', {
        allowPast: false,
        allowFuture: true,
        maxFutureYears: 1
      }),
      estado === 'Pagado' && !fechaPago ? 'La fecha de pago es obligatoria cuando el estado es Pagado.' : '',
      validateDate(fechaPago, 'Fecha de pago', { required: false, allowFuture: false }),
      validatePaymentBeforeLimit(fechaPago, formData.get('fecha_limite')),
      validateText(formData.get('notas'), 'Notas', { min: 0, max: 255, required: false })
    ]);

    if (validationError) {
      setClientError(validationError);
      return;
    }

    setClientError('');

    onSubmit({
      hogar_id: formData.get('hogar_id'),
      servicio_id: servicioId || null,
      servicio: selectedService?.nombre || manualService,
      proveedor: cleanText(formData.get('proveedor')),
      monto: parseMoney(formData.get('monto')),
      fecha_limite: formData.get('fecha_limite'),
      fecha_pago: fechaPago,
      estado,
      notas: cleanText(formData.get('notas'))
    });
  }

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <input name="hogar_id" type="hidden" defaultValue={initialValues.hogar_id || selectedHogarId} />

      <label>
        <span><Icon name="service" size={17} /> Servicio de luz</span>
        <div className="field-shell">
          <Icon name="service" size={18} />
          <select name="servicio_id" defaultValue={initialValues.servicio_id || ''}>
            <option value="">Captura manual</option>
            {servicios.map((servicio) => (
              <option key={servicio.id} value={servicio.id}>
                {servicio.nombre}
              </option>
            ))}
          </select>
        </div>
      </label>

      <label>
        <span><Icon name="service" size={17} /> Nombre manual</span>
        <div className="field-shell">
          <Icon name="service" size={18} />
          <input
            name="servicio"
            defaultValue={initialValues.servicio}
            maxLength="50"
            minLength="3"
            pattern="[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 .,#/_-]+"
            placeholder="Servicio CFE"
            title="Usa letras, numeros, espacios y signos basicos como .,#/_-"
          />
        </div>
      </label>

      <label>
        <span><Icon name="wallet" size={17} /> Proveedor</span>
        <div className="field-shell">
          <Icon name="wallet" size={18} />
          <input
            name="proveedor"
            defaultValue={initialValues.proveedor}
            maxLength="80"
            pattern="[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 .,#/_-]+"
            placeholder="CFE"
            title="Usa letras, numeros, espacios y signos basicos como .,#/_-"
          />
        </div>
      </label>

      <label>
        <span><Icon name="coin" size={17} /> Monto</span>
        <div className="field-shell">
          <Icon name="coin" size={18} />
          <input
            name="monto"
            defaultValue={initialValues.monto ? formatMoneyInput(initialValues.monto) : ''}
            inputMode="decimal"
            maxLength="11"
            max="99999999.99"
            placeholder="0.00"
            required
            type="text"
            onInput={handleMoneyInput}
          />
        </div>
      </label>

      <label>
        <span><Icon name="calendar" size={17} /> Fecha limite</span>
        <div className="field-shell">
          <Icon name="calendar" size={18} />
          <input
            name="fecha_limite"
            defaultValue={initialValues.fecha_limite}
            max={futureInputValue(1)}
            min={todayInputValue()}
            required
            type="date"
          />
        </div>
      </label>

      <label>
        <span><Icon name="calendar" size={17} /> Fecha de pago</span>
        <div className="field-shell">
          <Icon name="calendar" size={18} />
          <input name="fecha_pago" defaultValue={initialValues.fecha_pago} max={todayInputValue()} type="date" />
        </div>
      </label>

      <label>
        <span><Icon name="check" size={17} /> Estado</span>
        <div className="field-shell">
          <Icon name="check" size={18} />
          <select name="estado" defaultValue={initialValues.estado} required>
            <option value="Pendiente">Pendiente</option>
            <option value="Pagado">Pagado</option>
          </select>
        </div>
      </label>

      <label>
        <span>Notas</span>
        <div className="field-shell text-shell">
          <Icon name="edit" size={18} />
          <textarea
            name="notas"
            defaultValue={initialValues.notas}
            maxLength="255"
            placeholder="Referencia, lectura, comentario..."
          />
        </div>
      </label>

      <div className="form-actions">
        {(clientError || error) && <div className="alert error form-feedback">{clientError || error}</div>}
        <button className="btn btn-primary" disabled={saving} type="submit">
          <Icon name={saving ? 'clock' : 'check'} size={18} />
          {saving ? 'Guardando...' : submitLabel}
        </button>
        <Link className="btn btn-secondary" to="/pagos">
          Cancelar
        </Link>
      </div>
    </form>
  );
}

export default PagoForm;
