import DashboardPage from '../ui/DashboardPage.jsx';
import GameLogPage from '@/slices/gamelog/ui/GameLogPage.jsx';

// Dashboard and game log share one page: the figure tiles above, log and statistics below.
// The composition lives in comproot, so neither ui imports the other slice.
export default function DashboardWithLog() {
    return (
        <>
            <DashboardPage />
            <section className="dashboard-log" aria-label="Spiel-Log">
                <GameLogPage />
            </section>
        </>
    );
}
