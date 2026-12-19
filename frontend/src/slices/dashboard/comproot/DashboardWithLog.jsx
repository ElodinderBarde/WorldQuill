import DashboardPage from '../ui/DashboardPage.jsx';
import { GameLogEntriesPanel, GameLogStatisticsPanel } from '@/slices/gamelog/ui/GameLogPanels.jsx';
import { useGameLogBoard } from '@/slices/gamelog/usecase/useGameLogBoard.js';

// Dashboard with the game log: log and statistics are panels of the dashboard grid (arranged and hidden like the
// tiles). The composition lives in comproot, so neither ui imports the other slice.
const LOG_PANELS = [
    { id: 'GAME_LOG', label: 'Spiel-Log', x: 0, w: 8, h: 9, render: ({ board }) => <GameLogEntriesPanel board={board} /> },
    { id: 'GAME_LOG_STATISTICS', label: 'Statistik', x: 8, w: 4, h: 9, render: ({ board }) => <GameLogStatisticsPanel board={board} /> },
];

export default function DashboardWithLog() {
    const board = useGameLogBoard();
    return <DashboardPage extraPanels={LOG_PANELS} panelProps={{ board }} />;
}
