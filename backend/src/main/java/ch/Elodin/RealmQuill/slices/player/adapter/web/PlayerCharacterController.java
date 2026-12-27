package ch.Elodin.RealmQuill.slices.player.adapter.web;

import ch.Elodin.RealmQuill.slices.player.usecase.PartyInteractor;
import ch.Elodin.RealmQuill.slices.player.usecase.model.PurseDTO;
import java.util.Map;

import ch.Elodin.RealmQuill.core.adapter.web.ErrorResponseDTO;
import ch.Elodin.RealmQuill.slices.player.adapter.mapper.PlayerCharacterMapper;
import ch.Elodin.RealmQuill.slices.player.usecase.CharacterSourceUnavailableException;
import ch.Elodin.RealmQuill.slices.player.usecase.PlayerCharacterImportInteractor;
import ch.Elodin.RealmQuill.slices.player.usecase.PlayerCharacterInteractor;
import ch.Elodin.RealmQuill.slices.player.usecase.PlayerCharacterSheetInteractor;
import ch.Elodin.RealmQuill.slices.player.usecase.model.request.AbilityRequest;
import ch.Elodin.RealmQuill.slices.player.usecase.model.request.CharacterSheetRequest;
import ch.Elodin.RealmQuill.slices.player.usecase.model.request.DndBeyondImportRequest;
import ch.Elodin.RealmQuill.slices.player.usecase.model.request.HitPointsRequest;
import ch.Elodin.RealmQuill.slices.player.usecase.model.response.PlayerCharacterDTO;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;

/**
 * Player characters of the DM. Import from a character sheet PDF (multipart field "file") or from a
 * public D&D Beyond link (a second import of the same character updates it), or a sheet filled in on the page.
 */
@RestController
@RequestMapping("/api/player-characters")
public class PlayerCharacterController {

    private static final String PDF_MEDIA_TYPE = "application/pdf";

    private final PlayerCharacterInteractor characterInteractor;
    private final PlayerCharacterImportInteractor importInteractor;
    private final PlayerCharacterMapper mapper;
    private final PartyInteractor partyInteractor;
    private final PlayerCharacterSheetInteractor sheetInteractor;

    public PlayerCharacterController(PlayerCharacterInteractor characterInteractor,
                                     PlayerCharacterImportInteractor importInteractor, PlayerCharacterMapper mapper,
                                     PartyInteractor partyInteractor, PlayerCharacterSheetInteractor sheetInteractor) {
        this.characterInteractor = characterInteractor;
        this.importInteractor = importInteractor;
        this.mapper = mapper;
        this.partyInteractor = partyInteractor;
        this.sheetInteractor = sheetInteractor;
    }

    /** New character without import (any rule system). */
    @PostMapping
    public PlayerCharacterDTO create(@RequestBody CharacterSheetRequest request) {
        return mapper.toDTO(sheetInteractor.create(request));
    }

    /** Changes the sheet; an update from D&D Beyond overwrites the sheet values again. */
    @PutMapping("/{id}/sheet")
    public PlayerCharacterDTO updateSheet(@PathVariable long id, @RequestBody CharacterSheetRequest request) {
        return mapper.toDTO(sheetInteractor.updateSheet(id, request));
    }

    /** Own ability (or one of the official rules); a new import keeps it. */
    @PostMapping("/{id}/abilities")
    public PlayerCharacterDTO addAbility(@PathVariable long id, @RequestBody AbilityRequest request) {
        return mapper.toDTO(sheetInteractor.addAbility(id, request));
    }

    @PutMapping("/{id}/abilities/{abilityId}")
    public PlayerCharacterDTO updateAbility(@PathVariable long id, @PathVariable long abilityId,
                                            @RequestBody AbilityRequest request) {
        return mapper.toDTO(sheetInteractor.updateAbility(id, abilityId, request));
    }

    @DeleteMapping("/{id}/abilities/{abilityId}")
    public PlayerCharacterDTO removeAbility(@PathVariable long id, @PathVariable long abilityId) {
        return mapper.toDTO(sheetInteractor.removeAbility(id, abilityId));
    }

    @GetMapping
    public List<PlayerCharacterDTO> getAll() {
        return mapper.toDTOs(characterInteractor.getAll());
    }

    @GetMapping("/{id}")
    public PlayerCharacterDTO getById(@PathVariable long id) {
        return mapper.toDTO(characterInteractor.getById(id));
    }

    @PostMapping("/imports/pdf")
    public PlayerCharacterDTO importPdf(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Keine Datei hochgeladen.");
        }
        if (file.getContentType() != null && !PDF_MEDIA_TYPE.equals(file.getContentType())) {
            throw new IllegalArgumentException("Nur PDF-Dateien koennen importiert werden.");
        }
        try {
            return mapper.toDTO(importInteractor.importPdf(file.getBytes()));
        } catch (IOException e) {
            throw new UncheckedIOException("Upload konnte nicht gelesen werden", e);
        }
    }

    @PostMapping("/imports/dndbeyond")
    public PlayerCharacterDTO importFromDndBeyond(@RequestBody DndBeyondImportRequest request) {
        return mapper.toDTO(importInteractor.importFromDndBeyond(request.url()));
    }

    @PostMapping("/{id}/refresh")
    public PlayerCharacterDTO refresh(@PathVariable long id) {
        return mapper.toDTO(importInteractor.refresh(id));
    }

    @PutMapping("/{id}/hit-points")
    public PlayerCharacterDTO updateHitPoints(@PathVariable long id, @RequestBody HitPointsRequest request) {
        return mapper.toDTO(characterInteractor.updateHitPoints(id, request.current(), request.temporary()));
    }

    /** Body {"playerName": "..."}; empty = name from the sheet again. */
    @PatchMapping("/{id}/player-name")
    public PlayerCharacterDTO renamePlayer(@PathVariable long id, @RequestBody Map<String, String> request) {
        return mapper.toDTO(characterInteractor.renamePlayer(id, request.get("playerName")));
    }

    @PutMapping("/{id}/purse")
    public PlayerCharacterDTO updatePurse(@PathVariable long id, @RequestBody PurseDTO purse) {
        return mapper.toDTO(characterInteractor.updatePurse(id, purse.toPurse()));
    }

    /** Body {"partyId": 3} or {"partyId": null} (leave the party). */
    @PutMapping("/{id}/party")
    public PlayerCharacterDTO assignParty(@PathVariable long id, @RequestBody Map<String, Long> request) {
        partyInteractor.assign(id, request.get("partyId"));
        return mapper.toDTO(characterInteractor.getById(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable long id) {
        characterInteractor.delete(id);
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler(CharacterSourceUnavailableException.class)
    public ResponseEntity<ErrorResponseDTO> handleSourceUnavailable(CharacterSourceUnavailableException ex,
                                                                    WebRequest request) {
        final HttpStatus status = HttpStatus.BAD_GATEWAY;
        return new ResponseEntity<>(new ErrorResponseDTO("CHARACTER_SOURCE_UNAVAILABLE", ex.getMessage(), status.value(),
                request.getDescription(false).replace("uri=", "")), status);
    }
}
