package ch.Elodin.RealmQuill.slices.admin.framework.web;

import ch.Elodin.RealmQuill.slices.admin.usecase.ActiveUserTracker;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Registers the count of the active users for all paths of the API except the internal status. */
@Configuration
public class ActivityConfig implements WebMvcConfigurer {

    private final ActiveUserTracker tracker;

    public ActivityConfig(ActiveUserTracker tracker) {
        this.tracker = tracker;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new ActivityInterceptor(tracker))
                .addPathPatterns("/api/**")
                .excludePathPatterns("/api/internal/**");
    }
}
