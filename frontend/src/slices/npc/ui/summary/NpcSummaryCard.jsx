/**
 * Character sheet of one NPC (header, personality, appearance).
 * Used on the home page and as preview on the create page; media is the area above the name.
 */
export default function NpcSummaryCard({ npc, media }) {
    return (
        <div className="npc-detail">
            {media}

            <div className="npc-header">
                <h1 className="npc-name">{npc?.firstname} {npc?.lastname}</h1>
            </div>
            <div className="npc-clan">
                {npc?.clan}
                <div className="npc-clanposition">{npc?.clanPosition}</div>
            </div>
            <div className="npc-meta">
                Betonung: {npc?.betonung}<br />
                Spracheigenheiten: {npc?.talkingStyle}
            </div>

            <table className="rq-table npc-summary-table">
                <tbody>
                    <tr><th>Volk</th><td>{npc?.race}</td></tr>
                    <tr><th>Geschlecht</th><td>{npc?.gender}</td></tr>
                    <tr><th>Alter</th><td>{npc?.age}</td></tr>
                    <tr><th>Hintergrund</th><td>{npc?.background}</td></tr>
                </tbody>
            </table>

            {npc?.shopRelation}

            <h2 className="npc-section-title"><u>Persönlichkeit:</u></h2>
            <div className="npc-text-block">
                <div>{npc?.personality}</div>
                <div>{npc?.otherDescription}</div>
                <div>{npc?.likes}</div>
                <div>{npc?.dislikes}</div>
                <div>{npc?.flaw}</div>
                <div>{npc?.ideals}</div>
            </div>

            <h2 className="npc-section-title"><u>Optik:</u></h2>
            <table className="rq-table npc-summary-table">
                <tbody>
                    <tr><th>Kleidung</th><td>{npc?.kleidungsQuali}</td></tr>
                    <tr><th>Oberteil</th><td>{npc?.jackets}</td></tr>
                    <tr><th>Hose</th><td>{npc?.trousers}</td></tr>
                    <tr><th>Haarstil</th><td>{npc?.hairstyle}</td></tr>
                    <tr><th>Haarfarbe</th><td>{npc?.haircolor}</td></tr>
                    <tr><th>Bartstil</th><td>{npc?.beardstyle}</td></tr>
                </tbody>
            </table>
        </div>
    );
}
