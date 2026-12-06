import { Link } from 'react-router';
import logoDark from '../assets/logo-mark.png';
import logoLight from '../assets/logo-mark-light.png';

/** Logo + nombre. tone="light" para fondos azules (nube blanca), "dark" para fondos claros. */
export default function Brand({ to = '/', tone = 'light' }) {
  return (
    <Link to={to} className={`brand ${tone === 'dark' ? 'on-light' : ''}`} aria-label="PadelCloud, inicio">
      <span className="brand-mark">
        <img src={tone === 'dark' ? logoDark : logoLight} alt="" />
      </span>
      <span>
        Padel<b>Cloud</b>
      </span>
    </Link>
  );
}
