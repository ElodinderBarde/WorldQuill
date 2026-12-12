package ch.Elodin.RealmQuill.slices.shop.usecase.model.response;

/**
 * Position of a shop employee as the user sees it. global true: position of all users (admin page);
 * false: own position of the current user ("eigene").
 */
public record ShopPositionDTO(int id, String position, boolean global) {
}
