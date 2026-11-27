package ch.Elodin.RealmQuill.slices.clan.adapter.web;

import ch.Elodin.RealmQuill.slices.clan.adapter.mapper.ClanMapper;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.clan.usecase.ClanInteractor;
import ch.Elodin.RealmQuill.slices.clan.usecase.model.request.ClanNotesUpdateDTO;
import ch.Elodin.RealmQuill.slices.clan.usecase.model.response.ClanDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clan")
public class ClanController {

    private final ClanInteractor clanInteractor;
    private final ClanMapper clanMapper;

    public ClanController(ClanInteractor clanInteractor, ClanMapper clanMapper) {
        this.clanInteractor = clanInteractor;
        this.clanMapper = clanMapper;
    }

    @GetMapping
    public List<ClanDTO> getAllClans() {
        return clanInteractor.getAll(clanMapper::toClanDTOs);
    }

    @GetMapping("/ClanNames")
    public List<String> getAllClanNames() {
        return clanInteractor.getAllClanNames();
    }

    @GetMapping("/Familienclans")
    public List<ClanDTO> getFamilienclans() {
        return clanMapper.toClanDTOs(clanInteractor.getFamilienclans());
    }

    @GetMapping("/NonFamilienclans")
    public List<ClanDTO> getNonFamilienclans() {
        return clanMapper.toClanDTOs(clanInteractor.getNonFamilienclans());
    }

    @PostMapping("/createClan")
    public ClanDTO createClan(@RequestBody Clan clan) {
        return clanMapper.toClanDTO(clanInteractor.create(clan));
    }

    @GetMapping("/GetClanNotes/{clanId}")
    public String getClanNotes(@PathVariable int clanId) {
        return clanInteractor.getClanNotes(clanId);
    }

    @PutMapping("/updateNotes/{clanId}")
    public ClanDTO updateClanNotes(@PathVariable int clanId, @RequestBody ClanNotesUpdateDTO dto) {
        return clanMapper.toClanDTO(clanInteractor.updateNotes(clanId, dto.getClanNotes()));
    }

    @GetMapping("/{id}")
    public ClanDTO getClanById(@PathVariable int id) {
        return clanMapper.toClanDTO(clanInteractor.getById(id));
    }
}
