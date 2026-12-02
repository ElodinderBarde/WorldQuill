package ch.Elodin.RealmQuill.slices.clan.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.model.request.NotesUpdateDTO;
import ch.Elodin.RealmQuill.slices.clan.adapter.mapper.ClanMapper;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.clan.usecase.ClanInteractor;
import ch.Elodin.RealmQuill.slices.clan.usecase.model.request.ClanUpdateRequest;
import ch.Elodin.RealmQuill.slices.clan.usecase.model.response.ClanDTO;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clans")
public class ClanController {

    private final ClanInteractor clanInteractor;
    private final ClanMapper clanMapper;

    public ClanController(ClanInteractor clanInteractor, ClanMapper clanMapper) {
        this.clanInteractor = clanInteractor;
        this.clanMapper = clanMapper;
    }

    /** Without familyClan: all clans. familyClan=true: only family clans, familyClan=false: only the other clans. */
    @GetMapping
    public List<ClanDTO> getClans(@RequestParam(required = false) Boolean familyClan) {
        if (familyClan == null) {
            return clanInteractor.getAll(clanMapper::toClanDTOs);
        }
        final List<Clan> clans = familyClan ? clanInteractor.getFamilienclans() : clanInteractor.getNonFamilienclans();
        return clanMapper.toClanDTOs(clans);
    }

    @GetMapping("/names")
    public List<String> getAllClanNames() {
        return clanInteractor.getAllClanNames();
    }

    @PostMapping
    public ClanDTO createClan(@RequestBody Clan clan) {
        return clanMapper.toClanDTO(clanInteractor.create(clan));
    }

    // Plain text, not JSON.
    @GetMapping("/{id}/notes")
    public String getClanNotes(@PathVariable int id) {
        return clanInteractor.getClanNotes(id);
    }

    @PutMapping("/{id}/notes")
    public ClanDTO updateClanNotes(@PathVariable int id, @RequestBody NotesUpdateDTO dto) {
        return clanMapper.toClanDTO(clanInteractor.updateNotes(id, dto.notes()));
    }

    @GetMapping("/{id}")
    public ClanDTO getClanById(@PathVariable int id) {
        return clanMapper.toClanDTO(clanInteractor.getById(id));
    }

    @PutMapping("/{id}")
    public ClanDTO updateClan(@PathVariable int id, @RequestBody ClanUpdateRequest request) {
        return clanMapper.toClanDTO(clanInteractor.update(id, request));
    }

    /** NPCs stay without clan; standings and relations with the clan are deleted. */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteClan(@PathVariable int id) {
        clanInteractor.delete(id);
        return ResponseEntity.noContent().build();
    }
}
