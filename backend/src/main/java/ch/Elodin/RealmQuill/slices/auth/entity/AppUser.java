package ch.Elodin.RealmQuill.slices.auth.entity;


import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;


@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Builder
@Table(name = "app_users")
public class AppUser implements UserDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Version
    private Long version;

    @Column(nullable = false, length = 50, unique = true)
    private String username;

    @Column(nullable = false, length = 101, unique = true)
    private String email;

    // Holds the BCrypt hash. Never part of a JSON response.
    @JsonIgnore
    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RoleEnum role;

    // An admin sets this when the user adds unsuitable values to the shared lists (names, looks ...).
    @Column(name = "shared_lists_blocked", nullable = false)
    private boolean sharedListsBlocked;

    // False until the user opens the link of the confirmation mail. Only then the login and the reset work.
    @Column(name = "email_verified", nullable = false)
    private boolean emailVerified;

    // Demo account of the landing page: the server refuses every change (ReadOnlyAccountInterceptor). Set by an admin.
    @Column(name = "read_only", nullable = false)
    private boolean readOnly;

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
                // Spring Security benötigt ROLE_ prefix
        if (role == null) {
            return List.of();
        }
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

        }



