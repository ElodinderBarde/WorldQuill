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
@RequestMapping("/api/subclasses")
public class SubclassController extends LookupController<Subclass, Integer> {

    private final NpcQueryInteractor npcQueryInteractor;

    public SubclassController(LookupInteractorFactory lookups, NpcQueryInteractor npcQueryInteractor) {
        super(lookups.forType(Subclass.class));
        this.npcQueryInteractor = npcQueryInteractor;
    }

    @GetMapping("/by-class/{classId}")
    public List<Subclass> getSubclassesByClassId(@PathVariable int classId) {
        return npcQueryInteractor.getSubclassesByClassId(classId);
    }

    @GetMapping("/by-class-name/{className}")
    public List<SubclassDTO> getSubclassesByClassName(@PathVariable String className) {
        return npcQueryInteractor.getSubclassesByClassname(className).stream()
                .map(subclass -> new SubclassDTO(subclass.getId(), subclass.getSubclassname()))
                .toList();
    }
}
