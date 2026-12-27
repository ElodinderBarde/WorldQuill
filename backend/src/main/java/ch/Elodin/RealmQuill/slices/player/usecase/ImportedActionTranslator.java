package ch.Elodin.RealmQuill.slices.player.usecase;

import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedAction;

import java.util.List;

/**
 * German names for the abilities of an import (D&D Beyond and its PDF are English): the English name is compared
 * with the English names of the official rules and the item catalog. A name without match stays as it is.
 */
public interface ImportedActionTranslator {

    List<ImportedAction> translate(List<ImportedAction> actions);
}
