package ch.Elodin.RealmQuill.slices.shop.adapter.mapper;

import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopDTO;
import ch.Elodin.RealmQuill.slices.world.entity.City;
import ch.Elodin.RealmQuill.slices.world.entity.Location;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ShopMapper {

    public ShopDTO toDTO(Shop shop) {
        final ShopDTO dto = new ShopDTO();
        dto.setId(shop.getShopId());
        dto.setName(shop.getName());
        dto.setNotes(shop.getNotes());
        if (shop.getShopType() != null) {
            dto.setShopTypeId(shop.getShopType().getId());
            dto.setShopTypeName(shop.getShopType().getName());
        }
        final Location location = shop.getLocation();
        if (location != null) {
            dto.setLocationId(location.getId());
            if (location.getCity() != null) {
                dto.setCityName(location.getCity().getCityName());
            }
            dto.setLocationName(location.getLocationName());
            if (shop.getCampaign() != null) {
                dto.setCampaignId(shop.getCampaign().getId());
            }
        }
        return dto;
    }

    public List<ShopDTO> toDTOList(List<Shop> shops) {
        return shops.stream().map(this::toDTO).toList();
    }

    /**
     * Response of POST /api/shops. Differs from {@link #toDTO}: locationName is Location.toString()
     * and campaignId carries the city id. Kept as is because the frontend uses this response.
     */
    public ShopDTO toCreatedDTO(Shop shop) {
        final Location location = shop.getLocation();
        final City city = location != null ? location.getCity() : null;
        return new ShopDTO(
                shop.getShopId(),
                shop.getName(),
                shop.getShopType() != null ? shop.getShopType().getId() : 0,
                shop.getShopType() != null ? shop.getShopType().getName() : null,
                location != null ? location.getId() : 0,
                location != null ? location.toString() : null,
                city != null ? city.getCityName() : null,
                city != null ? city.getId() : 0,
                shop.getNotes());
    }
}
