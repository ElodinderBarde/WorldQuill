package ch.Elodin.RealmQuill.slices.npc.usecase.model.request;

/**
 * Place and workplace of an NPC. locationId: place where the NPC lives or stays (null: without place).
 * shopId with employeeRoleId or customerRoleId: the shop where the NPC works or is a customer (all null: no shop).
 */
public record NpcPlaceRequest(Integer locationId, Integer shopId, Integer employeeRoleId, Integer customerRoleId) {
}
