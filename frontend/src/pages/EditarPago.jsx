// Pantalla para editar un pago existente.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getPago, updatePago } from '../api/pagosApi';
import PagoForm from './shared/PagoForm.jsx';

function normalizePago(pago) {
  return {
    hogar_id: pago.hogar_id || '',
    servicio_id: pago.servicio_id || '',
    servicio: pago.servicio || '',
    proveedor: pago.proveedor || '',
    monto: pago.monto || '',
    fecha_limite: String(pago.fecha_limite || '').split('T')[0],
    fecha_pago: String(pago.fecha_pago || '').split('T')[0],
    estado: pago.estado || 'Pendiente',
    notas: pago.notas || ''
  };
}

function EditarPago() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [initialValues, setInitialValues] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getPago(id)
      .then((pago) => setInitialValues(normalizePago(pago)))
      .catch(() => setError('No se pudo cargar el pago solicitado.'));
  }, [id]);

  async function handleSubmit(values) {
    setSaving(true);
    setError('');

    try {
      await updatePago(id, values);
      navigate('/pagos');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'No se pudo actualizar el pago.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="page-section">
      <div className="page-heading compact">
        <div>
          <p className="eyebrow">Edicion</p>
          <h1>Editar pago</h1>
        </div>
      </div>

      {!initialValues && !error && <div className="loading-box">Cargando pago...</div>}
      {error && !initialValues && (
        <div className="form-card">
          <div className="alert error">{error}</div>
          <Link className="btn btn-secondary" to="/pagos">
            Volver a pagos
          </Link>
        </div>
      )}
      {initialValues && (
        <PagoForm
          error={error}
          initialValues={initialValues}
          onSubmit={handleSubmit}
          saving={saving}
          submitLabel="Guardar cambios"
        />
      )}
    </section>
  );
}

export default EditarPago;
