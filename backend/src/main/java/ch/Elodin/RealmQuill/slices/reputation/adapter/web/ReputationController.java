package ch.Elodin.RealmQuill.slices.reputation.adapter.web;

import ch.Elodin.RealmQuill.slices.reputation.adapter.mapper.ReputationMapper;
import ch.Elodin.RealmQuill.slices.reputation.usecase.ReputationInteractor;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.ReputationDTOs.ChangeRequest;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.ReputationDTOs.EffectDTO;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.ReputationDTOs.EventDTO;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.ReputationDTOs.StandingDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Reputation of the party and of the player characters with the clans. */
@RestController
@RequestMapping("/api/reputations")
public class ReputationController {

    private final ReputationInteractor reputationInteractor;
    private final ReputationMapper mapper;

    public ReputationController(ReputationInteractor reputationInteractor, ReputationMapper mapper) {
        this.reputationInteractor = reputationInteractor;
        this.mapper = mapper;
    }

    @GetMapping
    public List<StandingDTO> getAll() {
        return reputationInteractor.getAll().stream().map(mapper::toDTO).toList();
    }

    @GetMapping("/{id}/events")
    public List<EventDTO> history(@PathVariable int id) {
        return reputationInteractor.history(id).stream().map(mapper::toDTO).toList();
    }

    /** All effects of a change, also over the clan relations; nothing is saved. */
    @PostMapping("/changes/preview")
    public List<EffectDTO> preview(@RequestBody ChangeRequest request) {
        return reputationInteractor.preview(mapper.toChange(request)).stream().map(mapper::toDTO).toList();
    }

    @PostMapping("/changes")
    public List<EffectDTO> apply(@RequestBody ChangeRequest request) {
        return reputationInteractor.apply(mapper.toChange(request)).stream().map(mapper::toDTO).toList();
    }

    /** One booking of the history; the bookings it caused at related clans are removed too. */
    @DeleteMapping("/events/{eventId}")
    public ResponseEntity<Void> deleteBooking(@PathVariable long eventId) {
        reputationInteractor.deleteBooking(eventId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable int id) {
        reputationInteractor.delete(id);
        return ResponseEntity.noContent().build();
    }
}
