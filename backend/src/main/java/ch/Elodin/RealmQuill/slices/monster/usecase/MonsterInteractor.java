package ch.Elodin.RealmQuill.slices.monster.usecase;

import ch.Elodin.RealmQuill.core.entity.OfficialRules;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialTwinFilter;
import ch.Elodin.RealmQuill.slices.catalog.entity.CatalogKind;
import ch.Elodin.RealmQuill.slices.catalog.usecase.HiddenCatalogInteractor;
import ch.Elodin.RealmQuill.slices.catalog.usecase.model.CatalogListing;
import ch.Elodin.RealmQuill.slices.monster.entity.Monster;
import ch.Elodin.RealmQuill.slices.sourceaccess.usecase.SourceAccessInteractor;

import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.Objects;

@Service
public class MonsterInteractor {

    private static final String KEYWORD_SEPARATOR = ",";

    private final MonsterGateway monsterGateway;
    private final SourceAccessInteractor sourceAccess;
    private final HiddenCatalogInteractor hiddenCatalog;
    private final OfficialTwinFilter twins = new OfficialTwinFilter();

    public MonsterInteractor(MonsterGateway monsterGateway, SourceAccessInteractor sourceAccess,
                             HiddenCatalogInteractor hiddenCatalog) {
        this.monsterGateway = monsterGateway;
        this.sourceAccess = sourceAccess;
        this.hiddenCatalog = hiddenCatalog;
    }

    // Every read goes through visible(): monsters of a source book the user may not see do not exist for him, and an
    // official monster disappears behind its visible book twin.
    // The lists for pickers also leave out the monsters that the user has hidden (shown()).

    public List<Monster> getAll() {
        return shown(visible(monsterGateway.findAll()));
    }

    /** All visible monsters with the hidden ids, for the board. */
    public CatalogListing<Monster> getCatalog() {
        return hiddenCatalog.listing(CatalogKind.MONSTER, visible(monsterGateway.findAll()));
    }

    public List<Monster> getByKeyword(String keyword) {
        return shown(visible(monsterGateway.findByKeywordContaining(keyword)));
    }

    public List<Monster> getByChallengeRating(Double challengeRating) {
        return shown(visible(monsterGateway.findByChallengeRating(challengeRating)));
    }

    public List<Monster> searchByName(String name) {
        return shown(visible(monsterGateway.findByNameContainingIgnoreCase(name)));
    }

    // The filter values include hidden monsters: the board shows them again on request.

    /** Keywords are stored comma separated in one column. */
    public List<String> getKeywords() {
        return visible(monsterGateway.findAll()).stream()
                .map(Monster::getKeyword)
                .filter(Objects::nonNull)
                .flatMap(keywords -> Arrays.stream(keywords.split(KEYWORD_SEPARATOR)))
                .map(String::trim)
                .filter(keyword -> !keyword.isEmpty())
                .distinct()
                .toList();
    }

    public List<Double> getChallengeRatings() {
        return visible(monsterGateway.findAll()).stream().map(Monster::getChallengeRating).distinct().toList();
    }

    public List<String> getBooks() {
        return visible(monsterGateway.findAll()).stream()
                .map(Monster::getSourceBook)
                .filter(book -> book != null && !book.isBlank())
                .distinct()
                .toList();
    }

    public Monster create(Monster monster) {
        if (monster == null) {
            throw new IllegalArgumentException("Monster fehlt");
        }
        // The official source is public: with it, a user could publish own content to all users.
        if (OfficialRules.isOfficial(monster.getSourceBook())) {
            throw new IllegalArgumentException("Die Quelle " + OfficialRules.SOURCE_NAME + " ist für offizielle Einträge reserviert");
        }
        return monsterGateway.save(monster);
    }

    /** The monster, if the current user may see its source book; else 404. */
    public Monster getVisible(int id) {
        final Monster monster = monsterGateway.getById(id);
        if (!sourceAccess.mayRead(monster.getSourceBook())) {
            throw new NotFoundException("Monster", id);
        }
        return monster;
    }

    public Monster setFavorite(int id, Integer isFavorite) {
        final Monster monster = getVisible(id);
        if (isFavorite == null) {
            throw new IllegalArgumentException("isFavorite fehlt");
        }
        monster.setIsFavorite(isFavorite);
        return monsterGateway.save(monster);
    }

    /** Hides the monster for the current user or shows it again. */
    public Monster setHidden(int id, boolean hidden) {
        final Monster monster = getVisible(id);
        hiddenCatalog.setHidden(CatalogKind.MONSTER, id, hidden);
        return monster;
    }

    private List<Monster> visible(List<Monster> monsters) {
        return twins.withoutTwins(sourceAccess.visible(monsters, Monster::getSourceBook), Monster::getId,
                sourceAccess.visible(monsterGateway.findLinkedToOfficial(), Monster::getSourceBook),
                Monster::getOfficialRefId);
    }

    private List<Monster> shown(List<Monster> monsters) {
        return hiddenCatalog.shown(CatalogKind.MONSTER, monsters, Monster::getId);
    }
}
