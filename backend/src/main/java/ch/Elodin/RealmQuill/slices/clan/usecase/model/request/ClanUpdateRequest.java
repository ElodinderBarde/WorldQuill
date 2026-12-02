package ch.Elodin.RealmQuill.slices.clan.usecase.model.request;

/** New values of a clan. isFamilyClan: true = family clan. locationId null = no seat. */
public record ClanUpdateRequest(String name, boolean isFamilyClan, Integer locationId) {
}
