package ch.Elodin.RealmQuill.slices.npc.usecase.model.request;

/**
 * Class of a generated NPC when the user has not fixed one: a random class, or none (for example a farmer).
 * A fixed class or subclass always stays.
 */
public enum ClassGeneration {
    RANDOM,
    /**
     * Townsfolk (NPCs of a map publication): most have no class, some have a random one
     * (NpcGeneratorInteractor.CLASS_SHARE_OF_TOWNSFOLK).
     */
    SOMETIMES,
    NONE
}
