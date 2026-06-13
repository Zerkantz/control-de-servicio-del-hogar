// Pantalla para crear un nuevo pago.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPago } from '../api/pagosApi';
import { useAuth } from '../context/AuthContext.jsx';
import PagoForm from './shared/PagoForm.jsx';

function RegistrarPago() {
  const { selectedHogarId } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(values) {
    setSaving(true);
    setError('');

    try {
      await createPago(values);
      navigate('/pagos');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'No se pudo registrar el pago.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="page-section">
      <div className="page-heading compact">
        <div>
          <p className="eyebrow">Nuevo registro</p>
          <h1>Registrar pago</h1>
        </div>
      </div>
      <PagoForm
        error={error}
        initialValues={{
          hogar_id: selectedHogarId,
          servicio: '',
          servicio_id: '',
          proveedor: '',
          monto: '',
          fecha_limite: '',
          fecha_pago: '',
          estado: 'Pendiente',
          notas: ''
        }}
        onSubmit={handleSubmit}
        saving={saving}
        submitLabel="Guardar pago"
      />
    </section>
  );
}

export default RegistrarPago;
