import { useState } from 'react';
import { NavLink, matchPath, useLocation } from 'react-router-dom';
import './Navbar.css';

/** A link is active on its own page and on the pages listed in activeFor (e.g. the NPC detail for "NPC's"). */
function isActiveLink(link, pathname, ownMatch) {
    return ownMatch || (link.activeFor ?? []).some((pattern) => matchPath({ path: pattern, end: false }, pathname) !== null);
}

/**
 * Top navigation. The comproot provides the links. The link of the current page is marked (class is-active,
 * aria-current), so the page needs no title of its own. On narrow screens the links fold behind "☰ Menü";
 * they fold again on every new page.
 *
 * @param {{ links: Array<{ to: string, label: string, activeFor?: string[] }>, actions?: import('react').ReactNode }} props
 *   actions: buttons on the right side (settings, logout)
 */
export default function Navbar({ links, actions }) {
    const { pathname } = useLocation();
    const [openOn, setOpenOn] = useState(null);
    const menuOpen = openOn === pathname;
    return (
        <header className="navbar">
            <button type="button" className="navbar-menu-toggle" aria-expanded={menuOpen} aria-controls="navbar-links"
                    onClick={() => setOpenOn(menuOpen ? null : pathname)}>
                ☰ Menü
            </button>
            <nav id="navbar-links" className={menuOpen ? 'nav is-open' : 'nav'}>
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
