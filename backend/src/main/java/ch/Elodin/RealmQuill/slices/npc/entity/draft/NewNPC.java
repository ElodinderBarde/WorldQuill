package ch.Elodin.RealmQuill.slices.npc.entity.draft;

import ch.Elodin.RealmQuill.slices.npc.entity.attribute.NpcClass;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Wallet;

import java.util.*;

public class NewNPC {
    NPCBasicInfo base;
    NPCClass NpcClass;
    NPCPersonality personality;
    NPCStats stats;
    NPCVisual visual;
    private List<NPCInventory> inventory = new ArrayList<NPCInventory>();
    private List<Wallet> wallet = new ArrayList<Wallet>();

}
