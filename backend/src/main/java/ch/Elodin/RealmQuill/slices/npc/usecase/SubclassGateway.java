package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Subclass;

import java.util.List;

public interface SubclassGateway extends EntityGateway<Subclass, Integer> {

    List<Subclass> findByClassname(String classname);

    List<Subclass> findByClassId(int classId);
}
