package ch.Elodin.RealmQuill.slices.shop.adapter.mapper;

import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopDTO;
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
}
