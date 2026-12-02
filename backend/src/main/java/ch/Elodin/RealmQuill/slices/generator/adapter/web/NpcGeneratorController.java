package ch.Elodin.RealmQuill.slices.generator.adapter.web;

import ch.Elodin.RealmQuill.core.adapter.web.ErrorResponseDTO;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.family.usecase.FamilyTreeInteractor;
import ch.Elodin.RealmQuill.slices.generator.usecase.GeneratedNpcSaveInteractor;
import ch.Elodin.RealmQuill.slices.generator.usecase.model.request.FamilyPreviewRequest;
import ch.Elodin.RealmQuill.slices.generator.usecase.model.request.GeneratedNpcSaveRequest;
import ch.Elodin.RealmQuill.slices.generator.usecase.model.request.PortraitRequest;
import ch.Elodin.RealmQuill.slices.generator.usecase.model.response.GeneratedNpcDTO;
import ch.Elodin.RealmQuill.slices.generator.usecase.model.response.GeneratedRelativeDTO;
import ch.Elodin.RealmQuill.slices.generator.usecase.model.response.PortraitConfigDTO;
import ch.Elodin.RealmQuill.slices.generator.usecase.model.response.PortraitDTO;
import ch.Elodin.RealmQuill.slices.generator.usecase.portrait.PortraitInteractor;
import ch.Elodin.RealmQuill.slices.generator.usecase.portrait.PortraitPromptBuilder;
import ch.Elodin.RealmQuill.slices.generator.usecase.portrait.PortraitUnavailableException;
import ch.Elodin.RealmQuill.slices.npc.adapter.mapper.NpcDraftMapper;
import ch.Elodin.RealmQuill.slices.npc.adapter.mapper.NpcMapper;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGeneratorInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcQueryInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.ClassGeneration;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcProfile;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcReadDTO;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.context.request.WebRequest;

import java.util.Base64;
import java.util.List;
import java.util.Objects;

/**
 * NPC generator. Previews are never saved; only POST /npcs saves the confirmed result.
 * The request body of a preview is an NpcWriteDTO with the fixed values; all other values are random.
 */
@RestController
@RequestMapping("/api/npc-generator")
public class NpcGeneratorController {

    private static final int MIN_FAMILY_MEMBERS = 1;
    // Only a guard against mistakes; the generator falls back to other last names when the family name is used up.
    private static final int MAX_FAMILY_MEMBERS = 100;

    private final NpcGeneratorInteractor generatorInteractor;
    private final FamilyTreeInteractor familyTreeInteractor;
    private final GeneratedNpcSaveInteractor saveInteractor;
    private final NpcQueryInteractor npcQueryInteractor;
    private final PortraitInteractor portraitInteractor;
    private final PortraitPromptBuilder promptBuilder;
    private final NpcMapper npcMapper;
    private final NpcDraftMapper draftMapper;

    public NpcGeneratorController(NpcGeneratorInteractor generatorInteractor, FamilyTreeInteractor familyTreeInteractor,
                                  GeneratedNpcSaveInteractor saveInteractor, NpcQueryInteractor npcQueryInteractor,
                                  PortraitInteractor portraitInteractor, PortraitPromptBuilder promptBuilder,
                                  NpcMapper npcMapper, NpcDraftMapper draftMapper) {
        this.generatorInteractor = generatorInteractor;
        this.familyTreeInteractor = familyTreeInteractor;
        this.saveInteractor = saveInteractor;
        this.npcQueryInteractor = npcQueryInteractor;
        this.portraitInteractor = portraitInteractor;
        this.promptBuilder = promptBuilder;
        this.npcMapper = npcMapper;
        this.draftMapper = draftMapper;
    }

    @PostMapping("/previews")
    public GeneratedNpcDTO preview(@RequestBody NpcWriteDTO fixedValues,
                                   @RequestParam(defaultValue = "RANDOM") ClassGeneration classGeneration) {
        final NpcProfile profile = generatorInteractor.generate(fixedValues, classGeneration);
        return new GeneratedNpcDTO(npcMapper.toReadDTO(profile), draftMapper.toDraft(profile),
                promptBuilder.build(profile.npc()));
    }

    @PostMapping("/family-previews")
    public List<GeneratedRelativeDTO> previewFamily(@RequestBody FamilyPreviewRequest request) {
        if (request.source() == null) {
            throw new IllegalArgumentException("Kein Quell-NPC fuer die Familie.");
        }
        if (request.memberCount() < MIN_FAMILY_MEMBERS || request.memberCount() > MAX_FAMILY_MEMBERS) {
            throw new IllegalArgumentException("Anzahl Familienmitglieder: " + MIN_FAMILY_MEMBERS
                    + " bis " + MAX_FAMILY_MEMBERS);
        }
        final ClassGeneration relativeClasses = Objects.requireNonNullElse(request.relativeClasses(), ClassGeneration.RANDOM);
        return familyTreeInteractor.previewFamily(request.source(), request.memberCount(), relativeClasses).stream()
                .map(relative -> new GeneratedRelativeDTO(relative.role().name(),
                        npcMapper.toReadDTO(relative.relative()), draftMapper.toDraft(relative.relative())))
                .toList();
    }

    // Reloads the saved NPC, so the response does not touch lazy relations of the new object.
    @PostMapping("/npcs")
    public NpcReadDTO save(@RequestBody GeneratedNpcSaveRequest request) {
        final Npc saved = saveInteractor.save(request);
        return npcMapper.toReadDTO(npcQueryInteractor.getById(saved.getNpc_ID()));
    }

    @GetMapping("/portraits/config")
    public PortraitConfigDTO portraitConfig() {
        return new PortraitConfigDTO(portraitInteractor.isAvailable());
    }

    @PostMapping("/portraits")
    public PortraitDTO portrait(@RequestBody PortraitRequest request) {
        final StoredImage image = portraitInteractor.generate(request.prompt());
        return new PortraitDTO("data:" + image.type().mediaType() + ";base64,"
                + Base64.getEncoder().encodeToString(image.content()));
    }

    @ExceptionHandler(PortraitUnavailableException.class)
    public ResponseEntity<ErrorResponseDTO> handlePortraitUnavailable(PortraitUnavailableException ex,
                                                                      WebRequest request) {
        final HttpStatus status = HttpStatus.SERVICE_UNAVAILABLE;
        return new ResponseEntity<>(new ErrorResponseDTO("PORTRAIT_UNAVAILABLE", ex.getMessage(), status.value(),
                request.getDescription(false).replace("uri=", "")), status);
    }
}
