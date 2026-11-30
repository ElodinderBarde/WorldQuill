package ch.Elodin.RealmQuill.slices.player.adapter.sheet;

import ch.Elodin.RealmQuill.slices.player.entity.ActionKind;
import ch.Elodin.RealmQuill.slices.player.usecase.model.AbilityScores;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedAction;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedCharacter;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.Stream;

/**
 * Reads the form fields of the character sheet PDF of D&D Beyond (field name -> text).
 * The field names of that sheet contain irregular spaces ("Wpn2 AtkBonus "); they are normalized first.
 * Long English texts (features, spells, personality) are not taken over.
 */
public class PdfSheetFieldParser {

    private static final int WEAPON_ROWS = 6;
    private static final int ACTION_FIELDS = 3;
    private static final int DEFAULT_ABILITY_SCORE = 10;
    private static final Pattern CLASS_AND_LEVEL = Pattern.compile("^(.*?)\\s+(\\d+)$");
    private static final int CLASS_GROUP = 1;
    private static final int LEVEL_GROUP = 2;
    private static final Pattern SECTION_HEADER = Pattern.compile("^===\\s*(.+?)\\s*===\\s*$");
    private static final Pattern USAGE_SUFFIX = Pattern.compile("\\s+[\\u2022\\uFFFD]\\s+.*$");
    private static final String STANDARD_ACTIONS = "Standard Actions";
    private static final String LINE_BREAK = "\n";
    private static final String ANY_LINE_BREAK = "\\R";
    private static final Map<String, ActionKind> SECTION_KIND = Map.of(
            "ACTIONS", ActionKind.ACTION,
            "BONUS ACTIONS", ActionKind.BONUS_ACTION,
            "REACTIONS", ActionKind.REACTION);

    private record ClassLevel(String className, int level) {
    }

    public ImportedCharacter parse(Map<String, String> rawFields) {
        final Map<String, String> fields = rawFields.entrySet().stream()
                .filter(entry -> entry.getValue() != null)
                .collect(Collectors.toMap(entry -> normalizeName(entry.getKey()), Map.Entry::getValue,
                        (first, second) -> first));
        final List<ClassLevel> classes = classLevels(fields.get("CLASS LEVEL"));
        return new ImportedCharacter(
                SheetText.blankToNull(fields.get("CharacterName")),
                SheetText.blankToNull(fields.get("PLAYER NAME")),
                SheetText.blankToNull(fields.get("RACE")),
                classes.stream().max(Comparator.comparingInt(ClassLevel::level)).map(ClassLevel::className).orElse(null),
                null,
                classes.stream().mapToInt(ClassLevel::level).sum(),
                SheetText.blankToNull(fields.get("GENDER")),
                SheetText.blankToNull(fields.get("BACKGROUND")),
                SheetText.firstNumber(fields.get("AGE")),
                abilities(fields),
                SheetText.firstNumber(fields.get("MaxHP")),
                SheetText.firstNumber(fields.get("CurrentHP")),
                SheetText.firstNumber(fields.get("TempHP")),
                SheetText.firstNumber(fields.get("AC")),
                SheetText.firstNumber(fields.get("Speed")),
                SheetText.firstNumber(fields.get("Init")),
                SheetText.firstNumber(fields.get("ProfBonus")),
                SheetText.firstNumber(fields.get("Passive1")),
                Stream.concat(weapons(fields).stream(), actions(fields).stream()).toList(),
                null);
    }

    static String normalizeName(String fieldName) {
        return fieldName.trim().replaceAll("\\s+", " ");
    }

    /** "Bard 5" or "Fighter 3 / Wizard 2". */
    private List<ClassLevel> classLevels(String text) {
        if (text == null) {
            return List.of();
        }
        return Stream.of(text.split("/"))
                .map(String::trim)
                .map(CLASS_AND_LEVEL::matcher)
                .filter(Matcher::matches)
                .map(matcher -> new ClassLevel(matcher.group(CLASS_GROUP), Integer.parseInt(matcher.group(LEVEL_GROUP))))
                .toList();
    }

    private AbilityScores abilities(Map<String, String> fields) {
        return new AbilityScores(score(fields, "STR"), score(fields, "DEX"), score(fields, "CON"),
                score(fields, "INT"), score(fields, "WIS"), score(fields, "CHA"));
    }

    private int score(Map<String, String> fields, String key) {
        return Optional.ofNullable(SheetText.firstNumber(fields.get(key))).orElse(DEFAULT_ABILITY_SCORE);
    }

    private List<ImportedAction> weapons(Map<String, String> fields) {
        return IntStream.rangeClosed(1, WEAPON_ROWS)
                .mapToObj(row -> weapon(fields, row))
                .flatMap(Optional::stream)
                .toList();
    }

    // The first row is "Wpn Name", the others "Wpn Name 2" ...
    private Optional<ImportedAction> weapon(Map<String, String> fields, int row) {
        final String name = SheetText.blankToNull(fields.get(row == 1 ? "Wpn Name" : "Wpn Name " + row));
        if (name == null) {
            return Optional.empty();
        }
        final String damage = fields.get("Wpn" + row + " Damage");
        return Optional.of(new ImportedAction(ActionKind.ATTACK, name,
                SheetText.firstNumber(fields.get("Wpn" + row + " AtkBonus")),
                SheetText.damageDice(damage), SheetText.damageType(damage).orElse(null)));
    }

    /**
     * Names in the sections "=== ACTIONS ===" etc. The text runs over several fields, so the fields are joined
     * first. A name is a line without indentation whose next text line is indented (its description);
     * a description paragraph that continues in the next field has no indented line after it and stays out.
     */
    private List<ImportedAction> actions(Map<String, String> fields) {
        final String text = IntStream.rangeClosed(1, ACTION_FIELDS)
                .mapToObj(index -> fields.get("Actions" + index))
                .filter(part -> part != null && !part.isBlank())
                .collect(Collectors.joining(LINE_BREAK));
        final List<ImportedAction> actions = new ArrayList<>();
        collectActions(text, actions);
        return actions;
    }

    private void collectActions(String text, List<ImportedAction> actions) {
        ActionKind kind = ActionKind.OTHER;
        final String[] lines = text.split(ANY_LINE_BREAK);
        for (int index = 0; index < lines.length; ++index) {
            final String line = lines[index];
            final Matcher header = SECTION_HEADER.matcher(line.trim());
            if (header.matches()) {
                kind = SECTION_KIND.getOrDefault(header.group(1).toUpperCase(), ActionKind.OTHER);
            } else if (isActionName(line) && isFollowedByDescription(lines, index)) {
                actions.add(ImportedAction.of(kind, USAGE_SUFFIX.matcher(line.trim()).replaceAll("")));
            }
        }
    }

    private static boolean isFollowedByDescription(String[] lines, int index) {
        for (int next = index + 1; next < lines.length; ++next) {
            if (!lines[next].isBlank()) {
                return Character.isWhitespace(lines[next].charAt(0));
            }
        }
        return false;
    }

    private boolean isActionName(String line) {
        return !line.isBlank() && !Character.isWhitespace(line.charAt(0)) && !line.trim().equals(STANDARD_ACTIONS);
    }
}
