package ch.Elodin.RealmQuill.slices.monster.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.monster.entity.Monster;
import ch.Elodin.RealmQuill.slices.monster.entity.MonsterAction;
import ch.Elodin.RealmQuill.slices.monster.entity.MonsterStatBlock;

import java.util.List;
import java.util.Optional;

/**
 * Stat block of a monster: its own one, or the one of its official twin. So a book monster shows the official values
 * next to its book pages.
 */
public class MonsterStatBlockInteractor {

    private static final String STAT_BLOCK = "Werteblock von Monster";

    private final MonsterInteractor monsters;
    private final MonsterStatBlockGateway statBlocks;
    private final MonsterActionGateway actions;

    public MonsterStatBlockInteractor(MonsterInteractor monsters, MonsterStatBlockGateway statBlocks,
                                      MonsterActionGateway actions) {
        this.monsters = monsters;
        this.statBlocks = statBlocks;
        this.actions = actions;
    }

    /** @throws NotFoundException if the user may not see the monster or neither it nor its twin has a stat block */
    public StatBlock of(int monsterId) {
        final Monster monster = monsters.getVisible(monsterId);
        final MonsterStatBlock block = statBlocks.findById(monster.getId())
                .or(() -> twinBlock(monster))
                .orElseThrow(() -> new NotFoundException(STAT_BLOCK, monsterId));
        return new StatBlock(block, actions.findByMonsterId(block.getMonsterId()));
    }

    private Optional<MonsterStatBlock> twinBlock(Monster monster) {
        return Optional.ofNullable(monster.getOfficialRefId()).flatMap(statBlocks::findById);
    }

    /** The values and the traits and actions in the order of the book. */
    public record StatBlock(MonsterStatBlock values, List<MonsterAction> actions) {
    }
}
