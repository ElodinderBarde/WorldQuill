package ch.Elodin.RealmQuill.core.framework.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/** Only place for CORS. Spring Security uses this source (see SecurityConfig.cors). */
@Configuration
@EnableConfigurationProperties(CorsProperties.class)
public class CorsConfig {

    private static final List<String> ALLOWED_METHODS = List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS");

    /** Foundry runs under any address of the GM; access only with the token in a header, never with cookies. */
    private static final String FOUNDRY_RELAY_PATH = "/api/foundry-relay/**";

    @Bean
    public CorsConfigurationSource corsConfigurationSource(CorsProperties corsProperties) {
        final CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(corsProperties.allowedOrigins());
        config.setAllowedMethods(ALLOWED_METHODS);
        config.setAllowedHeaders(List.of(CorsConfiguration.ALL));
        config.setAllowCredentials(true);

        final UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        // First match wins: the relay path before "/**".
        source.registerCorsConfiguration(FOUNDRY_RELAY_PATH, foundryRelayConfig());
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    private static CorsConfiguration foundryRelayConfig() {
        final CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of(CorsConfiguration.ALL));
        config.setAllowedMethods(List.of("GET", "POST", "OPTIONS"));
        config.setAllowedHeaders(List.of(CorsConfiguration.ALL));
        config.setAllowCredentials(false);
        return config;
    }
}
