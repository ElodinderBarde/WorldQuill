package ch.Elodin.RealmQuill.slices.theme.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.theme.entity.UserTheme;
import ch.Elodin.RealmQuill.slices.theme.framework.persistence.UserThemeRepository;
import ch.Elodin.RealmQuill.slices.theme.usecase.UserThemeGateway;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class JpaUserThemeGateway extends JpaEntityGateway<UserTheme, Long> implements UserThemeGateway {

    private final UserThemeRepository repository;

    public JpaUserThemeGateway(UserThemeRepository repository) {
        super(repository, UserTheme.class);
        this.repository = repository;
    }

    @Override
    public List<UserTheme> findAllOrderedByName() {
        return repository.findAllByOrderByNameAsc();
    }

    @Override
    public Optional<UserTheme> findByName(String name) {
        return repository.findByNameIgnoreCase(name);
    }
}
