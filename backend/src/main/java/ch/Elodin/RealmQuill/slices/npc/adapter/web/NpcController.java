package ch.Elodin.RealmQuill.slices.npc.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.model.request.NotesUpdateDTO;
import ch.Elodin.RealmQuill.core.usecase.model.request.PageQuery;
import ch.Elodin.RealmQuill.core.usecase.model.response.PageResult;
import ch.Elodin.RealmQuill.slices.npc.adapter.mapper.NpcMapper;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcQueryInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcWriteInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcFilterRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcReadDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;

@RestController
@RequestMapping("/api/npcs")
public class NpcController {

    private static final Logger LOG = LoggerFactory.getLogger(NpcController.class);

    private final NpcQueryInteractor npcQueryInteractor;
    private final NpcWriteInteractor npcWriteInteractor;
    private final NpcMapper npcMapper;

    public NpcController(NpcQueryInteractor npcQueryInteractor, NpcWriteInteractor npcWriteInteractor,
                         NpcMapper npcMapper) {
        this.npcQueryInteractor = npcQueryInteractor;
        this.npcWriteInteractor = npcWriteInteractor;
        this.npcMapper = npcMapper;
    }

    /**
     * One page of the NPC list. The query parameters of NpcFilterRequest are filters;
     * page (from 0) and size (default 50, max 200) select the page.
     */
    @GetMapping
    public PageResult<NpcReadDTO> getNpcs(NpcFilterRequest filter,
                                          @RequestParam(required = false) Integer page,
                                          @RequestParam(required = false) Integer size) {
        return npcQueryInteractor.getPage(filter, PageQuery.of(page, size)).map(npcMapper::toReadDTO);
    }

    @GetMapping("/{id}")
    public NpcReadDTO getNpcById(@PathVariable int id) {
        return npcMapper.toReadDTO(npcQueryInteractor.getById(id));
    }

    @GetMapping("/by-clan/{clanId}")
    public List<NpcReadDTO> getNpcByClanId(@PathVariable int clanId) {
        return npcMapper.toReadDTOs(npcQueryInteractor.getByClan(clanId));
    }

    @GetMapping("/by-campaign/{campaignId}")
    public List<NpcReadDTO> getNpcByCampaignId(@PathVariable int campaignId) {
        return npcMapper.toReadDTOs(npcQueryInteractor.getByCampaign(campaignId));
    }

    @GetMapping("/races/names")
    public List<String> getAllRaceNames() {
        return npcQueryInteractor.getRaceNames();
    }

    /** Without npcClass: all subclass names. With npcClass: only the subclasses of this class. */
    @GetMapping("/subclasses/names")
    public List<String> getSubclassNames(@RequestParam(required = false) String npcClass) {
        if (npcClass == null || npcClass.isBlank()) {
            return npcQueryInteractor.getSubclassNames();
        }
        return npcQueryInteractor.getSubclassNamesByClass(npcClass);
    }

    @GetMapping("/clan-positions/names")
    public List<String> getAllClanPositionNames() {
        return npcQueryInteractor.getClanPositionNames();
    }

    @GetMapping("/classes/names")
    public List<String> getAllClassNames() {
        return npcQueryInteractor.getClassNames();
    }

    @PostMapping
    public ResponseEntity<?> createNpc(@RequestBody NpcWriteDTO dto) {
        try {
            npcWriteInteractor.createNpc(dto);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            LOG.error("Fehler beim Erstellen des NPCs: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Fehler: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateNpc(@PathVariable int id, @RequestBody NpcWriteDTO dto) {
        npcWriteInteractor.updateNpc(id, dto);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/notes")
    public ResponseEntity<?> updateNpcNotes(@PathVariable int id, @RequestBody NotesUpdateDTO dto) {
        npcWriteInteractor.updateNotes(id, dto.notes());
        return ResponseEntity.ok().build();
    }

    // Body: NpcReadDTO, only clanPosition is read.
    @PutMapping("/{id}/clan-position")
    public ResponseEntity<?> updateNpcClanPosition(@PathVariable int id, @RequestBody NpcReadDTO dto) {
        npcWriteInteractor.updateClanPosition(id, dto.getClanPosition());
        return ResponseEntity.ok().build();
    }

    // Body: NpcReadDTO, only clan (the clan name) is read.
    @PutMapping("/{id}/clan")
    public ResponseEntity<?> updateNpcClan(@PathVariable int id, @RequestBody NpcReadDTO dto) {
        npcWriteInteractor.assignClan(id, dto.getClan());
        return ResponseEntity.ok().build();
    }
}
