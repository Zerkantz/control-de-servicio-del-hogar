// Dashboard inicial con carrusel visual y resumen operativo debajo.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPagos } from '../api/pagosApi';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import './Inicio.css';

const serviceSlides = [
  {
    key: 'luz',
    label: 'Luz',
    icon: 'zap',
    image: `${import.meta.env.BASE_URL}carousel/cfe.jpg`,
    title: 'Servicio de luz',
    description: 'Monitorea recibos, vencimientos y variaciones de consumo electrico.'
  },
  {
    key: 'agua',
    label: 'Agua',
    icon: 'water',
    image: `${import.meta.env.BASE_URL}carousel/Serviciodeagua.jpg`,
    title: 'Servicio de agua',
    description: 'Controla pagos de agua, pipas o proveedores que abastecen tu hogar.'
  },
  {
    key: 'internet',
    label: 'Internet',
    icon: 'wifi',
    image: `${import.meta.env.BASE_URL}carousel/serviciodeinternet.jpg`,
    title: 'Servicio de internet',
    description: 'Da seguimiento a planes, recargas, servicios compartidos o contratos fijos.'
  }
];

function formatCurrency(value) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
  }).format(Number(value || 0));
}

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

function daysUntil(dateValue) {
  if (!dateValue) return null;
  const today = new Date();
  const target = new Date(`${String(dateValue).split('T')[0]}T00:00:00`);
  today.setHours(0, 0, 0, 0);
  return Math.ceil((target - today) / 86400000);
}

function describeDueDate(dateValue) {
  const days = daysUntil(dateValue);
  if (days === null) return 'Sin fecha';
  if (days < 0) return `Vencio hace ${Math.abs(days)} dias`;
  if (days === 0) return 'Vence hoy';
  if (days === 1) return 'Vence manana';
  return `Vence en ${days} dias`;
}

function getPaidDate(pago) {
  return new Date(`${String(pago.fecha_pago || pago.fecha_limite).split('T')[0]}T00:00:00`);
}

function sumPayments(items) {
  return items.reduce((total, pago) => total + Number(pago.monto || 0), 0);
}

function getCurrentMonthReport(pagos) {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const start = new Date(end.getFullYear(), end.getMonth(), 1);
  const previousEnd = new Date(start);
  previousEnd.setMilliseconds(-1);
  const previousStart = new Date(previousEnd.getFullYear(), previousEnd.getMonth(), 1);
  const paid = pagos.filter((pago) => pago.estado === 'Pagado');
  const current = paid.filter((pago) => {
    const date = getPaidDate(pago);
    return date >= start && date <= end;
  });
  const previous = paid.filter((pago) => {
    const date = getPaidDate(pago);
    return date >= previousStart && date <= previousEnd;
  });
  const total = sumPayments(current);
  const previousTotal = sumPayments(previous);
  const byService = serviceSlides.map((service) => ({
    ...service,
    total: sumPayments(current.filter((pago) => getServiceKey(pago) === service.key))
  }));

  return {
    byService,
    maxService: Math.max(...byService.map((item) => item.total), 1),
    previousTotal,
    saved: total < previousTotal ? previousTotal - total : 0,
    spentMore: total > previousTotal ? total - previousTotal : 0,
    total
  };
}

