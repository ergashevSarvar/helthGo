package uz.education.services;

import jakarta.persistence.Query;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import uz.education.entity.User;
import uz.education.repository.UserRepository;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService implements UserDetailsService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    private static final String UPLOAD_DIR = "src/main/resources/static/photos/"; // Or use application.properties
    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

    @Override
    public UserDetails loadUserByUsername(String login) throws UsernameNotFoundException {
        return userRepository.findByLogin(login)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + login));
    }

    public Optional<User> findByUserId(String userId) {
        return userRepository.findById(userId);
    }


    public List<User> getAllUsers() {
        return userRepository.findAll();
    }


    @Transactional
    public User saveUser(User user) {
        if (user.getLogin() == null || user.getLogin().trim().isEmpty()) {
            throw new RuntimeException("Login is required");
        }
        if (user.getPassword() == null || user.getPassword().trim().isEmpty()) {
            throw new RuntimeException("Password is required");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));

        Optional<User> existingUser = Optional.empty();
        if (user.getId() != null) {
            existingUser = userRepository.findById(user.getId());
        }
        if (existingUser.isEmpty()) {
            existingUser = userRepository.findByLogin(user.getLogin());
        }

        if (existingUser.isPresent()) {
            // Update: Merge fields, preserve ID
            User existing = existingUser.get();
            existing.setLogin(user.getLogin());
            existing.setFirstname(user.getFirstname());
            existing.setLastname(user.getLastname());
            existing.setMiddlename(user.getMiddlename());
            existing.setPasswordOpen(user.getPasswordOpen()); // Plain password if needed
            existing.setAddress(user.getAddress());
            existing.setPhone(user.getPhone());
            existing.setEmail(user.getEmail());
            existing.setUserType(user.getUserType() != null ? user.getUserType() : "user");
            existing.setGender(user.getGender());
            existing.setPassport_no(user.getPassport_no());
            existing.setPinfl(user.getPinfl());
            existing.setEmailConfirmed(user.getEmailConfirmed() != null ? user.getEmailConfirmed() : 0);
            existing.setDescription(user.getDescription());
            existing.setLang(user.getLang() != null ? user.getLang() : "");

            if (user.getPassword() == null || user.getPassword().trim().isEmpty()) {
                existing.setPassword(existing.getPassword()); // Retain old
            }

            // Photo handled separately in saveUserWithPhoto
            return userRepository.save(existing);
        } else {
            user.setId(null);
            user.setUserType("user");
            user.setState(0);
            user.setEmailConfirmed(0);
            user.setLang("");
            return userRepository.save(user);
        }
    }

    // Method for saving with photo (calls saveUser after setting photo)
    @Transactional
    public User saveUserWithPhoto(User user, MultipartFile photo) {
        // Handle photo first
        if (photo != null && !photo.isEmpty()) {
            validateFile(photo);
            String fileName = saveFile(photo);
            user.setPhoto(fileName); // Store only filename in DB
        } // Else, photo remains unchanged (existing or null)

        // Now save (create or update)
        return saveUser(user);
    }

    private void validateFile(MultipartFile file) {
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new RuntimeException("File too large (max 5MB)");
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new RuntimeException("Only image files allowed");
        }
    }

    private String saveFile(MultipartFile file) {
        try {
            Path uploadPath = Paths.get(UPLOAD_DIR);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
            String originalName = file.getOriginalFilename();
            String extension = (originalName != null && originalName.contains("."))
                    ? originalName.substring(originalName.lastIndexOf('.'))
                    : ".jpg";
            String fileName = UUID.randomUUID().toString() + extension.toLowerCase();
            Path filePath = uploadPath.resolve(fileName);
            file.transferTo(filePath);
            return fileName;
        } catch (IOException e) {
            throw new RuntimeException("Failed to save photo: " + e.getMessage());
        }
    }

    /**
     * Authenticate or register user via Telegram
     * If user exists with phone or login (phone number), update password if needed and return user
     * If user doesn't exist, create new user with phone as login and phone+* as password
     */
    @Transactional
    public User authenticateOrRegisterTelegramUser(String phone, String telegramId, String firstName, String lastName) {
        // Clean phone number
        String cleanPhone = phone.replaceAll("[^0-9]", "");
        String expectedPassword = cleanPhone + "*"; // Phone + * as password
        
        // Try to find existing user by phone OR by login (phone number)
        Optional<User> existingUserByPhone = userRepository.findByPhone(cleanPhone);
        Optional<User> existingUserByLogin = userRepository.findByLogin(cleanPhone);
        
        User user;
        
        // Also try to find by telegram_id
        Optional<User> existingUserByTelegramId = telegramId != null && !telegramId.isEmpty()
            ? userRepository.findByTelegramId(telegramId)
            : Optional.empty();
        
        if (existingUserByPhone.isPresent()) {
            // User exists by phone
            user = existingUserByPhone.get();
            
            // Ensure login is set to phone number
            if (!cleanPhone.equals(user.getLogin())) {
                user.setLogin(cleanPhone);
            }
            
            // Update telegram_id if not set
            if (telegramId != null && !telegramId.isEmpty() && 
                (user.getTelegramId() == null || user.getTelegramId().isEmpty())) {
                user.setTelegramId(telegramId);
            }
            
            // Update password to phone+* if it's different (ensure consistency)
            // Verify current password matches expected pattern
            if (!passwordEncoder.matches(expectedPassword, user.getPassword())) {
                // Password doesn't match, update it
                user.setPassword(passwordEncoder.encode(expectedPassword));
                user = userRepository.save(user);
            }
            
            System.out.println("Found existing user by phone: " + cleanPhone);
            
        } else if (existingUserByTelegramId.isPresent()) {
            // User exists by telegram_id
            user = existingUserByTelegramId.get();
            
            // Ensure phone and login are set
            if (!cleanPhone.equals(user.getPhone())) {
                user.setPhone(cleanPhone);
            }
            if (!cleanPhone.equals(user.getLogin())) {
                user.setLogin(cleanPhone);
            }
            
            // Update password to phone+* if it's different
            if (!passwordEncoder.matches(expectedPassword, user.getPassword())) {
                user.setPassword(passwordEncoder.encode(expectedPassword));
                user = userRepository.save(user);
            }
            
            System.out.println("Found existing user by telegram_id: " + telegramId);
            
        } else if (existingUserByLogin.isPresent()) {
            // User exists by login (phone number)
            user = existingUserByLogin.get();
            
            // Ensure phone is set
            if (!cleanPhone.equals(user.getPhone())) {
                user.setPhone(cleanPhone);
            }
            
            // Update telegram_id if not set
            if (telegramId != null && !telegramId.isEmpty() && 
                (user.getTelegramId() == null || user.getTelegramId().isEmpty())) {
                user.setTelegramId(telegramId);
            }
            
            // Update password to phone+* if it's different
            if (!passwordEncoder.matches(expectedPassword, user.getPassword())) {
                user.setPassword(passwordEncoder.encode(expectedPassword));
                user = userRepository.save(user);
            }
            
            System.out.println("Found existing user by login: " + cleanPhone);
            
        } else {
            // Create new user
            System.out.println("Creating new user with phone: " + cleanPhone);
            user = User.builder()
                    .login(cleanPhone) // Use phone as login
                    .password(passwordEncoder.encode(expectedPassword)) // Phone + * as password (encoded)
                    .phone(cleanPhone)
                    .telegramId(telegramId != null ? telegramId : "")
                    .firstname(firstName != null ? firstName : "")
                    .lastname(lastName != null ? lastName : "")
                    .userType("student") // Default user type for Telegram users
                    .state(0)
                    .emailConfirmed(0)
                    .lang("uz") // Default language
                    .build();
            
            user = userRepository.save(user);
            System.out.println("New user created with ID: " + user.getId());
        }
        
        // Update telegram_id if not set (for all cases)
        if (telegramId != null && !telegramId.isEmpty() && 
            (user.getTelegramId() == null || user.getTelegramId().isEmpty())) {
            user.setTelegramId(telegramId);
            user = userRepository.save(user);
        }
        
        return user;
    }

    @Transactional
    public User updateUserProfile(String userId, uz.education.dto.UserUpdateRequest request) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            throw new RuntimeException("User not found");
        }

        User user = userOpt.get();
        
        // Update user fields
        if (request.firstname() != null) user.setFirstname(request.firstname());
        if (request.lastname() != null) user.setLastname(request.lastname());
        if (request.middlename() != null) user.setMiddlename(request.middlename());
        if (request.email() != null) user.setEmail(request.email());
        if (request.address() != null) user.setAddress(request.address());
        if (request.gender() != null) user.setGender(request.gender());
        if (request.phone1() != null) user.setPhone1(request.phone1());
        if (request.phone2() != null) user.setPhone2(request.phone2());

        return userRepository.save(user);
    }
}