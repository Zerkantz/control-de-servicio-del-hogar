// Tabla reutilizable para mostrar pagos y acciones.
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import './TablaPagos.css';

function formatCurrency(value) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
  }).format(Number(value));
}

function formatDate(value) {
  if (!value) return '';
  const [date] = String(value).split('T');
  return date;
}

function TablaPagos({ pagos, onDelete }) {
  if (pagos.length === 0) {
    return (
      <p className="empty-state">
        <Icon name="search" size={22} />
        No hay pagos que coincidan con la busqueda.
      </p>
    );
  }

  return (
    <div className="table-wrap">
      <table className="pagos-table">
        <thead>
          <tr>
            <th>Servicio</th>
            <th>Monto</th>
            <th>Fecha limite</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {pagos.map((pago) => (
            <tr key={pago.id}>
              <td data-label="Servicio">
                <span className="service-cell">
                  <span className="service-icon">
                    <Icon name="service" size={18} />
                  </span>
                  {pago.servicio}
                </span>
              </td>
              <td data-label="Monto">{formatCurrency(pago.monto)}</td>
              <td data-label="Fecha limite">{formatDate(pago.fecha_limite)}</td>
              <td data-label="Estado">
                <span className={`status-badge ${pago.estado === 'Pagado' ? 'paid' : 'pending'}`}>
                  {pago.estado}
                </span>
              </td>
              <td data-label="Acciones">
                <div className="table-actions">
                  <Link className="btn btn-secondary" to={`/pagos/editar/${pago.id}`}>
                    <Icon name="edit" size={17} />
                    Editar
                  </Link>
                  <button className="btn btn-danger" type="button" onClick={() => onDelete(pago.id)}>
                    <Icon name="trash" size={17} />
                    Eliminar
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TablaPagos;
