package ch.Elodin.RealmQuill.slices.npc.usecase.model.request;

/**
 * Workplace of an NPC, set from the shop page: shop with exactly one role (employee or customer).
 * All null: the NPC leaves its shop. The place where the NPC lives stays unchanged.
 */
public record NpcWorkplaceRequest(Integer shopId, Integer employeeRoleId, Integer customerRoleId) {
}
