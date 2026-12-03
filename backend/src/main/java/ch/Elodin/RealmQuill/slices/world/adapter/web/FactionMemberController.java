package ch.Elodin.RealmQuill.slices.world.adapter.web;

import ch.Elodin.RealmQuill.slices.world.usecase.FactionMemberInteractor;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.FactionMemberRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.FactionMemberDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Representatives and members of a faction or religion. */
@RestController
public class FactionMemberController {

    private final FactionMemberInteractor members;

    public FactionMemberController(FactionMemberInteractor members) {
        this.members = members;
    }

    @GetMapping("/api/factions/{factionId}/members")
    public List<FactionMemberDTO> list(@PathVariable int factionId) {
        return members.list(factionId);
    }

    @PostMapping("/api/factions/{factionId}/members")
    public FactionMemberDTO add(@PathVariable int factionId, @RequestBody FactionMemberRequest request) {
        return members.add(factionId, request);
    }

    @PutMapping("/api/faction-members/{memberId}")
    public FactionMemberDTO update(@PathVariable int memberId, @RequestBody FactionMemberRequest request) {
        return members.update(memberId, request);
    }

    @DeleteMapping("/api/faction-members/{memberId}")
    public ResponseEntity<Void> remove(@PathVariable int memberId) {
        members.remove(memberId);
        return ResponseEntity.noContent().build();
    }
}
