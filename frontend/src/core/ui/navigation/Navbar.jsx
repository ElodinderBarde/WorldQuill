import { Link } from 'react-router-dom';
import './Navbar.css';

/**
 * Top navigation. The comproot provides the links.
 *
 * @param {{ links: Array<{ to: string, label: string }>, actions?: import('react').ReactNode }} props
 *   actions: buttons on the right side (settings, logout)
 */
export default function Navbar({ links, actions }) {
    return (
        <header className="navbar">
            <nav className="nav">
                {links.map((link) => <Link key={link.to} to={link.to}>{link.label}</Link>)}
            </nav>
            {actions && <div className="navbar-actions">{actions}</div>}
        </header>
    );
}
