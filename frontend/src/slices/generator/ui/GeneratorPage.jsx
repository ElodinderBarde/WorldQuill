import { useRef } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { FAMILY_PLACEHOLDER, useNpcGenerator } from '../usecase/useNpcGenerator.js';
import GeneratorOptions from './GeneratorOptions.jsx';
import GeneratedNpcPreview from './GeneratedNpcPreview.jsx';
import FamilyView from './FamilyView.jsx';

// Buttons without function yet (TODO in the original page).
const notImplemented = () => {};

export default function GeneratorPage() {
    const gridRef = useRef(null);
    useGridStack(gridRef);
    const generator = useNpcGenerator();

    return (
        <div ref={gridRef} className="grid-stack">
            <GridItem id="customizable" x="0" y="0" w="6" h="3">
                <GeneratorOptions onGenerate={notImplemented} />
            </GridItem>

            <GridItem id="npcPreview" x="6" y="0" w="6" h="8">
                <GeneratedNpcPreview
                    npc={generator.generatedNpc}
                    imageUrl={generator.imageUrl}
                    onRegenerate={notImplemented}
                    onSave={notImplemented}
                />
            </GridItem>

            <GridItem id="familyPreview" x="0" y="3" w="6" h="5">
                <FamilyView familyData={FAMILY_PLACEHOLDER} treeImageUrl={null} onRegenerate={notImplemented} onSave={notImplemented} />
            </GridItem>
        </div>
    );
}
