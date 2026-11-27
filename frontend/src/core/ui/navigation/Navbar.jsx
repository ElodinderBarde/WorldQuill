import { Link } from 'react-router-dom';
import './Navbar.css';

/**
 * Top navigation. The comproot provides the links.
 *
 * @param {{ links: Array<{ to: string, label: string }> }} props
 */
export default function Navbar({ links }) {
    return (
        <header className="navbar">
            <nav className="nav">
                {links.map((link) => <Link key={link.to} to={link.to}>{link.label}</Link>)}
            </nav>
        </header>
    );
}
