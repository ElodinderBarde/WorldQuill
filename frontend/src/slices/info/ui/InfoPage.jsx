import { useRef } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { INFO_TEXT_KEY } from '../framework/api/infoGateway.js';
import PatchNotesPanel from './PatchNotesPanel.jsx';
import InfoTextPanel from './InfoTextPanel.jsx';
import FeedbackPanel from './FeedbackPanel.jsx';
import './Info.css';

const SCROLLING = { overflowY: 'auto' };

/** Tab "Info": what is in work, the patch notes in an own item below it (removable), and suggestions and bug reports of all users. */
export default function InfoPage() {
    const gridRef = useRef(null);
    useGridStack(gridRef);

    return (
        <div className="grid-stack" ref={gridRef}>
            <GridItem id="infoInWork" x="0" y="0" w="3" h="6" contentStyle={SCROLLING}>
                <InfoTextPanel textKey={INFO_TEXT_KEY.IN_WORK} title="In Arbeit" todoForm />
            </GridItem>
            <GridItem id="infoPatchNotes" x="0" y="6" w="3" h="5" contentStyle={SCROLLING}>
                <PatchNotesPanel />
            </GridItem>
            <GridItem id="infoFeedback" x="3" y="0" w="9" h="11" contentStyle={SCROLLING}>
                <FeedbackPanel />
            </GridItem>
        </div>
    );
}
