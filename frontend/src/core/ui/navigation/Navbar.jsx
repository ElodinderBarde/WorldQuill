import { useMemo, useState } from 'react';
import { NavLink, matchPath, useLocation } from 'react-router-dom';
import './Navbar.css';

/** A link is active on its own page and on the pages listed in activeFor (e.g. the NPC detail for "NPC's"). */
function isActiveLink(link, pathname, ownMatch) {
    return ownMatch || (link.activeFor ?? []).some((pattern) => matchPath({ path: pattern, end: false }, pathname) !== null);
}

/** Groups in their order, each with its links; a group without links (e.g. no right) is left out. */
function linksByGroup(groups, links) {
    return groups
        .map((group) => ({ ...group, links: links.filter((link) => link.group === group.id) }))
        .filter((group) => group.links.length > 0);
}

function NavGroup({ group, pathname, badges }) {
    return (
        <div className={group.compact ? 'nav-group nav-group--compact' : 'nav-group'} role="group" aria-label={group.label}>
            <span className="nav-group__label" aria-hidden="true">{group.label}</span>
            {group.links.map((link) => (
                // end on "/": otherwise Home would be active on every page.
                <NavLink key={link.to} to={link.to} end={link.to === '/'}
                         className={({ isActive }) => (isActiveLink(link, pathname, isActive) ? 'is-active' : undefined)}>
                    {link.label}
                    {badges[link.to]}
                </NavLink>
            ))}
        </div>
    );
}

const NO_BADGES = {};

/**
 * Top navigation. The comproot provides the links and their groups; each group is a framed block with its name.
 * The link of the current page is marked (class is-active, aria-current), so the page needs no title of its own.
 * On narrow screens the links fold behind "☰ Menü"; they fold again on every new page.
 *
 * @param {{ groups: Array<{ id: string, label: string, compact?: boolean }>,
 *           links: Array<{ to: string, label: string, group: string, activeFor?: string[] }>,
 *           badges?: Record<string, import('react').ReactNode>,
 *           afterLinks?: import('react').ReactNode,
 *           actions?: import('react').ReactNode }} props
 *   badges: element after the label of a link, by its path (e.g. the count of unread chat messages)
 *   afterLinks: element right after the link groups (e.g. the switch to Foundry)
 *   actions: buttons on the right side (settings, logout)
 */
export default function Navbar({ groups, links, badges = NO_BADGES, afterLinks, actions }) {
    const { pathname } = useLocation();
    const [openOn, setOpenOn] = useState(null);
    const menuOpen = openOn === pathname;
    const grouped = useMemo(() => linksByGroup(groups, links), [groups, links]);
    return (
        <header className="navbar">
            <button type="button" className="navbar-menu-toggle" aria-expanded={menuOpen} aria-controls="navbar-links"
                    onClick={() => setOpenOn(menuOpen ? null : pathname)}>
                <span aria-hidden="true">☰</span><span className="navbar-menu-toggle__text"> Menü</span>
            </button>
            <nav id="navbar-links" className={menuOpen ? 'nav is-open' : 'nav'}>
                {grouped.map((group) => <NavGroup key={group.id} group={group} pathname={pathname} badges={badges} />)}
                {afterLinks}
            </nav>
            {actions && <div className="navbar-actions">{actions}</div>}
        </header>
    );
}
