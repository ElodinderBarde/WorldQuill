import { hasBeardstyle, toGenderLabel } from '../../adapter/npcViewConverter.js';

/** Short NPC sheet on the NPC board. */
export default function NpcDetail({ npc }) {
    if (!npc) return <div>Wähle einen NPC aus</div>;

    return (
        <div>
            <h2>{npc.firstname} {npc.lastname}</h2>
            <p>Geschlecht: {toGenderLabel(npc.gender)}</p>
            <p>Alter: {npc.age}</p>
            <p>Volk: {npc.race}</p>
            <p>Klasse: {npc.npcClass} / {npc.subclass} {npc.level}</p>
            <p>Hintergrund: {npc.background}</p>

            <h3 className="npc-details-title">Persönlichkeit</h3>
            <p>Persönlichkeit:{npc.personality}</p>
            <p>Mag:{npc.likes}</p>
            <p>Abneigungen:{npc.dislikes}</p>
            <p>Ideale: {npc.ideals}</p>
            <p>Gesprächsstil: {npc.talkingStyle}</p>
            <p>Betonung: {npc.betonung}</p>
            <p>Clan: {npc.clan} – {npc.clanPosition}</p>
            <p>{npc.shopRelation}</p>

            <h3 className="npc-details-title">Optik</h3>
            <p>Kleidung: {npc.kleidungsQuali}</p>
            <p>Oberteil: {npc.jackets}</p>
            <p>Beinkleid: {npc.trousers}</p>
            <p>Schmuck: {npc.jewellery}</p>
            <p>Haarstil: {npc.hairstyle}</p>
            <p>Haarfarbe: {npc.haircolor}</p>
            {hasBeardstyle(npc) && <p>Bartstil: {npc.beardstyle}</p>}
        </div>
    );
}
