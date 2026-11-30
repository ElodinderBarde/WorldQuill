package ch.Elodin.RealmQuill.slices.world.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.model.request.NotesUpdateDTO;
import ch.Elodin.RealmQuill.slices.world.usecase.QuestLineInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldEntryInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldNoteInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.QuestLineRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.WorldEntryRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.WorldMoveRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeDTO;
import ch.Elodin.RealmQuill.slices.world.usecase.summary.EntitySummaryDTO;
import ch.Elodin.RealmQuill.slices.world.usecase.summary.EntitySummaryInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Collections;
import java.util.Locale;
import java.util.Map;

/** World view: tree of a campaign and the notes of its entries. */
@RestController
@RequestMapping("/api/world")
public class WorldController {

    private final WorldTreeInteractor treeInteractor;
    private final WorldNoteInteractor noteInteractor;
    private final WorldEntryInteractor entryInteractor;
    private final EntitySummaryInteractor summaryInteractor;
    private final QuestLineInteractor questLineInteractor;

    public WorldController(WorldTreeInteractor treeInteractor, WorldNoteInteractor noteInteractor,
                           WorldEntryInteractor entryInteractor, EntitySummaryInteractor summaryInteractor,
                           QuestLineInteractor questLineInteractor) {
        this.treeInteractor = treeInteractor;
        this.noteInteractor = noteInteractor;
        this.entryInteractor = entryInteractor;
        this.summaryInteractor = summaryInteractor;
        this.questLineInteractor = questLineInteractor;
    }

    @GetMapping("/campaigns/{campaignId}/tree")
    public WorldNodeDTO getTree(@PathVariable int campaignId) {
        return treeInteractor.getTree(campaignId);
    }

    /** type: city, village, shop, clan, quest, npc. Body {"notes": "..."}. Answer {"noteId": ...}. */
    @PutMapping("/{type}/{id}/note")
    public Map<String, Long> saveNote(@PathVariable String type, @PathVariable int id,
                                      @RequestBody NotesUpdateDTO request) {
        final WorldNodeType nodeType = nodeType(type);
        final Long noteId = noteInteractor.saveNote(nodeType, id, request.notes());
        // singletonMap, because Map.of does not accept the null id of an entity without note.
        return Collections.singletonMap("noteId", noteId);
    }

    /** New city, village, shop, clan or quest with only a name. Answer: the new node of the tree. */
    @PostMapping("/campaigns/{campaignId}/entries")
    public WorldNodeDTO createEntry(@PathVariable int campaignId, @RequestBody WorldEntryRequest request) {
        return entryInteractor.create(campaignId, request);
    }

    /** New place of an entry (drag and drop in the tree), type: npc, shop, clan, quest. */
    @PutMapping("/campaigns/{campaignId}/entries/{type}/{id}/parent")
    public ResponseEntity<Void> moveEntry(@PathVariable int campaignId, @PathVariable String type, @PathVariable int id,
                                          @RequestBody WorldMoveRequest request) {
        entryInteractor.move(campaignId, nodeType(type), id, request);
        return ResponseEntity.noContent().build();
    }

    /** Body of PUT .../name. */
    public record RenameRequest(String name) {
    }

    /** New name of a faction, city, village or other place. Answer: the renamed node. */
    @PutMapping("/campaigns/{campaignId}/entries/{type}/{id}/name")
    public WorldNodeDTO renameEntry(@PathVariable int campaignId, @PathVariable String type, @PathVariable int id,
                                    @RequestBody RenameRequest request) {
        return entryInteractor.rename(campaignId, nodeType(type), id, request.name());
    }

    /** Deletes a faction or a settlement (its shops, clans and quests stay without place), 204. */
    @DeleteMapping("/campaigns/{campaignId}/entries/{type}/{id}")
    public ResponseEntity<Void> deleteEntry(@PathVariable int campaignId, @PathVariable String type, @PathVariable int id) {
        entryInteractor.delete(campaignId, nodeType(type), id);
        return ResponseEntity.noContent().build();
    }

    /** Body of PUT .../core-clan. */
    public record CoreClanRequest(int clanId) {
    }

    /** Merges the clan into the faction (core clan; the clan note is appended to the faction note), 204. */
    @PutMapping("/campaigns/{campaignId}/entries/faction/{factionId}/core-clan")
    public ResponseEntity<Void> mergeClan(@PathVariable int campaignId, @PathVariable int factionId,
                                          @RequestBody CoreClanRequest request) {
        entryInteractor.mergeClan(campaignId, factionId, request.clanId());
        return ResponseEntity.noContent().build();
    }

    /** The core clan becomes an ordinary clan of the faction again, 204. */
    @DeleteMapping("/campaigns/{campaignId}/entries/faction/{factionId}/core-clan")
    public ResponseEntity<Void> releaseCoreClan(@PathVariable int campaignId, @PathVariable int factionId) {
        entryInteractor.releaseCoreClan(campaignId, factionId);
        return ResponseEntity.noContent().build();
    }

    /** Summary above the note (type: npc, shop, clan, quest, faction, city, village, site). */
    @GetMapping("/campaigns/{campaignId}/entries/{type}/{id}/summary")
    public EntitySummaryDTO getSummary(@PathVariable int campaignId, @PathVariable String type, @PathVariable int id) {
        return summaryInteractor.get(campaignId, nodeType(type), id);
    }

    /** Body: { key: value } of the changed fields ("" = empty). Answer: the new summary. */
    @PatchMapping("/campaigns/{campaignId}/entries/{type}/{id}/summary")
    public EntitySummaryDTO updateSummary(@PathVariable int campaignId, @PathVariable String type, @PathVariable int id,
                                          @RequestBody Map<String, String> values) {
        return summaryInteractor.update(campaignId, nodeType(type), id, values);
    }

    /** New order of a quest line (drag and drop): body { questIds } in order, 204. */
    @PutMapping("/campaigns/{campaignId}/quest-lines")
    public ResponseEntity<Void> reorderQuestLine(@PathVariable int campaignId, @RequestBody QuestLineRequest request) {
        questLineInteractor.reorder(campaignId, request.questIds());
        return ResponseEntity.noContent().build();
    }

    private static WorldNodeType nodeType(String type) {
        return WorldNodeType.valueOf(type.toUpperCase(Locale.ROOT));
    }
}
