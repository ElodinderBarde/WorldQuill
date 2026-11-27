package ch.Elodin.RealmQuill.slices.auth.adapter.web;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.UserAccountInteractor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class AppUserController {

    private final UserAccountInteractor userAccountInteractor;

    public AppUserController(UserAccountInteractor userAccountInteractor) {
        this.userAccountInteractor = userAccountInteractor;
    }

    @PostMapping("/register")
    public ResponseEntity<AppUser> save(@RequestBody AppUser appUser) {
        return ResponseEntity.ok(userAccountInteractor.register(appUser));
    }

    @PostMapping("/login")
    public ResponseEntity<AppUser> login(@RequestBody AppUser appUser) {
        return userAccountInteractor.login(appUser.getEmail(), appUser.getPassword())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }

    @GetMapping("/all")
    public ResponseEntity<Iterable<AppUser>> findAll() {
        return ResponseEntity.ok(userAccountInteractor.getAll());
    }

    @GetMapping("/debug")
    public String debug() {
        return "AppUserController is working!";
    }
}
