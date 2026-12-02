package ch.Elodin.RealmQuill.slices.player.adapter.web;

import ch.Elodin.RealmQuill.slices.player.usecase.PartyInteractor;
import ch.Elodin.RealmQuill.slices.player.usecase.model.PartyDTO;
import ch.Elodin.RealmQuill.slices.player.usecase.model.PurseDTO;
import ch.Elodin.RealmQuill.slices.player.usecase.model.RefreshResult;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/** Parties of player characters (any size): name, group cash, update of all members. */
@RestController
@RequestMapping("/api/parties")
public class PartyController {

    private final PartyInteractor partyInteractor;

    public PartyController(PartyInteractor partyInteractor) {
        this.partyInteractor = partyInteractor;
    }

    @GetMapping
    public List<PartyDTO> getAll() {
        return partyInteractor.getAll();
    }

    /** Body {"name": "..."}. */
    @PostMapping
    public PartyDTO create(@RequestBody Map<String, String> request) {
        return partyInteractor.create(request.get("name"));
    }

    /** Body {"partyId": 3} or {"partyId": null} (no active party: all player characters). */
    @PutMapping("/active")
    public ResponseEntity<Void> activate(@RequestBody ActivePartyRequest request) {
        partyInteractor.activate(request.partyId());
        return ResponseEntity.noContent().build();
    }

    public record ActivePartyRequest(Long partyId) {
    }

    @PutMapping("/{id}")
    public PartyDTO rename(@PathVariable long id, @RequestBody Map<String, String> request) {
        return partyInteractor.rename(id, request.get("name"));
    }

    @PutMapping("/{id}/purse")
    public PartyDTO updatePurse(@PathVariable long id, @RequestBody PurseDTO purse) {
        return partyInteractor.updatePurse(id, purse);
    }

    /** Updates every member with a D&D Beyond link; one result per member. */
    @PostMapping("/{id}/refresh")
    public List<RefreshResult> refresh(@PathVariable long id) {
        return partyInteractor.refreshAll(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable long id) {
        partyInteractor.delete(id);
        return ResponseEntity.noContent().build();
    }
}
