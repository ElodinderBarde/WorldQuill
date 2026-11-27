import { useState } from "react";

export default function GenCustomizable({onGenerate}) {
    const [lvlEnabled, setLvlEnabled] = useState(false);
    const [anzahlEnabled, setAnzahlEnabled] = useState(false);

    const [form, setForm] = useState({
        klasseErlaubt: false,
        manuelleKlasse: false,
        klasseWahl: "",
        subklasseWahl: "",
        lvlEnabled: false,
        lvl: "",
        manVolk: false,
        volkWahl: "",
        hatFamilie: false,
        anzahlEnabled: false,
        anzahl: "",
        manVorname: "",
        manNachname: "",
        clanZuweisen: "",
        clanRolle: "",
    });

    const set = (key) => (e) =>
        setForm(prev => ({ ...prev, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
    return (
        <div className="...">
            <form id="customNPCItems">
                <div className="grid grid-cols-2 gap-x-8 gap-y-3 items-center">

                    {/* Linke Spalte */}
                    <div className="flex items-center gap-2">
                        <input type="checkbox" id="klasseErlaubt" />
                        <label htmlFor="klasseErlaubt">Klasse erlauben</label>
                    </div>

                    {/* Rechte Spalte */}
                    <div className="flex items-center gap-2">
                        <label htmlFor="manVorname">Manueller Vorname</label>
                        <input type="text" id="manVorname" />
                    </div>

                    <div className="flex items-center gap-2">
                        <input type="checkbox" id="manuelleKlasse" />
                        <label htmlFor="manuelleKlasse">Manuelle Klasse</label>
                    </div>

                    <div className="flex items-center gap-2">
                        <label htmlFor="manNachname">Manueller Nachname</label>
                        <input type="text" id="manNachname" />
                    </div>

                    <select id="klasseWahl">
                        <option value="">Klasse wählen</option>
                        <option>Krieger</option>
                        <option>Magier</option>
                    </select>

                    <div className="flex items-center gap-2">
                        <label htmlFor="clanZuweisen">Clan zuweisen</label>
                        <select id="clanZuweisen">
                            <option value="">— wählen —</option>
                            <option>Eisenhand</option>
                        </select>
                    </div>

                    <select id="subklasseWahl">
                        <option value="">Subklasse wählen</option>
                        <option>Paladin</option>
                    </select>

                    <div className="flex items-center gap-2">
                        <label htmlFor="clanRolle">Clanrolle</label>
                        <input type="text" id="clanRolle" />
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="lvlCheck"
                            checked={lvlEnabled}
                            onChange={e => setLvlEnabled(e.target.checked)}
                        />
                        <label htmlFor="lvlCheck">Lvl.</label>
                        <input type="number" min={1} max={20} disabled={!lvlEnabled} />
                    </div>

                    <div /> {/* leere rechte Zelle */}

                    <div className="flex items-center gap-2">
                        <input type="checkbox" id="manVolk" />
                        <label htmlFor="manVolk">Manuelles Volk</label>
                    </div>

                    <div />

                    <select id="volkWahl">
                        <option value="">Volk wählen</option>
                        <option>Mensch</option>
                        <option>Elf</option>
                    </select>

                    <div />

                    <div className="flex items-center gap-2">
                        <input type="checkbox" id="hatFamilie" />
                        <label htmlFor="hatFamilie">Hat Familie</label>
                    </div>

                    <div />

                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="anzahlCheck"
                            checked={anzahlEnabled}
                            onChange={e => setAnzahlEnabled(e.target.checked)}
                        />
                        <label htmlFor="anzahlCheck">Anzahl Mitglieder</label>
                        <input type="number" min={1} disabled={!anzahlEnabled} />
                    </div>

                    <div />
                </div>
            </form>

            <div className="flex gap-2 mt-4">
                <button type="button">NPC Markierung wählen</button>
                <button type="button">Manuelles Bild hinzufügen</button>
                <button type="button" onClick={() => onGenerate(form)}>Generieren</button>
            </div>
        </div>
    );
}
