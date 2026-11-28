package ch.Elodin.RealmQuill.slices.reputation.adapter.web;

import ch.Elodin.RealmQuill.slices.reputation.adapter.mapper.ReputationMapper;
import ch.Elodin.RealmQuill.slices.reputation.entity.ClanRelation;
import ch.Elodin.RealmQuill.slices.reputation.usecase.ClanRelationInteractor;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.ReputationDTOs.RelationDTO;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.ReputationDTOs.RelationRequest;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;

/** Relations between clans (table reputation_conflict); they spread reputation changes. */
@RestController
@RequestMapping("/api/clan-relations")
public class ClanRelationController {

    private final ClanRelationInteractor relationInteractor;
    private final ReputationMapper mapper;

    public ClanRelationController(ClanRelationInteractor relationInteractor, ReputationMapper mapper) {
        this.relationInteractor = relationInteractor;
        this.mapper = mapper;
    }

    @GetMapping
    public List<RelationDTO> getAll() {
        return relationInteractor.getAll().stream().map(mapper::toDTO).toList();
    }

    @PutMapping
    public RelationDTO set(@RequestBody RelationRequest request) {
        return mapper.toDTO(relationInteractor.set(request.sourceClanId(), request.targetClanId(),
                relation(request.relation()), request.notes()));
    }

    @DeleteMapping("/{firstClanId}/{secondClanId}")
    public ResponseEntity<Void> delete(@PathVariable int firstClanId, @PathVariable int secondClanId) {
        relationInteractor.delete(firstClanId, secondClanId);
        return ResponseEntity.noContent().build();
    }

    private ClanRelation relation(String name) {
        return Arrays.stream(ClanRelation.values())
                .filter(relation -> relation.name().equals(name))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Unbekannte Beziehung: " + name));
    }
}
