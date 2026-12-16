package ch.Elodin.RealmQuill.slices.npc.adapter.mapper;

import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.family.entity.Family;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.Stats;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Armor;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Background;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Beardstyle;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Betonung;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Dislikes;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Firstname;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Flaw;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Gender;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Haircolor;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Hairstyle;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Ideals;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Jackets;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Jewellery;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.KleidungQuali;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Lastname;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Level;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Likes;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.NpcClass;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.OtherDescription;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Personality;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Picture;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Race;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Subclass;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.TalkingStyle;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Trousers;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcAttribute;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcProfile;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcReadDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.StatsDTO;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopCustomer;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopEmployee;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopRelations;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.function.Function;

@Component
public class NpcMapper {

    private static final String UNASSIGNED_SHOP_RELATION = "Nicht Zugeordnet";
    private static final String UNKNOWN_SHOP_ROLE = "unbekannt";

    public NpcReadDTO toReadDTO(NpcProfile profile) {
        final Npc npc = profile.npc();
        final NpcReadDTO dto = new NpcReadDTO();
        dto.setNpcId(npc.getNpc_ID());
        dto.setVersion(npc.getVersion());
        dto.setFirstname(valueOf(npc.getFirstname(), Firstname::getFirstname));
        dto.setLastname(valueOf(npc.getLastname(), Lastname::getLastname));
        dto.setRace(valueOf(npc.getRace(), Race::getRacename));
        dto.setGender(valueOf(npc.getGender(), Gender::getGendername));
        dto.setNpcClass(valueOf(npc.getNpcClass(), NpcClass::getClassname));
        dto.setSubclass(valueOf(npc.getSubclass(), Subclass::getSubclassname));
        dto.setClan(valueOf(npc.getClan(), Clan::getClan));
        dto.setClanPosition(npc.getClan_position());
        dto.setMet(npc.isMet());
        dto.setAge(npc.getNpc_age());
        dto.setLevel(valueOf(npc.getLevel(), Level::getLvl));
        dto.setHaircolor(valueOf(npc.getHaircolor(), Haircolor::getName));
        dto.setHairstyle(valueOf(npc.getHairstyle(), Hairstyle::getName));
        dto.setBeardstyle(valueOf(npc.getBeardstyle(), Beardstyle::getName));
        dto.setTalkingStyle(valueOf(npc.getTalkingstyle(), TalkingStyle::getDescription));
        dto.setJackets(valueOf(npc.getJackets(), Jackets::getName));
        dto.setTrousers(valueOf(npc.getTrousers(), Trousers::getName));
        dto.setKleidungsQuali(valueOf(npc.getKleidungQuali(), KleidungQuali::getDescription));
        dto.setJewellery(valueOf(npc.getJewellery(), Jewellery::getName));
        dto.setArmor(valueOf(npc.getArmor_ID(), Armor::getAcValue));
        dto.setBackground(valueOf(npc.getBackground(), Background::getName));
        dto.setPersonality(valueOf(npc.getPersonality(), Personality::getDescription));
        dto.setFlaw(valueOf(npc.getFlaw(), Flaw::getName));
        dto.setLikes(valueOf(npc.getLikes(), Likes::getDescription));
        dto.setDislikes(valueOf(npc.getDislikes(), Dislikes::getDescription));
        dto.setIdeals(valueOf(npc.getIdeals(), Ideals::getDescription));
        dto.setOtherDescription(valueOf(npc.getOtherDescription(), OtherDescription::getText));
        dto.setBetonung(valueOf(npc.getBetonung(), Betonung::getBetonung));
        dto.setShopRelation(shopRelationText(npc.getShop_relations_ID()));
        dto.setFamily(valueOf(npc.getNpc_family_ID(), Family::getFamilyName));
        dto.setPictureUrl(valueOf(npc.getPicture(), Picture::getPicture));
        dto.setNotes(npc.getNotes());
        dto.setSymbol(npc.getSymbol());
        dto.setCampaignId(valueOf(npc.getCampaign(), Campaign::getId));
        dto.setNoteId(npc.getNoteId());
        dto.setAttributeIds(NpcAttribute.currentIds(npc));
        dto.setClanId(valueOf(npc.getClan(), Clan::getId));
        setPlace(dto, npc);
        if (profile.stats() != null) {
            dto.setStats(toStatsDTO(profile.stats()));
        }
        return dto;
    }

    public List<NpcReadDTO> toReadDTOs(List<NpcProfile> profiles) {
        return profiles.stream().map(this::toReadDTO).toList();
    }

    private void setPlace(NpcReadDTO dto, Npc npc) {
        dto.setLocationId(valueOf(npc.getLocation(), Location::getId));
        dto.setLocationName(valueOf(npc.getLocation(), Location::toString));
        dto.setHomeLocationId(valueOf(npc.getHomeLocation(), Location::getId));
        dto.setHomeLocationName(valueOf(npc.getHomeLocation(), Location::toString));
        dto.setHomeMarkerId(valueOf(npc.getHomeMarker(), MapMarker::getId));
        dto.setHomeMarkerLabel(valueOf(npc.getHomeMarker(), MapMarker::getLabel));
        final ShopRelations relation = npc.getShop_relations_ID();
        if (relation == null) {
            return;
        }
        final Shop shop = relation.getShop();
        dto.setShopId(valueOf(shop, Shop::getShopId));
        dto.setShopName(valueOf(shop, Shop::getName));
        dto.setShopLocationId(shop == null ? null : valueOf(shop.getLocation(), Location::getId));
        dto.setShopLocationName(shop == null ? null : valueOf(shop.getLocation(), Location::toString));
        dto.setEmployeeRoleId(valueOf(relation.getShopEmployeeRole(), ShopEmployee::getId));
        dto.setEmployeeRole(valueOf(relation.getShopEmployeeRole(), ShopEmployee::getPosition));
        dto.setCustomerRoleId(valueOf(relation.getShopCustomerRole(), ShopCustomer::getId));
        dto.setCustomerRole(valueOf(relation.getShopCustomerRole(), ShopCustomer::getPosition));
    }

    private StatsDTO toStatsDTO(Stats stats) {
        return new StatsDTO(stats.getStrength(), stats.getDexterity(), stats.getConstitution(),
                stats.getIntelligence(), stats.getWisdom(), stats.getCharisma());
    }

    private String shopRelationText(ShopRelations relation) {
        if (relation == null) {
            return UNASSIGNED_SHOP_RELATION;
        }
        String text;
        if (relation.getShopEmployeeRole() != null) {
            text = "Mitarbeiter: " + relation.getShopEmployeeRole().getPosition();
        } else if (relation.getShopCustomerRole() != null) {
            text = "Kunde: " + relation.getShopCustomerRole().getPosition();
        } else {
            text = UNKNOWN_SHOP_ROLE;
        }
        if (relation.getShop() != null) {
            text += " bei " + relation.getShop().getName() + " in " + relation.getShop().getLocation();
        }
        return text;
    }

    private <T, R> R valueOf(T source, Function<T, R> extractor) {
        return source == null ? null : extractor.apply(source);
    }
}
