import { NavLink, matchPath, useLocation } from 'react-router-dom';
import './Navbar.css';

/** A link is active on its own page and on the pages listed in activeFor (e.g. the NPC detail for "NPC's"). */
function isActiveLink(link, pathname, ownMatch) {
    return ownMatch || (link.activeFor ?? []).some((pattern) => matchPath({ path: pattern, end: false }, pathname) !== null);
}

/**
 * Top navigation. The comproot provides the links. The link of the current page is marked (class is-active,
 * aria-current), so the page needs no title of its own.
 *
 * @param {{ links: Array<{ to: string, label: string, activeFor?: string[] }>, actions?: import('react').ReactNode }} props
 *   actions: buttons on the right side (settings, logout)
 */
export default function Navbar({ links, actions }) {
    const { pathname } = useLocation();
    return (
        <header className="navbar">
            <nav className="nav">
                {links.map((link) => (
                    // end on "/": otherwise Home would be active on every page.
                    <NavLink key={link.to} to={link.to} end={link.to === '/'}
                             className={({ isActive }) => (isActiveLink(link, pathname, isActive) ? 'is-active' : undefined)}>
                        {link.label}
                    </NavLink>
                ))}
            </nav>
            {actions && <div className="navbar-actions">{actions}</div>}
        </header>
    );
}
