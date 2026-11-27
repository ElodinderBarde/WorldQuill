package ch.Elodin.RealmQuill.core.usecase.security;

public interface TokenIssuer {

    String issueToken(String username, String role);
}
