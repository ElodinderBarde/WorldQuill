import { useRef } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { useNpcGenerator } from '../usecase/useNpcGenerator.js';
import GeneratorOptions from './GeneratorOptions.jsx';
import GeneratedNpcPreview from './GeneratedNpcPreview.jsx';
import FamilyView from './FamilyView.jsx';
import './Generator.css';

export default function GeneratorPage() {
    const gridRef = useRef(null);
    useGridStack(gridRef);
    const generator = useNpcGenerator();

    return (
        <div ref={gridRef} className="grid-stack">
            <GridItem id="customizable" x="0" y="0" w="8" h="7">
                <GeneratorOptions generator={generator} />
            </GridItem>

            <GridItem id="npcPreview" x="8" y="0" w="4" h="12">
                <GeneratedNpcPreview generator={generator} />
            </GridItem>

            <GridItem id="familyPreview" x="0" y="7" w="8" h="5">
                <FamilyView generator={generator} />
            </GridItem>
        </div>
    );
}
