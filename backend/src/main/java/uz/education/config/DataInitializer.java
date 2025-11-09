package uz.education.config;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import uz.education.entity.User;
import uz.education.repository.UserRepository;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Create admin user if not exists
        if (userRepository.findByLogin("admin").isEmpty()) {
            User admin = User.builder()
                    .login("admin")
                    .password(passwordEncoder.encode("admin"))
                    .firstname("Admin")
                    .lastname("User")
                    .userType("admin")
                    .state(1)
                    .emailConfirmed(1)
                    .lang("uz")
                    .phone("998901234567")
                    .email("admin@example.com")
                    .build();
            
            userRepository.save(admin);
            System.out.println("✅ Admin user created: login=admin, password=admin");
        } else {
            System.out.println("✅ Admin user already exists");
        }

        // Create test user if not exists
        if (userRepository.findByLogin("test").isEmpty()) {
            User test = User.builder()
                    .login("test")
                    .password(passwordEncoder.encode("test"))
                    .firstname("Test")
                    .lastname("User")
                    .userType("student")
                    .state(1)
                    .emailConfirmed(1)
                    .lang("uz")
                    .phone("998901234568")
                    .email("test@example.com")
                    .build();
            
            userRepository.save(test);
            System.out.println("✅ Test user created: login=test, password=test");
        } else {
            System.out.println("✅ Test user already exists");
        }
    }
}
