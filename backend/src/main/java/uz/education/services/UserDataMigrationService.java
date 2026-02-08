package uz.education.services;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;
import uz.education.entity.User;
import uz.education.repository.UserRepository;
import uz.education.util.DateUtils;
import java.util.ArrayList;
import java.util.List;

@Service
public class UserDataMigrationService implements CommandLineRunner {

    private final UserRepository userRepository;

    public UserDataMigrationService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        System.out.println("Starting User BirthDate Migration...");
        List<User> users = userRepository.findAll();
        List<User> usersToUpdate = new ArrayList<>();

        for (User user : users) {
            String birthDate = user.getBirthDate();
            if (birthDate == null || birthDate.trim().isEmpty()) {
                continue;
            }

            String normalizedDate = DateUtils.normalizeDate(birthDate);
            // Verify if normalization changed anything
            if (normalizedDate != null && !normalizedDate.equals(birthDate)) {
                user.setBirthDate(normalizedDate);
                usersToUpdate.add(user);
            }
        }

        if (!usersToUpdate.isEmpty()) {
            userRepository.saveAll(usersToUpdate);
            System.out.println("User BirthDate Migration Completed. Updated users: " + usersToUpdate.size());
        } else {
            System.out.println("User BirthDate Migration Completed. No users needed updates.");
        }
    }
}
