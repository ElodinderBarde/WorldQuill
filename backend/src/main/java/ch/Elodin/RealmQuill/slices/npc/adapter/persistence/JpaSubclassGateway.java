package ch.Elodin.RealmQuill.slices.npc.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Subclass;
import ch.Elodin.RealmQuill.slices.npc.framework.persistence.SubclassRepository;
import ch.Elodin.RealmQuill.slices.npc.usecase.SubclassGateway;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaSubclassGateway extends JpaEntityGateway<Subclass, Integer> implements SubclassGateway {

    private final SubclassRepository repository;

    public JpaSubclassGateway(SubclassRepository repository) {
        super(repository, Subclass.class);
        this.repository = repository;
    }

    @Override
    public List<Subclass> findByClassname(String classname) {
        return repository.findByClassname(classname);
    }

    @Override
    public List<Subclass> findByClassId(int classId) {
        return repository.findByClassId(classId);
    }
}
