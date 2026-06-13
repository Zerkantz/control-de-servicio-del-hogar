// Barra de navegacion principal de la aplicacion.
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from './Icon.jsx';
import './Navbar.css';

function Navbar() {
  const { hogares, logout, selectHogar, selectedHogarId, user } = useAuth();

  return (
    <header className="navbar">
      <NavLink to="/" className="brand">
        <span className="brand-mark">
          <Icon name="home" size={22} />
        </span>
        Control Hogar
      </NavLink>
      <nav className="nav-links" aria-label="Navegacion principal">
        <NavLink to="/" end>
          <Icon name="chart" size={18} />
          Inicio
        </NavLink>
        <NavLink to="/pagos">
          <Icon name="wallet" size={18} />
          Pagos
        </NavLink>
        <NavLink to="/servicios">
          <Icon name="service" size={18} />
          Servicios
        </NavLink>
        <NavLink to="/hogares">
          <Icon name="home" size={18} />
          Hogares
        </NavLink>
        <NavLink to="/reportes">
          <Icon name="report" size={18} />
          Reportes
        </NavLink>
        <NavLink to="/pagos/registrar">
          <Icon name="plus" size={18} />
          Registrar
        </NavLink>
      </nav>
      <div className="session-tools">
        <select value={selectedHogarId} onChange={(event) => selectHogar(event.target.value)}>
          {hogares.map((hogar) => (
            <option key={hogar.id} value={hogar.id}>
              {hogar.nombre}
            </option>
          ))}
        </select>
        <span>{user?.nombre}</span>
        <button type="button" onClick={logout}>
          Salir
        </button>
      </div>
    </header>
  );
}

export default Navbar;
