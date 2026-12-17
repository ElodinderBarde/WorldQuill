package ch.Elodin.RealmQuill.slices.admin.usecase.model;

import java.time.Instant;
import java.util.List;

/**
 * Users with a request in the last minutes (admin page).
 *
 * @param windowMinutes length of the window: a user counts until this time after his last request
 * @param users         the latest request first
 */
public record ActiveUsersDTO(int count, long windowMinutes, List<ActiveUserDTO> users) {

    public record ActiveUserDTO(String username, Instant lastRequest) {
    }
}
