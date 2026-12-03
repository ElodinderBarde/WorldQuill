package ch.Elodin.RealmQuill.slices.gamelog.usecase.model;

import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLogKind;

/** Entry from the client: MANUAL (free text) or COMBAT_END (the combat runs only in the browser). */
public record GameLogEntryRequest(GameLogKind kind, String text, Integer campaignId) {
}
