package ch.Elodin.RealmQuill.slices.npc.adapter.web;

import ch.Elodin.RealmQuill.core.adapter.web.IfMatchHeader;
import ch.Elodin.RealmQuill.core.usecase.model.request.NotesUpdateDTO;
import ch.Elodin.RealmQuill.core.usecase.model.request.PageQuery;
import ch.Elodin.RealmQuill.core.usecase.model.response.PageResult;
import ch.Elodin.RealmQuill.slices.npc.adapter.mapper.NpcMapper;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcAttribute;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcEditInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcQueryInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcWriteInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcAttributeRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcBasicsRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcBulkInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcHouseholdQuery;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.HouseholdDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcFilterRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcHomeRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcPlaceRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWorkplaceRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcReadDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.StatsDTO;

import org.springframework.http.HttpHeaders;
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
    private final NpcEditInteractor npcEditInteractor;
    private final NpcMapper npcMapper;
    private final NpcBulkInteractor npcBulkInteractor;
    private final NpcHouseholdQuery householdQuery;

    public NpcController(NpcQueryInteractor npcQueryInteractor, NpcWriteInteractor npcWriteInteractor,
                         NpcEditInteractor npcEditInteractor, NpcMapper npcMapper, NpcBulkInteractor npcBulkInteractor,
                         NpcHouseholdQuery householdQuery) {
        this.npcQueryInteractor = npcQueryInteractor;
        this.npcWriteInteractor = npcWriteInteractor;
        this.npcEditInteractor = npcEditInteractor;
        this.npcMapper = npcMapper;
        this.npcBulkInteractor = npcBulkInteractor;
        this.householdQuery = householdQuery;
    }

    /** Inhabited dwellings with their residents (shops page, group "Wohnen"). */
    @GetMapping("/households")
    public List<HouseholdDTO> households() {
        return householdQuery.households();
    }

    /** Ids of chosen NPCs (bulk delete of the NPC list). */
    public record NpcIdsRequest(List<Integer> npcIds) {
    }

    /** Number of NPCs that an action on many NPCs changed. */
    public record BulkResult(int count) {
    }

    @PostMapping("/bulk-delete")
    public BulkResult deleteChosen(@RequestBody NpcIdsRequest request) {
        return new BulkResult(npcBulkInteractor.remove(request.npcIds() == null ? List.of() : request.npcIds()));
    }

    /** Deletes every NPC that matches the filter (query parameters as in GET /api/npcs). */
    @PostMapping("/bulk-delete-matching")
    public BulkResult deleteMatching(NpcFilterRequest filter) {
        return new BulkResult(npcBulkInteractor.removeMatching(filter));
    }

    /** NPCs without place among the filtered ones get a random place of their world. */
    @PostMapping("/place-unplaced")
    public BulkResult placeUnplaced(NpcFilterRequest filter) {
        return new BulkResult(npcBulkInteractor.placeUnplaced(filter));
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
            // The answer carries the id: the create page links relatives to the new NPC.
            final int npcId = npcWriteInteractor.createNpc(dto).getNpc_ID();
            return ResponseEntity.ok(npcMapper.toReadDTO(npcQueryInteractor.getById(npcId)));
        } catch (Exception e) {
            LOG.error("Fehler beim Erstellen des NPCs: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Fehler: " + e.getMessage());
        }
    }

    // If-Match (optional) on the changing endpoints: version the client read; an older one gives 409.
    @PutMapping("/{id}")
    public ResponseEntity<?> updateNpc(@PathVariable int id, @RequestBody NpcWriteDTO dto,
                                       @RequestHeader(value = HttpHeaders.IF_MATCH, required = false) String ifMatch) {
        npcWriteInteractor.updateNpc(id, IfMatchHeader.parse(ifMatch), dto);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/notes")
    public ResponseEntity<?> updateNpcNotes(@PathVariable int id, @RequestBody NotesUpdateDTO dto) {
        npcWriteInteractor.updateNotes(id, dto.notes());
        return ResponseEntity.ok().build();
    }

    /** Body {"met": true}: the party has met the NPC. Answers with the changed NPC. */
    @PutMapping("/{id}/met")
    public NpcReadDTO updateMet(@PathVariable int id, @RequestBody MetRequest request) {
        npcWriteInteractor.updateMet(id, request.met());
        return getNpcById(id);
    }

    public record MetRequest(boolean met) {
    }

    /** One lookup value of the NPC page (attribute: name of NpcAttribute). Answers with the changed NPC. */
    @PutMapping("/{id}/attributes/{attribute}")
    public NpcReadDTO updateAttribute(@PathVariable int id, @PathVariable NpcAttribute attribute,
                                      @RequestBody NpcAttributeRequest request,
                                      @RequestHeader(value = HttpHeaders.IF_MATCH, required = false) String ifMatch) {
        npcEditInteractor.assignAttribute(id, IfMatchHeader.parse(ifMatch), attribute, request.valueId());
        return getNpcById(id);
    }

    @PutMapping("/{id}/basics")
    public NpcReadDTO updateBasics(@PathVariable int id, @RequestBody NpcBasicsRequest request,
                                   @RequestHeader(value = HttpHeaders.IF_MATCH, required = false) String ifMatch) {
        npcEditInteractor.updateBasics(id, IfMatchHeader.parse(ifMatch), request);
        return getNpcById(id);
    }

    @PutMapping("/{id}/stats")
    public NpcReadDTO updateStats(@PathVariable int id, @RequestBody StatsDTO request) {
        npcEditInteractor.updateStats(id, request);
        return getNpcById(id);
    }

    /** Place (where the NPC lives or stays) and workplace (shop with employee or customer role). */
    @PutMapping("/{id}/place")
    public NpcReadDTO updatePlace(@PathVariable int id, @RequestBody NpcPlaceRequest request,
                                  @RequestHeader(value = HttpHeaders.IF_MATCH, required = false) String ifMatch) {
        npcEditInteractor.updatePlace(id, IfMatchHeader.parse(ifMatch), request);
        return getNpcById(id);
    }

    /** Home: {"locationId", "markerId"}; the marker must be on the map of the home. */
    @PutMapping("/{id}/home")
    public NpcReadDTO updateHome(@PathVariable int id, @RequestBody NpcHomeRequest request,
                                 @RequestHeader(value = HttpHeaders.IF_MATCH, required = false) String ifMatch) {
        npcEditInteractor.updateHome(id, IfMatchHeader.parse(ifMatch), request);
        return getNpcById(id);
    }

    /** Workplace only (from the shop page): shop with employee or customer role; all null removes it. */
    @PutMapping("/{id}/workplace")
    public NpcReadDTO updateWorkplace(@PathVariable int id, @RequestBody NpcWorkplaceRequest request,
                                      @RequestHeader(value = HttpHeaders.IF_MATCH, required = false) String ifMatch) {
        npcEditInteractor.updateWorkplace(id, IfMatchHeader.parse(ifMatch), request);
        return getNpcById(id);
    }

    // Body: NpcReadDTO, only clanPosition is read.
    @PutMapping("/{id}/clan-position")
    public ResponseEntity<?> updateNpcClanPosition(@PathVariable int id, @RequestBody NpcReadDTO dto,
                                                   @RequestHeader(value = HttpHeaders.IF_MATCH, required = false) String ifMatch) {
        npcWriteInteractor.updateClanPosition(id, IfMatchHeader.parse(ifMatch), dto.getClanPosition());
        return ResponseEntity.ok().build();
    }

    // Body: NpcReadDTO, only clan (the clan name) is read.
    @PutMapping("/{id}/clan")
    public ResponseEntity<?> updateNpcClan(@PathVariable int id, @RequestBody NpcReadDTO dto,
                                           @RequestHeader(value = HttpHeaders.IF_MATCH, required = false) String ifMatch) {
        npcWriteInteractor.assignClan(id, IfMatchHeader.parse(ifMatch), dto.getClan());
        return ResponseEntity.ok().build();
    }
}
