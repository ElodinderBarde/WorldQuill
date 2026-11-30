import { Link } from 'react-router-dom';
import './Tour.css';

/**
 * Short explanation of every page. A click on a page name opens the page and calls onNavigate.
 *
 * @param {{ stops: Array<{ to: string, label: string, text: string }>, onNavigate?: () => void }} props
 */
export default function TourList({ stops, onNavigate }) {
    return (
        <dl className="tour-list">
            {stops.map((stop) => (
                <div key={stop.to} className="tour-list__stop">
                    <dt><Link to={stop.to} onClick={onNavigate}>{stop.label}</Link></dt>
                    <dd>{stop.text}</dd>
                </div>
            ))}
        </dl>
    );
}
