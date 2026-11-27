package ch.Elodin.RealmQuill.slices.monster.usecase;

import ch.Elodin.RealmQuill.slices.monster.entity.Monster;

import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.Objects;

@Service
public class MonsterInteractor {

    private static final String KEYWORD_SEPARATOR = ",";

    private final MonsterGateway monsterGateway;

    public MonsterInteractor(MonsterGateway monsterGateway) {
        this.monsterGateway = monsterGateway;
    }

    public List<Monster> getAll() {
        return monsterGateway.findAll();
    }

    public List<Monster> getByKeyword(String keyword) {
        return monsterGateway.findByKeywordContaining(keyword);
    }

    public List<Monster> getByChallengeRating(Double challengeRating) {
        return monsterGateway.findByChallengeRating(challengeRating);
    }

    public List<Monster> searchByName(String name) {
        return monsterGateway.findByNameContainingIgnoreCase(name);
    }

    /** Keywords are stored comma separated in one column. */
    public List<String> getKeywords() {
        return monsterGateway.findAll().stream()
                .map(Monster::getKeyword)
                .filter(Objects::nonNull)
                .flatMap(keywords -> Arrays.stream(keywords.split(KEYWORD_SEPARATOR)))
                .map(String::trim)
                .filter(keyword -> !keyword.isEmpty())
                .distinct()
                .toList();
    }

    public List<Double> getChallengeRatings() {
        return monsterGateway.findAll().stream().map(Monster::getChallengeRating).distinct().toList();
    }

    public List<String> getBooks() {
        return monsterGateway.findAll().stream()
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
        if (isFavorite == null) {
            throw new IllegalArgumentException("isFavorite fehlt");
        }
        monster.setIsFavorite(isFavorite);
        return monsterGateway.save(monster);
    }
}