function Inicio() {
  const { selectedHogar, selectedHogarId } = useAuth();
  const [pagos, setPagos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    setLoading(true);
    setError('');
    getPagos(selectedHogarId)
      .then(setPagos)
      .catch(() => setError('No se pudieron cargar las estadisticas.'))
      .finally(() => setLoading(false));
  }, [selectedHogarId]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % serviceSlides.length);
    }, 5200);

    return () => window.clearInterval(timer);
  }, []);

  const currentSlide = serviceSlides[activeSlide];

  const nextDue = useMemo(
    () =>
      serviceSlides.map((service) => {
        const matches = pagos
          .filter((pago) => getServiceKey(pago) === service.key && pago.estado === 'Pendiente')
          .sort((a, b) => new Date(a.fecha_limite) - new Date(b.fecha_limite));

        return {
          ...service,
          pago: matches[0] || null
        };
      }),
    [pagos]
  );

  const comparisons = useMemo(
    () =>
      serviceSlides.map((service) => {
        const matches = pagos
          .filter((pago) => getServiceKey(pago) === service.key)
          .sort((a, b) => new Date(b.fecha_limite) - new Date(a.fecha_limite));
        const current = matches[0];
        const previous = matches[1];
        const diff = current && previous ? Number(current.monto) - Number(previous.monto) : 0;

        return {
          ...service,
          current,
          previous,
          diff
        };
      }),
    [pagos]
  );

  const monthReport = useMemo(() => getCurrentMonthReport(pagos), [pagos]);

  return (
    <section className="page-section home-page">
      {error && <div className="alert error">{error}</div>}

      <section className="image-carousel" aria-label="Carrusel de servicios">
        <div className="image-track" style={{ transform: `translateX(-${activeSlide * 100}%)` }}>
          {serviceSlides.map((slide) => (
            <article className="image-slide" key={slide.key}>
              <img alt={slide.label} src={slide.image} />
            </article>
          ))}
        </div>

        <div className="carousel-shade" />

        <div className="carousel-copy">
          <p className="eyebrow">Panel principal</p>
          <h1>{selectedHogar?.nombre || 'Control del hogar'}</h1>
          <h2>{currentSlide.title}</h2>
          <p>{currentSlide.description}</p>
        </div>

        <Link className="new-record-button" to="/pagos/registrar">
          <Icon name="plus" size={20} />
          Nuevo registro
        </Link>

        <div className="carousel-dots" aria-label="Indicador del carrusel">
          {serviceSlides.map((slide, index) => (
            <button
              className={activeSlide === index ? 'active' : ''}
              key={slide.key}
              type="button"
              onClick={() => setActiveSlide(index)}
            >
              <Icon name={slide.icon} size={17} />
              <span>{slide.label}</span>
            </button>
          ))}
        </div>
      </section>

      {loading ? (
        <div className="loading-box below-panel">Cargando datos...</div>
      ) : (
        <div className="home-insights">
          <section className="insight-section report-preview">
            <div className="section-heading">
              <p className="eyebrow">Resumen financiero</p>
              <h2>Gasto y ahorro del mes</h2>
            </div>
            <div className="preview-grid">
              <article className="preview-kpi">
                <Icon name="coin" size={23} />
                <span>Gasto mensual</span>
                <strong>{formatCurrency(monthReport.total)}</strong>
              </article>
              <article className="preview-kpi saving">
                <Icon name="trend" size={23} />
                <span>Ahorro vs mes anterior</span>
                <strong>{formatCurrency(monthReport.saved)}</strong>
              </article>
              <article className="preview-kpi over">
                <Icon name="wallet" size={23} />
                <span>Gasto adicional</span>
                <strong>{formatCurrency(monthReport.spentMore)}</strong>
              </article>
              <article className="preview-chart">
                {monthReport.byService.map((item) => (
                  <div className="mini-bar" key={item.key}>
                    <div>
                      <Icon name={item.icon} size={17} />
                      <span>{item.label}</span>
                    </div>
                    <strong>{formatCurrency(item.total)}</strong>
                    <i style={{ width: `${(item.total / monthReport.maxService) * 100}%` }} />
                  </div>
                ))}
              </article>
            </div>
          </section>

          <section className="insight-section">
            <div className="section-heading">
              <p className="eyebrow">Proximos vencimientos</p>
              <h2>Luz, agua e internet</h2>
            </div>
            <div className="due-grid">
              {nextDue.map((item) => (
                <article className={`due-card ${item.key}`} key={item.key}>
                  <div className="due-icon">
                    <Icon name={item.icon} size={24} />
                  </div>
                  <div>
                    <span>{item.label}</span>
                    <strong>{item.pago ? describeDueDate(item.pago.fecha_limite) : 'Sin pendiente'}</strong>
                    <p>
                      {item.pago
                        ? `${formatCurrency(item.pago.monto)} · ${item.pago.proveedor || item.label}`
                        : 'No hay vencimientos activos.'}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="insight-section">
            <div className="section-heading">
              <p className="eyebrow">Comparaciones</p>
              <h2>Pagos anteriores</h2>
            </div>
            <div className="comparison-grid">
              {comparisons.map((item) => (
                <article className="comparison-card" key={item.key}>
                  <div className="comparison-head">
                    <Icon name={item.icon} size={22} />
                    <strong>{item.label}</strong>
                  </div>
                  <div className="comparison-values">
                    <span>Actual</span>
                    <b>{item.current ? formatCurrency(item.current.monto) : '-'}</b>
                    <span>Anterior</span>
                    <b>{item.previous ? formatCurrency(item.previous.monto) : '-'}</b>
                  </div>
                  <p className={item.diff > 0 ? 'up' : item.diff < 0 ? 'down' : ''}>
                    <Icon name="trend" size={17} />
                    {item.current && item.previous
                      ? `${item.diff >= 0 ? '+' : ''}${formatCurrency(item.diff)} vs anterior`
                      : 'Aun faltan datos para comparar'}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

export default Inicio;
