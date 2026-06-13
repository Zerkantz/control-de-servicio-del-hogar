// Genera migas de pan segun la ruta activa.
import { Link, useLocation } from 'react-router-dom';
import './Breadcrumb.css';

const routeCrumbs = {
  '/': [{ label: 'Inicio', to: '/' }],
  '/pagos': [
    { label: 'Inicio', to: '/' },
    { label: 'Pagos', to: '/pagos' },
    { label: 'Lista', to: '/pagos' }
  ],
  '/pagos/registrar': [
    { label: 'Inicio', to: '/' },
    { label: 'Pagos', to: '/pagos' },
    { label: 'Registrar', to: '/pagos/registrar' }
  ],
  '/hogares': [
    { label: 'Inicio', to: '/' },
    { label: 'Hogares', to: '/hogares' }
  ],
  '/servicios': [
    { label: 'Inicio', to: '/' },
    { label: 'Servicios', to: '/servicios' },
    { label: 'Luz', to: '/servicios' }
  ],
  '/reportes': [
    { label: 'Inicio', to: '/' },
    { label: 'Reportes', to: '/reportes' }
  ]
};

function getCrumbs(pathname) {
  if (pathname.startsWith('/pagos/editar/')) {
    return [
      { label: 'Inicio', to: '/' },
      { label: 'Pagos', to: '/pagos' },
      { label: 'Editar', to: pathname }
    ];
  }

  return routeCrumbs[pathname] || routeCrumbs['/'];
}

function Breadcrumb() {
  const { pathname } = useLocation();
  const crumbs = getCrumbs(pathname);

  return (
    <nav className="breadcrumb" aria-label="Migas de pan">
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1;

        return (
          <span className="breadcrumb-item" key={`${crumb.label}-${crumb.to}`}>
            {isLast ? <span>{crumb.label}</span> : <Link to={crumb.to}>{crumb.label}</Link>}
            {!isLast && <span className="breadcrumb-separator">›</span>}
          </span>
        );
      })}
    </nav>
  );
}

export default Breadcrumb;

