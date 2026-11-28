package ch.Elodin.RealmQuill.slices.npc.adapter.mapper;

import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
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
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Race;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Subclass;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.TalkingStyle;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Trousers;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcProfile;

import org.springframework.stereotype.Component;

import java.util.function.ToIntFunction;

/**
 * Generated, not yet saved NPC as write request. The client keeps this draft and sends it back
 * unchanged to save the NPC, or with own ids as fixed values for the next generation.
 */
@Component
public class NpcDraftMapper {

    public NpcWriteDTO toDraft(NpcProfile profile) {
        final Npc npc = profile.npc();
        final NpcWriteDTO draft = new NpcWriteDTO();
        draft.setFirstnameId(idOf(npc.getFirstname(), Firstname::getId));
        draft.setLastnameId(idOf(npc.getLastname(), Lastname::getId));
        draft.setRaceId(idOf(npc.getRace(), Race::getId));
        draft.setGenderId(idOf(npc.getGender(), Gender::getId));
        draft.setNpc_age(npc.getNpc_age());
        draft.setClassId(idOf(npc.getNpcClass(), NpcClass::getId));
        draft.setSubclassId(idOf(npc.getSubclass(), Subclass::getId));
        draft.setLevelId(idOf(npc.getLevel(), Level::getId));
        draft.setArmorId(idOf(npc.getArmor_ID(), Armor::getId));
        draft.setClanId(idOf(npc.getClan(), Clan::getId));
        draft.setClan_position(npc.getClan_position());
        draft.setSymbol(npc.getSymbol());
        draft.setBackgroundId(idOf(npc.getBackground(), Background::getId));
        draft.setPersonalityId(idOf(npc.getPersonality(), Personality::getId));
        draft.setOtherDescriptionId(idOf(npc.getOtherDescription(), OtherDescription::getId));
        draft.setLikesId(idOf(npc.getLikes(), Likes::getId));
        draft.setDislikesId(idOf(npc.getDislikes(), Dislikes::getId));
        draft.setIdealsId(idOf(npc.getIdeals(), Ideals::getId));
        draft.setFlawId(idOf(npc.getFlaw(), Flaw::getId));
        draft.setBetonungId(idOf(npc.getBetonung(), Betonung::getId));
        draft.setTalkingstyleId(idOf(npc.getTalkingstyle(), TalkingStyle::getId));
        draft.setKleidungQualiId(idOf(npc.getKleidungQuali(), KleidungQuali::getId));
        draft.setJacketsId(idOf(npc.getJackets(), Jackets::getId));
        draft.setTrousersId(idOf(npc.getTrousers(), Trousers::getId));
        draft.setJewelleryId(idOf(npc.getJewellery(), Jewellery::getId));
        draft.setHairstyleId(idOf(npc.getHairstyle(), Hairstyle::getId));
        draft.setHaircolorId(idOf(npc.getHaircolor(), Haircolor::getId));
        draft.setBeardstyleId(idOf(npc.getBeardstyle(), Beardstyle::getId));
        setAbilityScores(draft, profile.stats());
        return draft;
    }

    private void setAbilityScores(NpcWriteDTO draft, Stats stats) {
        if (stats == null) {
            return;
        }
        draft.setStrength(stats.getStrength());
        draft.setDexterity(stats.getDexterity());
        draft.setConstitution(stats.getConstitution());
        draft.setIntelligence(stats.getIntelligence());
        draft.setWisdom(stats.getWisdom());
        draft.setCharisma(stats.getCharisma());
    }

    private <T> Integer idOf(T entry, ToIntFunction<T> id) {
        return entry == null ? null : id.applyAsInt(entry);
    }
}
