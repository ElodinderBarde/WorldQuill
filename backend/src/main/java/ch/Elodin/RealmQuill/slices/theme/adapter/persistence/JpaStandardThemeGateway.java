package ch.Elodin.RealmQuill.slices.theme.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.theme.entity.StandardTheme;
import ch.Elodin.RealmQuill.slices.theme.framework.persistence.StandardThemeRepository;
import ch.Elodin.RealmQuill.slices.theme.usecase.standard.StandardThemeGateway;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaStandardThemeGateway extends JpaEntityGateway<StandardTheme, Integer> implements StandardThemeGateway {

    private final StandardThemeRepository repository;

    public JpaStandardThemeGateway(StandardThemeRepository repository) {
        super(repository, StandardTheme.class);
        this.repository = repository;
    }

    @Override
    public List<StandardTheme> findAllOrdered() {
        return repository.findAllByOrderBySortOrderAsc();
    }

    @Override
    public List<StandardTheme> findWithMissingBackground() {
        return repository.findByImageSourceUrlIsNotNullAndImageKeyIsNull();
    }
}
