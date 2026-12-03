package ch.Elodin.RealmQuill.slices.clan.adapter.mapper;

import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.clan.usecase.model.response.ClanDTO;
import ch.Elodin.RealmQuill.slices.world.entity.Location;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ClanMapper {

    public ClanDTO toClanDTO(Clan clan) {
        final ClanDTO dto = new ClanDTO();
        dto.setId(clan.getId());
        dto.setClan(clan.getClan());
        dto.setMemberCount(clan.getMemberCount());
        dto.setClanNotes(clan.getClanNotes());
        dto.setIsFamilyClan(clan.getIsFamilyClan() != null ? clan.getIsFamilyClan().toString() : null);
        dto.setHistorical(clan.isHistorical());
        dto.setFactionId(clan.getFaction() != null ? clan.getFaction().getId() : null);
        final Location location = clan.getLocation();
        if (location != null) {
            dto.setLocationId(location.getId());
            if (location.getCity() != null) {
                dto.setCityName(location.getCity().getCityName());
            }
            if (location.getVillage() != null) {
                dto.setVillageName(location.getVillage().getName());
            }
        }
        return dto;
    }

    public List<ClanDTO> toClanDTOs(List<Clan> clans) {
        return clans.stream().map(this::toClanDTO).toList();
    }
}
