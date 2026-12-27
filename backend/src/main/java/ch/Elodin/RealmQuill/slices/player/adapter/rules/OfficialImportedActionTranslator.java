package ch.Elodin.RealmQuill.slices.player.adapter.rules;

import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.item.usecase.ItemGateway;
import ch.Elodin.RealmQuill.slices.player.entity.ActionKind;
import ch.Elodin.RealmQuill.slices.player.usecase.ImportedActionTranslator;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedAction;
import ch.Elodin.RealmQuill.slices.rules.usecase.RuleAbilitySearch;
import ch.Elodin.RealmQuill.slices.rules.usecase.model.RuleAbility;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

/**
 * Translates with the German SRD 5.2.1: spells only with spells, attacks with the weapons of the item catalog,
 * other abilities with class features and feats. Several entries with the same English name (for example
 * "Spellcasting" of every class) give the German name when they agree; the rule reference only for exactly one.
 */
public class OfficialImportedActionTranslator implements ImportedActionTranslator {

    private static final String SPELL = "SPELL";
    // Basic attack of every character; the SRD lists it in the rules glossary, not as an ability.
    private static final Map<String, String> BASIC_ATTACKS = Map.of("unarmed strike", "Waffenloser Schlag");

    private final RuleAbilitySearch ruleAbilities;
    private final ItemGateway items;

    public OfficialImportedActionTranslator(RuleAbilitySearch ruleAbilities, ItemGateway items) {
        this.ruleAbilities = ruleAbilities;
        this.items = items;
    }

    @Override
    public List<ImportedAction> translate(List<ImportedAction> actions) {
        final Map<String, List<RuleAbility>> rulesByName = ruleAbilities.allAbilities().stream()
                .filter(ability -> ability.nameEn() != null && ability.nameDe() != null)
                .collect(Collectors.groupingBy(ability -> key(ability.nameEn())));
        final Map<String, String> itemNames = items.findOfficial().stream()
                .filter(item -> item.getNameEn() != null && item.getItemName() != null)
                .collect(Collectors.toMap(item -> key(item.getNameEn()), Item::getItemName, (first, second) -> first));
        return actions.stream().map(action -> translated(action, rulesByName, itemNames)).toList();
    }

    private ImportedAction translated(ImportedAction action, Map<String, List<RuleAbility>> rulesByName,
                                      Map<String, String> itemNames) {
        final String name = key(action.name());
        if (action.kind() == ActionKind.ATTACK) {
            final String german = itemNames.getOrDefault(name, BASIC_ATTACKS.get(name));
            return german == null ? action : action.translated(german, null);
        }
        final boolean spell = action.kind() == ActionKind.SPELL;
        final List<RuleAbility> matches = rulesByName.getOrDefault(name, List.of()).stream()
                .filter(ability -> SPELL.equals(ability.kind()) == spell)
                .toList();
        final List<String> germanNames = matches.stream().map(RuleAbility::nameDe).distinct().toList();
        if (germanNames.size() != 1) {
            return action;
        }
        return action.translated(germanNames.get(0), matches.size() == 1 ? matches.get(0).ref() : null);
    }

    // D&D Beyond writes some names with a typographic apostrophe.
    private static String key(String name) {
        return Objects.toString(name, "").trim().replace('\u2019', '\'').toLowerCase(Locale.ROOT);
    }
}
