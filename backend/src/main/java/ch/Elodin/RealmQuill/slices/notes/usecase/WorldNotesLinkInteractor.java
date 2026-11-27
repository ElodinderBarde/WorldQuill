package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesLink;
import ch.Elodin.RealmQuill.slices.notes.entity.WorldNotesNote;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.request.LinkWriteDTO;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class WorldNotesLinkInteractor {

    private final EntityGateway<WorldNotesLink, Long> linkGateway;
    private final WorldNotesNoteGateway noteGateway;
    private final CurrentUserGateway currentUserGateway;

    public WorldNotesLinkInteractor(EntityGatewayCatalog gatewayCatalog,
                                    WorldNotesNoteGateway noteGateway,
                                    CurrentUserGateway currentUserGateway) {
        this.linkGateway = gatewayCatalog.gatewayFor(WorldNotesLink.class);
        this.noteGateway = noteGateway;
        this.currentUserGateway = currentUserGateway;
    }

    public WorldNotesLink createLink(Long noteId, LinkWriteDTO request) {
        final AppUser user = currentUserGateway.currentUser();
        final WorldNotesLink link = new WorldNotesLink();
        link.setLinkUrl(request.url());
        link.setLinkText(request.text());
        link.setNote(findOwnNote(noteId, user));
        if (request.targetNoteId() != null) {
            link.setTargetNote(findOwnNote(request.targetNoteId(), user));
        }
        linkGateway.save(link);
        return link;
    }

    public WorldNotesLink updateLink(Long id, LinkWriteDTO request) {
        final AppUser user = currentUserGateway.currentUser();
        final WorldNotesLink link = findOwnLink(id, user, "No permission to edit this link");
        if (request.url() != null) {
            link.setLinkUrl(request.url());
        }
        if (request.text() != null) {
            link.setLinkText(request.text());
        }
        if (request.targetNoteId() != null) {
            link.setTargetNote(findOwnNote(request.targetNoteId(), user));
        }
        linkGateway.save(link);
        return link;
    }

    public List<WorldNotesLink> getLinksForNote(Long noteId) {
        return findOwnNote(noteId, currentUserGateway.currentUser()).getLinks();
    }

    public void deleteLink(Long id) {
        linkGateway.delete(findOwnLink(id, currentUserGateway.currentUser(), "No permission to delete this link"));
    }

    private WorldNotesLink findOwnLink(Long id, AppUser user, String permissionError) {
        final WorldNotesLink link = linkGateway.getById(id);
        if (!link.getNote().getUser().equals(user)) {
            throw new IllegalStateException(permissionError);
        }
        return link;
    }

    private WorldNotesNote findOwnNote(Long noteId, AppUser user) {
        return noteGateway.findByIdAndUser(noteId, user)
                .orElseThrow(() -> new NotFoundException(noteGateway.entityName(), noteId));
    }
}
