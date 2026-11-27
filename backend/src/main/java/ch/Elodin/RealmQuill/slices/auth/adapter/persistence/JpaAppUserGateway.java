package ch.Elodin.RealmQuill.slices.auth.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.framework.persistence.AppUserRepository;
import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;

import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class JpaAppUserGateway extends JpaEntityGateway<AppUser, Long> implements AppUserGateway {

    private final AppUserRepository repository;

    public JpaAppUserGateway(AppUserRepository repository) {
        super(repository, AppUser.class);
        this.repository = repository;
    }

    @Override
    public Optional<AppUser> findByUsername(String username) {
        return repository.findByUsername(username);
    }

    @Override
    public Optional<AppUser> findByEmail(String email) {
        return repository.findByEmail(email);
    }

    @Override
    public Optional<AppUser> findByEmailAndPassword(String email, String password) {
        return repository.findByEmailAndPassword(email, password);
    }

    @Override
    public boolean existsByUsername(String username) {
        return repository.existsByUsername(username);
    }

    @Override
    public boolean existsByEmail(String email) {
        return repository.existsByEmail(email);
    }
}
