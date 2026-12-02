import { useRef } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import InWorkPanel from './InWorkPanel.jsx';
import FeedbackPanel from './FeedbackPanel.jsx';
import './Info.css';

const SCROLLING = { overflowY: 'auto' };

/** Tab "Info": what is in work, and suggestions and bug reports of all users. */
export default function InfoPage() {
    const gridRef = useRef(null);
    useGridStack(gridRef);

    return (
        <div className="grid-stack" ref={gridRef}>
            <GridItem id="infoInWork" x="0" y="0" w="3" h="11" contentStyle={SCROLLING}>
                <InWorkPanel />
            </GridItem>
            <GridItem id="infoFeedback" x="3" y="0" w="9" h="11" contentStyle={SCROLLING}>
                <FeedbackPanel />
            </GridItem>
        </div>
    );
}
