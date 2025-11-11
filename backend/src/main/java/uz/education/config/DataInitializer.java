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
            User admin = new User();
            admin.setLogin("admin");
            admin.setPassword(passwordEncoder.encode("admin"));
            admin.setFirstname("Admin");
            admin.setLastname("User");
            admin.setUserType("admin");
            admin.setState(1);
            admin.setEmailConfirmed(1);
            admin.setLang("uz");
            admin.setPhone("998901234567");
            admin.setEmail("admin@example.com");
            
            userRepository.save(admin);
            System.out.println("✅ Admin user created: login=admin, password=admin");
        } else {
            System.out.println("✅ Admin user already exists");
        }

        // Create test user if not exists
        if (userRepository.findByLogin("test").isEmpty()) {
            User test = new User();
            test.setLogin("test");
            test.setPassword(passwordEncoder.encode("test"));
            test.setFirstname("Test");
            test.setLastname("User");
            test.setUserType("student");
            test.setState(1);
            test.setEmailConfirmed(1);
            test.setLang("uz");
            test.setPhone("998901234568");
            test.setEmail("test@example.com");
            
            userRepository.save(test);
            System.out.println("✅ Test user created: login=test, password=test");
        } else {
            System.out.println("✅ Test user already exists");
        }
    }
}
