// src/pages/Generator.jsx
import { useEffect, useRef, useState } from "react";
import { GridStack } from "gridstack";
import Navbar from "@/components/navbar";
import GenCustomizable from "@/components/Generator/Customizable/GenCustomizable.jsx";
import FamilyView from "@/components/Generator/familyTree/GenFamTree.jsx";
import GenNpcPreview from "@/components/Generator/Preview/NpcPreview.jsx";

const FAMILY_DATA_PLACEHOLDER = {
    Kinder: [
        { name: "Fabian Riverstone", alter: 152 },
        { name: "Laura Riverstone",  alter: 220 },
    ],
    Eltern: [
        { name: "Elharo Riverstone",  alter: 852 },
        { name: "Loralei Riverstone", alter: 920 },
    ],
    Geschwister: [
        { name: "Karmalia Riverstone", alter: 515 },
        { name: "Filan Riverstone",    alter: 390 },
    ],
    Partner: [
        { name: "Samaria Riverstone", alter: 480 },
    ],
};

export default function Generator() {
    const gridRef      = useRef(null);
    const gridInstance = useRef(null);
    const [npcs, setNpcs] = useState([]);
    const [generatedNpc, setGeneratedNpc] = useState(null);
    const [npcImageUrl,  setNpcImageUrl]  = useState(null);
    const [familyData,   setFamilyData]   = useState(null);

    const handleGenerate = async (form) => {
        const req = {
            firstnameId:  form.manVorname   ? null : null,  // Text→ID-Mapping TODO
            lastnameId:   form.manNachname  ? null : null,
            raceId:       form.volkWahl     || null,
            classId:      form.klasseWahl   || null,
            subclassId:   form.subklasseWahl|| null,
            levelId:      form.lvlEnabled   ? form.lvl : null,
            clanId:       form.clanZuweisen || null,
            clanPosition: form.clanRolle    || null,
            hatFamilie:   form.hatFamilie,
            familyMemberCount: form.anzahlEnabled ? form.anzahl : null,
        };

        const res  = await fetch("http://localhost:8081/api/npc-generator/preview", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(req),
        });
        const data = await res.json();
        setGeneratedNpc(data);
    };

    const handleSaveNpc = async () => {
        // NpcWriteDTO aus generatedNpc bauen — IDs sind hier nicht mehr vorhanden
        // → dieser Schritt braucht einen separaten Mapping-Ansatz, siehe unten
    };
    const fetchFilteredNpcs = async (filterParams = {}) => {
        try {
            const query    = new URLSearchParams(filterParams).toString();
            const response = await fetch(`http://localhost:8081/api/npcs/dto/filter?${query}`);
            const data     = await response.json();
            setNpcs(data);
        } catch (error) {
            console.error("Fehler beim Laden der NPCs:", error);
        }
    };

    useEffect(() => {
        const grid = GridStack.init(
            {
                column: 12,
                margin: 5,
                cellHeight: 100,
                staticGrid: true,
                disableResize: true,
                disableDrag: true,
            },
            gridRef.current
        );
        gridInstance.current = grid;
    }, []);

    useEffect(() => {
        fetchFilteredNpcs();
    }, []);

    return (
        <div ref={gridRef} className="grid-stack">
            <Navbar />

            <div
                id="customizable"
                className="grid-stack-item"
                gs-x="0" gs-y="0" gs-w="6" gs-h="3"
            >
                <div className="grid-stack-item-content">
                    <GenCustomizable onGenerate={(formData) => { /* TODO: API-Call */ }} />
                </div>
            </div>

            <div id="npcPreview" className="grid-stack-item"
                 gs-x="6" gs-y="0" gs-w="6" gs-h="8">
                <div className="grid-stack-item-content">
                    <GenNpcPreview
                        npc={generatedNpc}
                        imageUrl={npcImageUrl}
                        onRegenerate={() => { /* TODO */ }}
                        onSave={() => { /* TODO */ }}
                    />
                </div>
            </div>

            <div
                id="familyPreview"
                className="grid-stack-item"
                gs-x="0" gs-y="3" gs-w="6" gs-h="5"
            >
                <div className="grid-stack-item-content">
                    <FamilyView
                        familyData={FAMILY_DATA_PLACEHOLDER}
                        treeImageUrl={null}
                        onRegenerate={() => {}}
                        onSave={() => {}}
                    />                </div>
            </div>
        </div>
    );
}