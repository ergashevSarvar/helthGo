package uz.education.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.AuditorAware;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import uz.education.entity.User;

import java.util.Optional;

@Configuration
public class JpaAuditingConfig {

    @Bean(name = "auditorAware")
    public AuditorAware<String> auditorAware() {
        return () -> {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication == null || !authentication.isAuthenticated() ||
                    authentication.getPrincipal() == null || authentication.getPrincipal().equals("anonymousUser")) {
                return Optional.empty();
            }

            if (authentication.getPrincipal() instanceof User) {
                String userId = ((User) authentication.getPrincipal()).getId();
                // System.out.println("JPA Auditing: Found authenticated user ID: " + userId);
                return Optional.ofNullable(userId);
            }

            return Optional.empty();
        };
    }
}
