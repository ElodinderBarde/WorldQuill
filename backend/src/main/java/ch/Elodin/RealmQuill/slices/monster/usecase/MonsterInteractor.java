package ch.Elodin.RealmQuill.slices.monster.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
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

    public MonsterInteractor(MonsterGateway monsterGateway, SourceAccessInteractor sourceAccess) {
        this.monsterGateway = monsterGateway;
        this.sourceAccess = sourceAccess;
    }

    // Every read goes through visible(): monsters of a source book the user may not see do not exist for him.

    public List<Monster> getAll() {
        return visible(monsterGateway.findAll());
    }

    public List<Monster> getByKeyword(String keyword) {
        return visible(monsterGateway.findByKeywordContaining(keyword));
    }

    public List<Monster> getByChallengeRating(Double challengeRating) {
        return visible(monsterGateway.findByChallengeRating(challengeRating));
    }

    public List<Monster> searchByName(String name) {
        return visible(monsterGateway.findByNameContainingIgnoreCase(name));
    }

    /** Keywords are stored comma separated in one column. */
    public List<String> getKeywords() {
        return getAll().stream()
                .map(Monster::getKeyword)
                .filter(Objects::nonNull)
                .flatMap(keywords -> Arrays.stream(keywords.split(KEYWORD_SEPARATOR)))
                .map(String::trim)
                .filter(keyword -> !keyword.isEmpty())
                .distinct()
                .toList();
    }

    public List<Double> getChallengeRatings() {
        return getAll().stream().map(Monster::getChallengeRating).distinct().toList();
    }

    public List<String> getBooks() {
        return getAll().stream()
                .map(Monster::getSourceBook)
                .filter(book -> book != null && !book.isBlank())
                .distinct()
                .toList();
    }

    public Monster create(Monster monster) {
        if (monster == null) {
            throw new IllegalArgumentException("Monster fehlt");
        }
        return monsterGateway.save(monster);
    }

    public Monster setFavorite(int id, Integer isFavorite) {
        final Monster monster = monsterGateway.getById(id);
        if (!sourceAccess.mayRead(monster.getSourceBook())) {
            throw new NotFoundException("Monster", id);
        }
        if (isFavorite == null) {
            throw new IllegalArgumentException("isFavorite fehlt");
        }
        monster.setIsFavorite(isFavorite);
        return monsterGateway.save(monster);
    }

    private List<Monster> visible(List<Monster> monsters) {
        return sourceAccess.visible(monsters, Monster::getSourceBook);
    }
}
