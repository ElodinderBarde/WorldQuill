package ch.Elodin.RealmQuill.slices.auth.framework.web;

import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Registers the guard of the read-only accounts for all paths of the API. */
@Configuration
public class ReadOnlyAccountConfig implements WebMvcConfigurer {

    private final CurrentUserGateway currentUser;

    public ReadOnlyAccountConfig(CurrentUserGateway currentUser) {
        this.currentUser = currentUser;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new ReadOnlyAccountInterceptor(currentUser)).addPathPatterns("/api/**");
    }
}
