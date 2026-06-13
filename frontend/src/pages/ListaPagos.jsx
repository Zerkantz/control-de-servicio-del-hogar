// Lista pagos con busqueda, filtro y acciones de mantenimiento.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { deletePago, getPagos } from '../api/pagosApi';
import Icon from '../components/Icon.jsx';
import TablaPagos from '../components/TablaPagos.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import './ListaPagos.css';

function ListaPagos() {
  const { selectedHogar, selectedHogarId } = useAuth();
  const [pagos, setPagos] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Todos');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadPagos() {
    setLoading(true);
    setError('');

    try {
      const data = await getPagos(selectedHogarId);
      setPagos(data);
    } catch {
      setError('No se pudieron cargar los pagos.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPagos();
  }, [selectedHogarId]);

  async function handleDelete(id) {
    const confirmed = window.confirm('Deseas eliminar este pago?');
    if (!confirmed) return;

    try {
      await deletePago(id);
      setPagos((current) => current.filter((pago) => pago.id !== id));
    } catch {
      setError('No se pudo eliminar el pago.');
    }
  }

  const filteredPagos = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return pagos.filter((pago) => {
      const matchesSearch = pago.servicio.toLowerCase().includes(searchText);
      const matchesFilter =
        filter === 'Todos' ||
        (filter === 'Pendientes' && pago.estado === 'Pendiente') ||
        (filter === 'Pagados' && pago.estado === 'Pagado');

      return matchesSearch && matchesFilter;
    });
  }, [filter, pagos, search]);

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Administracion</p>
          <h1>Lista de pagos</h1>
          <p>
            {selectedHogar
              ? `Pagos registrados para ${selectedHogar.nombre}.`
              : 'Selecciona o crea un hogar para consultar pagos.'}
          </p>
        </div>
        <Link className="btn btn-primary" to="/pagos/registrar">
          <Icon name="plus" size={19} />
          Registrar pago
        </Link>
      </div>

      <div className="toolbar">
        <label>
          <span><Icon name="search" size={17} /> Buscar servicio</span>
          <div className="input-shell">
            <Icon name="search" size={18} />
            <input
              type="search"
              placeholder="Agua, luz, internet..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </label>
        <label>
          <span><Icon name="filter" size={17} /> Estado</span>
          <div className="input-shell select-shell">
            <Icon name="filter" size={18} />
            <select value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option>Todos</option>
              <option>Pendientes</option>
              <option>Pagados</option>
            </select>
          </div>
        </label>
      </div>

      {error && <div className="alert error">{error}</div>}
      {loading ? (
        <div className="loading-box">Cargando pagos...</div>
      ) : (
        <TablaPagos pagos={filteredPagos} onDelete={handleDelete} />
      )}
    </section>
  );
}

export default ListaPagos;
