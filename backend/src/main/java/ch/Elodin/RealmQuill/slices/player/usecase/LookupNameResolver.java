package ch.Elodin.RealmQuill.slices.player.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Background;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Gender;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.NpcClass;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Race;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Subclass;
import ch.Elodin.RealmQuill.slices.player.usecase.CharacterNameAliases.Category;

import java.util.List;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Stream;

/**
 * Maps a name of a character sheet to an entry of a shared lookup table.
 * Order: German alias, then the name itself (both without case); without match a new entry is created
 * with the German alias, or with the name itself when no alias exists.
 */
public class LookupNameResolver {

    private final EntityGatewayCatalog catalog;
    private final CharacterNameAliases aliases;

    public LookupNameResolver(EntityGatewayCatalog catalog, CharacterNameAliases aliases) {
        this.catalog = catalog;
        this.aliases = aliases;
    }

    public Race race(String sourceName) {
        return resolve(Category.RACE, sourceName, Race.class, Race::getRacename, name -> {
            final Race race = new Race();
            race.setRacename(name);
            return race;
        });
    }

    public NpcClass npcClass(String sourceName) {
        return resolve(Category.CLASS, sourceName, NpcClass.class, NpcClass::getClassname, name -> {
            final NpcClass npcClass = new NpcClass();
            npcClass.setClassname(name);
            return npcClass;
        });
    }

    /** The subclass belongs to the class; without class no subclass is stored. */
    public Subclass subclass(String sourceName, NpcClass npcClass) {
        if (npcClass == null) {
            return null;
        }
        return resolve(Category.SUBCLASS, sourceName, Subclass.class, Subclass::getSubclassname, name -> {
            final Subclass subclass = new Subclass();
            subclass.setSubclassname(name);
            subclass.setNpcClass(npcClass);
            return subclass;
        });
    }

    public Gender gender(String sourceName) {
        return resolve(Category.GENDER, sourceName, Gender.class, Gender::getGendername, name -> {
            final Gender gender = new Gender();
            gender.setGendername(name);
            return gender;
        });
    }

    public Background background(String sourceName) {
        return resolve(Category.BACKGROUND, sourceName, Background.class, Background::getName, name -> {
            final Background background = new Background();
            background.setName(name);
            return background;
        });
    }

    private <T> T resolve(Category category, String sourceName, Class<T> type, Function<T, String> nameOf,
                          Function<String, T> newEntry) {
        if (sourceName == null || sourceName.isBlank()) {
            return null;
        }
        final Optional<String> germanName = aliases.germanName(category, sourceName);
        final EntityGateway<T, Integer> gateway = catalog.gatewayFor(type);
        final List<T> entries = gateway.findAll();
        return Stream.concat(germanName.stream(), Stream.of(sourceName.trim()))
                .flatMap(candidate -> entries.stream()
                        .filter(entry -> candidate.equalsIgnoreCase(trimmed(nameOf.apply(entry))))
                        .limit(1))
                .findFirst()
                .orElseGet(() -> gateway.save(newEntry.apply(germanName.orElse(sourceName.trim()))));
    }

    private static String trimmed(String value) {
        return value == null ? "" : value.trim();
    }
}
