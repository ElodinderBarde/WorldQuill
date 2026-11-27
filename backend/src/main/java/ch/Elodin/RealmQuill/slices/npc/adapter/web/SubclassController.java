package ch.Elodin.RealmQuill.slices.npc.adapter.web;

import ch.Elodin.RealmQuill.core.adapter.web.LookupController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Subclass;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcQueryInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.SubclassDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/Subclass")
public class SubclassController extends LookupController<Subclass, Integer> {

    private final NpcQueryInteractor npcQueryInteractor;

    public SubclassController(LookupInteractorFactory lookups, NpcQueryInteractor npcQueryInteractor) {
        super(lookups.forType(Subclass.class));
        this.npcQueryInteractor = npcQueryInteractor;
    }

    // Existing contract: the class name comes from the query parameter, the path segment is ignored.
    @GetMapping("/names/byClass/{npcClass}")
    public List<SubclassDTO> getSubclassNamesByClass(@RequestParam String npcClass) {
        return npcQueryInteractor.getSubclassesByClassname(npcClass).stream()
                .map(subclass -> new SubclassDTO(subclass.getId(), subclass.getSubclassname()))
                .toList();
    }
}
