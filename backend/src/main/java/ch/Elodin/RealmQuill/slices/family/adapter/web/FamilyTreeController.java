package ch.Elodin.RealmQuill.slices.family.adapter.web;

import ch.Elodin.RealmQuill.slices.family.adapter.mapper.FamilyRelationMapper;
import ch.Elodin.RealmQuill.slices.family.usecase.FamilyTreeInteractor;
import ch.Elodin.RealmQuill.slices.family.usecase.model.request.FamilyGenerationDTO;
import ch.Elodin.RealmQuill.slices.family.usecase.model.response.FamilyRelationDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** The family tree of an NPC is identified by the NPC id. */
@RestController
@RequestMapping("/api/family-trees")
public class FamilyTreeController {

    private static final int MIN_MEMBERS = 1;
    private static final int MAX_MEMBERS = 20;

    private final FamilyTreeInteractor familyTreeInteractor;
    private final FamilyRelationMapper relationMapper;

    public FamilyTreeController(FamilyTreeInteractor familyTreeInteractor, FamilyRelationMapper relationMapper) {
        this.familyTreeInteractor = familyTreeInteractor;
        this.relationMapper = relationMapper;
    }

    @PostMapping("/{npcId}")
    public ResponseEntity<List<FamilyRelationDTO>> generateFamily(@PathVariable int npcId,
                                                                  @RequestBody FamilyGenerationDTO request) {
        final int count = request.count();
        if (count < MIN_MEMBERS || count > MAX_MEMBERS) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(relationMapper.toDTOs(familyTreeInteractor.generateFamilyFor(npcId, count)));
    }

    @GetMapping("/{npcId}")
    public ResponseEntity<List<FamilyRelationDTO>> getFamilyTree(@PathVariable int npcId) {
        return ResponseEntity.ok(relationMapper.toDTOs(familyTreeInteractor.getFamilyTree(npcId)));
    }

    @DeleteMapping("/{npcId}")
    public ResponseEntity<?> deleteAllRelations(@PathVariable int npcId) {
        familyTreeInteractor.deleteAllRelations(npcId);
        return ResponseEntity.ok().build();
    }
}
