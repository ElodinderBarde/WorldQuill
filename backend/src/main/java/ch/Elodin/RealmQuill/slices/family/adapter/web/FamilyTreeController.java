package ch.Elodin.RealmQuill.slices.family.adapter.web;

import ch.Elodin.RealmQuill.slices.family.adapter.mapper.FamilyRelationMapper;
import ch.Elodin.RealmQuill.slices.family.usecase.FamilyTreeInteractor;
import ch.Elodin.RealmQuill.slices.family.usecase.model.request.FamilyGenerationDTO;
import ch.Elodin.RealmQuill.slices.family.usecase.model.request.RelativeLinkDTO;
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

    /** Adds a relative that already exists as NPC; answers with the relation as seen from npcId. */
    @PostMapping("/{npcId}/relatives")
    public FamilyRelationDTO addRelative(@PathVariable int npcId, @RequestBody RelativeLinkDTO request) {
        return relationMapper.toDTO(familyTreeInteractor.addRelative(npcId, request.relativeId(), request.relationType()));
    }

    @DeleteMapping("/{npcId}/relatives/{relativeId}")
    public ResponseEntity<Void> removeRelative(@PathVariable int npcId, @PathVariable int relativeId) {
        familyTreeInteractor.removeRelative(npcId, relativeId);
        return ResponseEntity.noContent().build();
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
