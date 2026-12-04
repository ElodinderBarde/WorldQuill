package ch.Elodin.RealmQuill.slices.monster.adapter.web;

import ch.Elodin.RealmQuill.slices.catalog.usecase.model.HiddenRequest;
import ch.Elodin.RealmQuill.slices.monster.adapter.mapper.MonsterMapper;
import ch.Elodin.RealmQuill.slices.monster.usecase.MonsterInteractor;
import ch.Elodin.RealmQuill.slices.monster.usecase.MonsterStatBlockInteractor;
import ch.Elodin.RealmQuill.slices.monster.usecase.model.response.MonsterStatBlockDTO;
import ch.Elodin.RealmQuill.slices.monster.usecase.model.response.MonsterDTO;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;

import java.util.List;

@RestController
@RequestMapping("/api/monsters")
public class MonsterController {

    private final MonsterInteractor monsterInteractor;
    private final MonsterMapper monsterMapper;
    private final MonsterStatBlockInteractor statBlocks;

    public MonsterController(MonsterInteractor monsterInteractor, MonsterMapper monsterMapper,
                             MonsterStatBlockInteractor statBlocks) {
        this.monsterInteractor = monsterInteractor;
        this.monsterMapper = monsterMapper;
        this.statBlocks = statBlocks;
    }

    /**
     * Without name: all monsters. With name: search by name. Both without the monsters that the user has hidden.
     * withHidden=true (board): all monsters, each with the mark "hidden".
     */
    @GetMapping
    public List<MonsterDTO> getMonsters(@RequestParam(required = false) String name,
                                        @RequestParam(defaultValue = "false") boolean withHidden) {
        if (withHidden) {
            return monsterMapper.toDTOList(monsterInteractor.getCatalog());
        }
        if (name == null) {
            return monsterMapper.toDTOList(monsterInteractor.getAll());
        }
        return monsterMapper.toDTOList(monsterInteractor.searchByName(name));
    }

    @GetMapping("/keywords")
    public List<String> getKeywords() {
        return monsterInteractor.getKeywords();
    }

    @GetMapping("/challenge-ratings")
    public List<Double> getChallengeRatings() {
        return monsterInteractor.getChallengeRatings();
    }

    @GetMapping("/books")
    public List<String> getBooks() {
        return monsterInteractor.getBooks();
    }

    @GetMapping("/by-keyword/{keyword}")
    public List<MonsterDTO> byKeyword(@PathVariable String keyword) {
        return monsterMapper.toDTOList(monsterInteractor.getByKeyword(keyword));
    }

    @GetMapping("/by-challenge-rating/{cr}")
    public List<MonsterDTO> byChallengeRating(@PathVariable("cr") Double challengeRating) {
        return monsterMapper.toDTOList(monsterInteractor.getByChallengeRating(challengeRating));
    }

    /** Own stat block or the one of the official twin; 404 if neither exists. */
    @GetMapping("/{id}/stat-block")
    public MonsterStatBlockDTO statBlock(@PathVariable int id) {
        return monsterMapper.toDTO(statBlocks.of(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MonsterDTO create(@RequestBody MonsterDTO dto) {
        return monsterMapper.toDTO(monsterInteractor.create(monsterMapper.toEntity(dto)));
    }

    @PutMapping("/{id}/hidden")
    public MonsterDTO setHidden(@PathVariable int id, @RequestBody HiddenRequest request) {
        return monsterMapper.withHidden(monsterInteractor.setHidden(id, request.hidden()), request.hidden());
    }

    @PutMapping("/{id}/favorite")
    public MonsterDTO setFavorite(@PathVariable int id, @RequestBody MonsterDTO dto) {
        return monsterMapper.toDTO(monsterInteractor.setFavorite(id, dto.getIsFavorite()));
    }
}
