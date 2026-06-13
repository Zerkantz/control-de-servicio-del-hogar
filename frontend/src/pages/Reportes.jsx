// Reportes de gasto, ahorro y comportamiento por periodo.
import { useEffect, useMemo, useState } from 'react';
import { getPagos } from '../api/pagosApi';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import './Reportes.css';

const serviceMeta = {
  luz: { label: 'Luz', icon: 'zap' },
  agua: { label: 'Agua', icon: 'water' },
  internet: { label: 'Internet', icon: 'wifi' }
};

function normalize(value) {
  return String(value || '').toLowerCase();
}

function getServiceKey(pago) {
  const text = normalize(`${pago.servicio} ${pago.proveedor} ${pago.categoria}`);
  if (text.includes('agua')) return 'agua';
  if (text.includes('internet') || text.includes('telmex') || text.includes('izzi') || text.includes('totalplay')) {
    return 'internet';
  }
  return 'luz';
}

function formatCurrency(value) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

function getPaidDate(pago) {
  return new Date(`${String(pago.fecha_pago || pago.fecha_limite).split('T')[0]}T00:00:00`);
}

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function monthLabel(key) {
  const [year, month] = key.split('-');
  return new Intl.DateTimeFormat('es-MX', { month: 'short' }).format(new Date(Number(year), Number(month) - 1, 1));
}

function getRange(period) {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const start = new Date(end);

  if (period === 'mes') {
    start.setDate(1);
  } else if (period === 'semestre') {
    start.setMonth(start.getMonth() - 5, 1);
  } else {
    start.setMonth(0, 1);
  }

  start.setHours(0, 0, 0, 0);
  const previousEnd = new Date(start);
  previousEnd.setMilliseconds(-1);
  const previousStart = new Date(start);
  previousStart.setTime(previousEnd.getTime() - (end - start));

  return { start, end, previousStart, previousEnd };
}

function sumPayments(pagos) {
  return pagos.reduce((total, pago) => total + Number(pago.monto || 0), 0);
}

function Reportes() {
  const { selectedHogar, selectedHogarId } = useAuth();
  const [pagos, setPagos] = useState([]);
  const [period, setPeriod] = useState('semestre');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    getPagos(selectedHogarId)
      .then(setPagos)
      .catch(() => setError('No se pudieron cargar los reportes.'))
      .finally(() => setLoading(false));
  }, [selectedHogarId]);

  const report = useMemo(() => {
    const range = getRange(period);
    const paid = pagos.filter((pago) => pago.estado === 'Pagado');
    const current = paid.filter((pago) => {
      const date = getPaidDate(pago);
      return date >= range.start && date <= range.end;
    });
    const previous = paid.filter((pago) => {
      const date = getPaidDate(pago);
      return date >= range.previousStart && date <= range.previousEnd;
    });

    const total = sumPayments(current);
    const previousTotal = sumPayments(previous);
    const diff = total - previousTotal;

    const byService = Object.entries(serviceMeta).map(([key, meta]) => {
      const servicePayments = current.filter((pago) => getServiceKey(pago) === key);
      return {
        key,
        ...meta,
        total: sumPayments(servicePayments)
      };
    });

    const monthlyMap = new Map();
    current.forEach((pago) => {
      const key = monthKey(getPaidDate(pago));
      monthlyMap.set(key, (monthlyMap.get(key) || 0) + Number(pago.monto || 0));
    });

    const monthly = Array.from(monthlyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, totalValue]) => ({ key, label: monthLabel(key), total: totalValue }));

    return {
      byService,
      current,
      diff,
      maxMonth: Math.max(...monthly.map((item) => item.total), 1),
      maxService: Math.max(...byService.map((item) => item.total), 1),
      monthly,
      previousTotal,
      saved: diff < 0 ? Math.abs(diff) : 0,
      spentMore: diff > 0 ? diff : 0,
      total
    };
  }, [pagos, period]);

  return (
    <section className="page-section reports-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Analitica del hogar</p>
          <h1>Reportes de servicios</h1>
          <p>
            {selectedHogar
              ? `Gasto y ahorro de ${selectedHogar.nombre} por periodo.`
              : 'Selecciona un hogar para analizar sus servicios.'}
          </p>
        </div>
        <div className="period-control">
          <button className={period === 'mes' ? 'active' : ''} type="button" onClick={() => setPeriod('mes')}>
            Mes
          </button>
          <button className={period === 'semestre' ? 'active' : ''} type="button" onClick={() => setPeriod('semestre')}>
            6 meses
          </button>
          <button className={period === 'anio' ? 'active' : ''} type="button" onClick={() => setPeriod('anio')}>
            Ano
          </button>
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}
      {loading ? (
        <div className="loading-box">Calculando reportes...</div>
      ) : (
        <>
          <div className="report-kpis">
            <article>
              <Icon name="coin" size={24} />
              <span>Gasto del periodo</span>
              <strong>{formatCurrency(report.total)}</strong>
            </article>
            <article className="saving">
              <Icon name="trend" size={24} />
              <span>Ahorro vs anterior</span>
              <strong>{formatCurrency(report.saved)}</strong>
            </article>
            <article className="over">
              <Icon name="wallet" size={24} />
              <span>Gasto adicional</span>
              <strong>{formatCurrency(report.spentMore)}</strong>
            </article>
            <article>
              <Icon name="report" size={24} />
              <span>Pagos analizados</span>
              <strong>{report.current.length}</strong>
            </article>
          </div>

          <div className="report-grid">
            <section className="report-panel">
              <div className="section-heading">
                <p className="eyebrow">Por servicio</p>
                <h2>Distribucion de gasto</h2>
              </div>
              <div className="bar-list">
                {report.byService.map((item) => (
                  <div className="bar-row" key={item.key}>
                    <div className="bar-label">
                      <Icon name={item.icon} size={18} />
                      <span>{item.label}</span>
                    </div>
                    <div className="bar-track">
                      <span style={{ width: `${(item.total / report.maxService) * 100}%` }} />
                    </div>
                    <strong>{formatCurrency(item.total)}</strong>
                  </div>
                ))}
              </div>
            </section>

            <section className="report-panel">
              <div className="section-heading">
                <p className="eyebrow">Tendencia</p>
                <h2>Gasto por mes</h2>
              </div>
              <div className="month-chart">
                {report.monthly.length === 0 ? (
                  <p className="empty-report">No hay pagos pagados en este periodo.</p>
                ) : (
                  report.monthly.map((item) => (
                    <div className="month-bar" key={item.key}>
                      <span style={{ height: `${Math.max((item.total / report.maxMonth) * 100, 8)}%` }} />
                      <b>{item.label}</b>
                      <small>{formatCurrency(item.total)}</small>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </section>
  );
}

export default Reportes;
