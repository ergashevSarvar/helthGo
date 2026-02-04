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

            Object principal = authentication.getPrincipal();
            if (principal instanceof User) {
                return Optional.ofNullable(((User) principal).getId());
            } else if (principal instanceof org.springframework.security.core.userdetails.UserDetails) {
                // If it's a generic UserDetails, we might not have the ID directly unless we
                // cast it
                // But in this app, User implements UserDetails, so the first check should pass.
                // Adding a fallback if username is used as ID (not ideal but better than empty)
                return Optional.ofNullable(
                        ((org.springframework.security.core.userdetails.UserDetails) principal).getUsername());
            } else if (principal instanceof String) {
                return Optional.of((String) principal);
            }

            return Optional.empty();
        };
    }
}
