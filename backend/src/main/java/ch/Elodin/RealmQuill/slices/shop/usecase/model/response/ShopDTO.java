package ch.Elodin.RealmQuill.slices.shop.usecase.model.response;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor
public class ShopDTO {
    private int id;
    private String name;
    private int shopTypeId;
    private String shopTypeName;
    private int locationId;
    private String locationName;
    private String cityName;
    private String notes;
    // Neu nach DB-Migration
    private Integer campaignId;
}