package ch.Elodin.RealmQuill.slices.world.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.model.request.NotesUpdateDTO;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldNoteInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.WorldTreeInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeDTO;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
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

    public WorldController(WorldTreeInteractor treeInteractor, WorldNoteInteractor noteInteractor) {
        this.treeInteractor = treeInteractor;
        this.noteInteractor = noteInteractor;
    }

    @GetMapping("/campaigns/{campaignId}/tree")
    public WorldNodeDTO getTree(@PathVariable int campaignId) {
        return treeInteractor.getTree(campaignId);
    }

    /** type: city, village, shop, clan, quest, npc. Body {"notes": "..."}. Answer {"noteId": ...}. */
    @PutMapping("/{type}/{id}/note")
    public Map<String, Long> saveNote(@PathVariable String type, @PathVariable int id,
                                      @RequestBody NotesUpdateDTO request) {
        final WorldNodeType nodeType = WorldNodeType.valueOf(type.toUpperCase(Locale.ROOT));
        final Long noteId = noteInteractor.saveNote(nodeType, id, request.notes());
        // singletonMap, because Map.of does not accept the null id of an entity without note.
        return Collections.singletonMap("noteId", noteId);
    }
}
