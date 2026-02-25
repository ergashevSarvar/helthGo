package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import uz.education.dto.DoctorStatisticsResponse;
import uz.education.dto.TelegramCompleteProfileRequest;
import uz.education.entity.DoctorType;
import uz.education.exception.UserDeletedException;
import uz.education.entity.User;
import uz.education.entity.DoctorServices;
import uz.education.repository.UserRepository;
import uz.education.repository.DoctorServicesRepository;
import uz.education.repository.LowCategoryRepository;
import uz.education.repository.CategoryRepository;
import uz.education.repository.TopCategoryRepository;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;
import java.util.Date;
import java.util.List;
import java.util.Optional;

@Service
public class UserService implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private DoctorTypeService doctorTypeService;

    @Autowired
    private DoctorServicesRepository doctorServicesRepository;

    @Autowired
    private LowCategoryRepository lowCategoryRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private TopCategoryRepository topCategoryRepository;

    @Autowired
    private LowCategoryService lowCategoryService;

    @Autowired
    private CategoryService categoryService;

    @Autowired
    private TopCategoryService topCategoryService;

    private static final String UPLOAD_DIR = "src/main/resources/static/photos/"; // Or use application.properties
    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

    @Override
    public UserDetails loadUserByUsername(String login) throws UsernameNotFoundException {
        return userRepository.findByLogin(login)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + login));
    }

    public Optional<User> findByUserId(String userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            System.out.println("Found user with photo field: " + user.getPhoto());

            // Create response user with base64 photo
            User responseUser = createResponseUser(user);
            return Optional.of(responseUser);
        }
        return Optional.empty();
    }

    public List<User> getAllUsers() {
        return userRepository.findAll().stream()
                .filter(user -> user.getIsDeleted() == 0)
                .toList();
    }

    public List<User> getAllDoctors() {
        List<User> doctors = userRepository.findAll().stream()
                .filter(user -> ("doctor".equalsIgnoreCase(user.getUserType())
                        || "nurse".equalsIgnoreCase(user.getUserType()))
                        && user.getIsDeleted() == 0)
                .toList();

        // Add speciality names to each doctor
        return doctors.stream().map(this::enrichDoctorWithSpecialityName).toList();
    }

    /**
     * Get doctors by list of IDs (for reschedule modal: doctors who provide given
     * low_category_id service).
     */
    public List<User> getDoctorsByIds(List<String> ids) {
        if (ids == null || ids.isEmpty()) {
            return List.of();
        }
        return userRepository.findAllById(ids).stream()
                .filter(user -> ("doctor".equalsIgnoreCase(user.getUserType())
                        || "nurse".equalsIgnoreCase(user.getUserType()))
                        && user.getIsDeleted() == 0)
                .map(this::enrichDoctorWithSpecialityName)
                .toList();
    }

    /**
     * Enrich doctor with speciality name based on speciality ID
     */
    private User enrichDoctorWithSpecialityName(User doctor) {
        if (doctor.getSpeciality() != null && !doctor.getSpeciality().trim().isEmpty()) {
            try {
                Long specialityId = Long.parseLong(doctor.getSpeciality().trim());
                Optional<DoctorType> doctorTypeOpt = doctorTypeService.getDoctorTypeById(specialityId);
                if (doctorTypeOpt.isPresent()) {
                    DoctorType doctorType = doctorTypeOpt.get();
                    // Modify the description field to include speciality info
                    // In a real application, you might want to create a DTO instead
                    String specialityInfo = doctorType.getNameUz() + "|" + doctorType.getNameRu();
                    String originalDescription = doctor.getDescription() != null ? doctor.getDescription() : "";

                    // Create a new User object with modified description
                    User enrichedDoctor = new User();
                    enrichedDoctor.setId(doctor.getId());
                    enrichedDoctor.setLogin(doctor.getLogin());
                    enrichedDoctor.setPassword(doctor.getPassword());
                    enrichedDoctor.setFirstname(doctor.getFirstname());
                    enrichedDoctor.setLastname(doctor.getLastname());
                    enrichedDoctor.setMiddlename(doctor.getMiddlename());
                    enrichedDoctor.setEmail(doctor.getEmail());
                    enrichedDoctor.setPhone(doctor.getPhone());
                    enrichedDoctor.setAddress(doctor.getAddress());
                    enrichedDoctor.setGender(doctor.getGender());
                    enrichedDoctor.setPassport_no(doctor.getPassport_no());
                    enrichedDoctor.setPinfl(doctor.getPinfl());
                    enrichedDoctor.setUserType(doctor.getUserType());
                    enrichedDoctor.setSpeciality(doctor.getSpeciality()); // Keep original ID
                    enrichedDoctor.setPhoto(doctor.getPhoto());
                    enrichedDoctor.setState(doctor.getState());
                    enrichedDoctor.setExperience(doctor.getExperience());
                    enrichedDoctor.setSmena(doctor.getSmena());
                    enrichedDoctor.setLang(doctor.getLang());
                    enrichedDoctor.setPhone1(doctor.getPhone1());
                    enrichedDoctor.setPhone2(doctor.getPhone2());
                    enrichedDoctor.setDescription(doctor.getDescription());
                    enrichedDoctor.setEmailConfirmed(doctor.getEmailConfirmed());
                    enrichedDoctor.setTelegramId(doctor.getTelegramId());
                    enrichedDoctor.setTgUserId(doctor.getTgUserId());
                    enrichedDoctor.setTgUsername(doctor.getTgUsername());
                    enrichedDoctor.setDoctorType(doctor.getDoctorType());
                    enrichedDoctor.setRoom(doctor.getRoom());

                    // Add speciality names to description
                    enrichedDoctor.setDescription(originalDescription + "||SPECIALITY:" + specialityInfo);

                    return enrichedDoctor;
                }
            } catch (NumberFormatException e) {
                // Invalid speciality ID, return original doctor
                System.err.println(
                        "Invalid speciality ID for doctor " + doctor.getLogin() + ": " + doctor.getSpeciality());
            }
        }
        return doctor;
    }

    public List<User> getDoctorsBySpeciality(String specialityId) {
        return userRepository.findAll().stream()
                .filter(user -> "doctor".equals(user.getUserType()) &&
                        user.isDeleted() == 0 &&
                        specialityId != null &&
                        specialityId.equals(user.getSpeciality()))
                .toList();
    }

    /**
     * Search doctors by name and services they provide
     * Supports both Cyrillic and Latin text search
     */
    public List<User> searchDoctorsByName(String searchingText) {
        if (searchingText == null || searchingText.trim().isEmpty()) {
            return getAllDoctors(); // Return all doctors if search text is empty
        }

        String searchText = searchingText.trim();

        // Search by doctor names
        List<User> nameResults = userRepository.searchDoctorsByName(searchText);

        // Also search with converted text (Cyrillic <-> Latin)
        String convertedText = convertCyrillicLatin(searchingText);
        if (!convertedText.equals(searchingText)) {
            List<User> convertedNameResults = userRepository.searchDoctorsByName(convertedText);
            nameResults.addAll(convertedNameResults);
        }

        // Search by services
        System.out.println("Calling searchDoctorsByServices with: " + searchingText);
        List<User> serviceResults = searchDoctorsByServices(searchingText);
        System.out.println("Service search returned " + serviceResults.size() + " doctors");

        // Combine all results and remove duplicates
        List<User> allResults = new java.util.ArrayList<>();
        allResults.addAll(nameResults);
        allResults.addAll(serviceResults);

        return allResults.stream()
                .distinct()
                .toList();
    }

    /**
     * Search doctors by services they provide
     * Supports both Cyrillic and Latin text search
     */
    public List<User> searchDoctorsByServices(String searchingText) {
        if (searchingText == null || searchingText.trim().isEmpty()) {
            return getAllDoctors(); // Return all doctors if search text is empty
        }

        String searchText = searchingText.trim().toLowerCase();
        System.out.println("Searching doctors by services: " + searchingText);

        // Debug: Check what categories exist
        debugCategories();

        // Debug: Check if repositories are initialized
        System.out.println("lowCategoryRepository: " + (lowCategoryRepository != null));
        System.out.println("categoryRepository: " + (categoryRepository != null));
        System.out.println("topCategoryRepository: " + (topCategoryRepository != null));
        System.out.println("doctorServicesRepository: " + (doctorServicesRepository != null));

        // Search with original text and converted text (Cyrillic <-> Latin)
        String convertedText = convertCyrillicLatin(searchingText).toLowerCase();
        List<String> searchTexts = List.of(searchText, convertedText);
        System.out.println("Search texts: " + searchTexts);

        // Find categories that match the search text
        List<String> doctorIds = new java.util.ArrayList<>();

        for (String text : searchTexts) {
            if (!text.trim().isEmpty()) {
                System.out.println("Searching with text: " + text);

                try {
                    // Search in Low Categories
                    if (lowCategoryRepository != null) {
                        List<uz.education.entity.LowCategory> lowCategories = lowCategoryRepository
                                .findByNameContaining(text);
                        System.out.println("Found " + lowCategories.size() + " low categories for text: " + text);
                        for (uz.education.entity.LowCategory lowCat : lowCategories) {
                            System.out.println("Low category: " + lowCat.getNameUz() + " / " + lowCat.getNameRu());
                            if (doctorServicesRepository != null) {
                                List<String> ids = doctorServicesRepository.findDistinctUserIdsByCategories(
                                        lowCat.getTopCategoryId(),
                                        lowCat.getCategoryId(),
                                        String.valueOf(lowCat.getId()));
                                System.out.println("Found " + ids.size() + " doctors for low category");
                                doctorIds.addAll(ids);
                            }
                        }
                    }

                    // Search in Categories
                    if (categoryRepository != null) {
                        List<uz.education.entity.Category> categories = categoryRepository.findByNameContaining(text);
                        System.out.println("Found " + categories.size() + " categories for text: " + text);
                        for (uz.education.entity.Category cat : categories) {
                            System.out.println("Category: " + cat.getNameUz() + " / " + cat.getNameRu());
                            if (doctorServicesRepository != null) {
                                List<String> ids = doctorServicesRepository.findDistinctUserIdsByCategories(
                                        null, // No specific top category
                                        String.valueOf(cat.getId()),
                                        null // No specific low category
                                );
                                System.out.println("Found " + ids.size() + " doctors for category");
                                doctorIds.addAll(ids);
                            }
                        }
                    }

                    // Search in Top Categories
                    if (topCategoryRepository != null) {
                        List<uz.education.entity.TopCategory> topCategories = topCategoryRepository
                                .findByNameContaining(text);
                        System.out.println("Found " + topCategories.size() + " top categories for text: " + text);
                        for (uz.education.entity.TopCategory topCat : topCategories) {
                            System.out.println("Top category: " + topCat.getNameUz() + " / " + topCat.getNameRu());
                            if (doctorServicesRepository != null) {
                                List<String> ids = doctorServicesRepository.findDistinctUserIdsByCategories(
                                        String.valueOf(topCat.getId()),
                                        null,
                                        null);
                                System.out.println("Found " + ids.size() + " doctors for top category");
                                doctorIds.addAll(ids);
                            }
                        }
                    }
                } catch (Exception e) {
                    System.err.println("Error searching with text '" + text + "': " + e.getMessage());
                    e.printStackTrace();
                }
            }
        }

        // Remove duplicates and get unique doctor IDs
        List<String> uniqueDoctorIds = doctorIds.stream().distinct().toList();
        System.out.println("Total unique doctor IDs found: " + uniqueDoctorIds.size());

        // Get doctor users
        List<User> doctors = new java.util.ArrayList<>();
        for (String doctorId : uniqueDoctorIds) {
            Optional<User> doctorOpt = userRepository.findById(doctorId);
            if (doctorOpt.isPresent()) {
                User doctor = doctorOpt.get();
                if ("doctor".equalsIgnoreCase(doctor.getUserType())) {
                    doctors.add(doctor);
                    System.out.println("Added doctor: " + doctor.getFirstname() + " " + doctor.getLastname());
                }
            }
        }

        System.out.println("Total doctors returned: " + doctors.size());
        return doctors;
    }

    // Debug method to check what categories exist
    public void debugCategories() {
        try {
            System.out.println("=== DEBUG CATEGORIES ===");
            List<uz.education.entity.LowCategory> lowCats = lowCategoryRepository.findAllActive();
            System.out.println("Low categories count: " + lowCats.size());
            for (uz.education.entity.LowCategory cat : lowCats) {
                System.out.println("Low: " + cat.getNameUz() + " / " + cat.getNameRu());
            }

            List<uz.education.entity.Category> cats = categoryRepository.findAllActive();
            System.out.println("Categories count: " + cats.size());
            for (uz.education.entity.Category cat : cats) {
                System.out.println("Cat: " + cat.getNameUz() + " / " + cat.getNameRu());
            }

            List<uz.education.entity.TopCategory> topCats = topCategoryRepository.findAll();
            System.out.println("Top categories count: " + topCats.size());
            for (uz.education.entity.TopCategory cat : topCats) {
                System.out.println("Top: " + cat.getNameUz() + " / " + cat.getNameRu());
            }
        } catch (Exception e) {
            System.err.println("Error in debugCategories: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Convert text between Cyrillic and Latin scripts for Uzbek language
     */
    private String convertCyrillicLatin(String text) {
        if (text == null || text.trim().isEmpty()) {
            return text;
        }

        // Check if text contains Cyrillic characters
        boolean hasCyrillic = text.matches(".*[а-яё].*");

        if (hasCyrillic) {
            // Convert Cyrillic to Latin
            return cyrillicToLatin(text);
        } else {
            // Convert Latin to Cyrillic
            return latinToCyrillic(text);
        }
    }

    /**
     * Convert Cyrillic text to Latin (Uzbek)
     */
    private String cyrillicToLatin(String cyrillic) {
        String[][] mapping = {
                { "а", "a" }, { "б", "b" }, { "в", "v" }, { "г", "g" }, { "д", "d" },
                { "е", "e" }, { "ё", "yo" }, { "ж", "j" }, { "з", "z" }, { "и", "i" },
                { "й", "y" }, { "к", "k" }, { "л", "l" }, { "м", "m" }, { "н", "n" },
                { "о", "o" }, { "п", "p" }, { "р", "r" }, { "с", "s" }, { "т", "t" },
                { "у", "u" }, { "ф", "f" }, { "х", "x" }, { "ц", "ts" }, { "ч", "ch" },
                { "ш", "sh" }, { "щ", "shch" }, { "ъ", "" }, { "ы", "i" }, { "ь", "" },
                { "э", "e" }, { "ю", "yu" }, { "я", "ya" },
                { "ғ", "g'" }, { "қ", "q" }, { "ҳ", "h" }, { "ў", "o'" }
        };

        String result = cyrillic.toLowerCase();
        for (String[] pair : mapping) {
            result = result.replace(pair[0], pair[1]);
        }
        return result;
    }

    /**
     * Convert Latin text to Cyrillic (Uzbek)
     */
    private String latinToCyrillic(String latin) {
        String[][] mapping = {
                { "yo", "ё" }, { "yu", "ю" }, { "ya", "я" }, { "shch", "щ" }, { "sh", "ш" }, { "ch", "ч" },
                { "ts", "ц" },
                { "g'", "ғ" }, { "o'", "ў" }, { "a", "а" }, { "b", "б" }, { "v", "в" }, { "g", "г" }, { "d", "д" },
                { "e", "е" }, { "j", "ж" }, { "z", "з" }, { "i", "и" }, { "y", "й" }, { "k", "к" },
                { "l", "л" }, { "m", "м" }, { "n", "н" }, { "o", "о" }, { "p", "п" }, { "q", "қ" },
                { "r", "р" }, { "s", "с" }, { "t", "т" }, { "u", "у" }, { "f", "ф" }, { "x", "х" },
                { "h", "ҳ" }
        };

        String result = latin.toLowerCase();
        for (String[] pair : mapping) {
            result = result.replace(pair[0], pair[1]);
        }
        return result;
    }

    @Transactional
    public boolean deleteUser(String userId, String currentUserId) {
        try {
            User user = userRepository.findById(userId).orElse(null);
            if (user == null) {
                return false;
            }

            // Allow deleting both doctors and admins (registrars)
            String type = user.getUserType() != null ? user.getUserType() : "";
            if (!"doctor".equalsIgnoreCase(type) && !"admin".equalsIgnoreCase(type)) {
                return false;
            }

            // Check if already deleted
            if (user.getIsDeleted() == 1) {
                return false;
            }

            // Soft delete: set isDeleted = 1
            user.setDeleted(1);

            // Update updTime to current time
            user.setUpdTime(new java.util.Date());

            // Set updUser if currentUserId is provided
            if (currentUserId != null && !currentUserId.isEmpty()) {
                user.setUpdUser(currentUserId);
            }

            userRepository.save(user);
            return true;
        } catch (Exception e) {
            System.err.println("Error deleting user: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }

    @Transactional
    public User saveUser(User user) {
        if (user.getLogin() == null || user.getLogin().trim().isEmpty()) {
            throw new RuntimeException("Login is required");
        }

        // Validate and normalize birthDate
        if (user.getBirthDate() == null || user.getBirthDate().trim().isEmpty()) {
            throw new RuntimeException("Birth date is required");
        }
        user.setBirthDate(uz.education.util.DateUtils.normalizeDate(user.getBirthDate()));

        Optional<User> existingUser = Optional.empty();
        if (user.getId() != null && !user.getId().trim().isEmpty()) {
            existingUser = userRepository.findById(user.getId());
        }
        if (existingUser.isEmpty()) {
            existingUser = userRepository.findByLogin(user.getLogin());
        }

        if (existingUser.isPresent()) {
            // Update: Merge fields, preserve ID and password if not provided
            User existing = existingUser.get();

            // Check if login is being changed and if new login already exists
            if (!existing.getLogin().equals(user.getLogin())) {
                Optional<User> userWithNewLogin = userRepository.findByLogin(user.getLogin());
                if (userWithNewLogin.isPresent() && !userWithNewLogin.get().getId().equals(existing.getId())) {
                    throw new RuntimeException(
                            "Login '" + user.getLogin() + "' allaqachon mavjud. Boshqa login tanlang.");
                }
            }

            existing.setLogin(user.getLogin());
            existing.setFirstname(user.getFirstname() != null ? user.getFirstname() : existing.getFirstname());
            existing.setLastname(user.getLastname() != null ? user.getLastname() : existing.getLastname());
            existing.setUpdTime(new Date());
            existing.setMiddlename(user.getMiddlename() != null ? user.getMiddlename() : existing.getMiddlename());
            existing.setBirthDate(user.getBirthDate() != null ? user.getBirthDate() : existing.getBirthDate());
            existing.setAddress(user.getAddress() != null ? user.getAddress() : existing.getAddress());
            existing.setPhone(user.getPhone() != null ? user.getPhone() : existing.getPhone());
            existing.setEmail(user.getEmail() != null ? user.getEmail() : existing.getEmail());
            existing.setUserType(user.getUserType() != null ? user.getUserType() : existing.getUserType());
            existing.setGender(
                    user.getGender() != null ? convertGenderToDatabase(user.getGender()) : existing.getGender());
            existing.setPassport_no(user.getPassport_no() != null ? user.getPassport_no() : existing.getPassport_no());
            existing.setPinfl(user.getPinfl() != null ? user.getPinfl() : existing.getPinfl());
            existing.setDescription(user.getDescription() != null ? user.getDescription() : existing.getDescription());
            existing.setLang(user.getLang() != null ? user.getLang() : existing.getLang());
            existing.setExperience(user.getExperience() != null ? user.getExperience() : existing.getExperience());
            existing.setRoom(user.getRoom() != null ? user.getRoom() : existing.getRoom());
            existing.setDoctorType(user.getDoctorType() != null ? user.getDoctorType() : existing.getDoctorType());

            System.out.println("DEBUG: Updating speciality. Input: '" + user.getSpeciality() + "', Existing: '"
                    + existing.getSpeciality() + "'");
            if (user.getSpeciality() != null) {
                existing.setSpeciality(user.getSpeciality().trim());
            }
            System.out.println("DEBUG: Updated speciality to: '" + existing.getSpeciality() + "'");

            if (user.getSmena() != null) {
                existing.setSmena(user.getSmena().trim());
            }

            // Update updTime to current timestamp
            existing.setUpdTime(new java.util.Date());

            // Only update password if provided and not empty
            if (user.getPassword() != null && !user.getPassword().trim().isEmpty()) {
                // Hash password for BCrypt storage
                existing.setPassword(passwordEncoder.encode(user.getPassword()));
                // Store plain text password in passwordOpen field
                existing.setPasswordOpen(user.getPassword());
            } else {
                // If password not provided, update passwordOpen if provided, otherwise keep
                // existing
                if (user.getPasswordOpen() != null) {
                    existing.setPasswordOpen(user.getPasswordOpen());
                }
            }

            // Update photo if provided (set by saveUserWithPhoto method)
            if (user.getPhoto() != null && !user.getPhoto().trim().isEmpty()) {
                System.out.println(
                        "Updating existing user photo from: " + existing.getPhoto() + " to: " + user.getPhoto());
                existing.setPhoto(user.getPhoto());
            }

            User savedUser = userRepository.save(existing);
            System.out.println("User saved to database with photo: " + savedUser.getPhoto());

            // Create a copy for response to avoid modifying the saved entity
            User responseUser = createResponseUser(savedUser);
            return responseUser;
        } else {
            // Create new user
            if (user.getPassword() == null || user.getPassword().trim().isEmpty()) {
                throw new RuntimeException("Password is required for new users");
            }

            // Check if login already exists (must be unique)
            Optional<User> existingUserByLogin = userRepository.findByLogin(user.getLogin());
            if (existingUserByLogin.isPresent()) {
                throw new RuntimeException("Login '" + user.getLogin() + "' allaqachon mavjud. Boshqa login tanlang.");
            }

            // Store plain text password in passwordOpen before encoding
            String plainPassword = user.getPassword();
            if (user.getPasswordOpen() == null || user.getPasswordOpen().trim().isEmpty()) {
                user.setPasswordOpen(plainPassword);
            }

            // Encode password for storage
            user.setPassword(passwordEncoder.encode(plainPassword));
            user.setId(null);
            user.setUserType(user.getUserType() != null ? user.getUserType() : "patient");
            user.setGender(user.getGender() != null ? convertGenderToDatabase(user.getGender()) : "");
            user.setSmena(user.getSmena() != null ? user.getSmena() : "day");
            user.setDoctorType(user.getDoctorType() != null ? user.getDoctorType() : "hybrid");
            user.setState(0);
            user.setEmailConfirmed(0);
            user.setLang(user.getLang() != null ? user.getLang() : "");
            User savedUser = userRepository.save(user);
            System.out.println("New user saved to database with photo: " + savedUser.getPhoto());

            // Create a copy for response to avoid modifying the saved entity
            User responseUser = createResponseUser(savedUser);
            return responseUser;
        }
    }

    @Transactional
    public User updateUserFioOnly(User user) {
        if (user.getId() == null || user.getId().trim().isEmpty()) {
            throw new RuntimeException("User ID is required for FIO update");
        }
        Optional<User> existingUserOpt = userRepository.findById(user.getId());
        if (!existingUserOpt.isPresent()) {
            throw new RuntimeException("User not found");
        }
        User existing = existingUserOpt.get();
        existing.setFirstname(user.getFirstname() != null ? user.getFirstname().trim() : existing.getFirstname());
        existing.setLastname(user.getLastname() != null ? user.getLastname().trim() : existing.getLastname());
        existing.setMiddlename(user.getMiddlename() != null ? user.getMiddlename().trim() : existing.getMiddlename());
        existing.setUpdTime(new Date());

        User savedUser = userRepository.save(existing);
        return createResponseUser(savedUser);
    }

    // Method for saving with photo (calls saveUser after setting photo)
    @Transactional
    public User saveUserWithPhoto(User user, MultipartFile photo) {
        // Handle photo first
        if (photo != null && !photo.isEmpty()) {
            validateFile(photo);
            String fileName = saveFile(photo);
            user.setPhoto(fileName); // Store only filename in DB
            System.out.println("Photo saved with filename: " + fileName);
            System.out.println("User photo field set to: " + user.getPhoto());
        } // Else, photo remains unchanged (existing or null)

        // Now save (create or update)
        User savedUser = saveUser(user);
        System.out.println("Final saved user photo field: " + savedUser.getPhoto());
        return savedUser;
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

            // Calculate MD5 hash of file content
            byte[] fileBytes = file.getBytes();
            MessageDigest md = MessageDigest.getInstance("MD5");
            byte[] hashBytes = md.digest(fileBytes);

            // Convert bytes to hex string
            StringBuilder sb = new StringBuilder();
            for (byte b : hashBytes) {
                sb.append(String.format("%02x", b));
            }
            String md5Hash = sb.toString();

            // Get file extension
            String originalName = file.getOriginalFilename();
            String extension = (originalName != null && originalName.contains("."))
                    ? originalName.substring(originalName.lastIndexOf('.'))
                    : ".jpg";

            // Use MD5 hash as filename
            String fileName = md5Hash + extension.toLowerCase();
            Path filePath = uploadPath.resolve(fileName);

            // Only save if file doesn't already exist (avoid duplicates)
            if (!Files.exists(filePath)) {
                file.transferTo(filePath);
            }

            return fileName;
        } catch (IOException | NoSuchAlgorithmException e) {
            throw new RuntimeException("Failed to save photo: " + e.getMessage());
        }
    }

    /**
     * Authenticate or register user via Telegram
     * If user exists with phone or login (phone number), update password if needed
     * and return user
     * If user doesn't exist, create new user with phone as login and phone+* as
     * password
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
            if (user.getIsDeleted() == 1) {
                throw new UserDeletedException();
            }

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
            if (user.getIsDeleted() == 1) {
                throw new UserDeletedException();
            }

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
            if (user.getIsDeleted() == 1) {
                throw new UserDeletedException();
            }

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
            // User not found - do not create automatically, require profile completion
            System.out.println("User not found for phone: " + cleanPhone + ". Require profile completion.");
            throw new uz.education.exception.UserNotRegisteredException();
        }

        // Update telegram_id if not set (for all cases)
        if (telegramId != null && !telegramId.isEmpty() &&
                (user.getTelegramId() == null || user.getTelegramId().isEmpty())) {
            user.setTelegramId(telegramId);
            user = userRepository.save(user);
        }

        return user;
    }

    /**
     * Complete profile for Telegram user: reactivate deleted user or create new.
     * Used when user was deleted (isDeleted=1) and opens web app — they fill
     * profile and submit here.
     * Login is set to phone (telegram phone number).
     */
    @Transactional
    public User completeTelegramProfile(TelegramCompleteProfileRequest request) {
        String cleanPhone = request.phone().replaceAll("[^0-9]", "");
        String expectedPassword = cleanPhone + "*";
        Optional<User> byPhone = userRepository.findByPhone(cleanPhone);
        Optional<User> byTelegramId = userRepository.findByTelegramId(request.telegramId());

        User user = null;
        if (byPhone.isPresent()) {
            user = byPhone.get();
        } else if (byTelegramId.isPresent()) {
            user = byTelegramId.get();
        }

        if (user != null) {
            // Reactivate if deleted
            if (user.getIsDeleted() == 1) {
                user.setIsDeleted(0);
                user.setState(0);
            }
            user.setLogin(cleanPhone);
            user.setPhone(cleanPhone);
            user.setPassword(passwordEncoder.encode(expectedPassword));
            user.setTelegramId(request.telegramId());
            // TelegramProfile orqali to'ldirilganda har doim patient
            user.setUserType("patient");
            applyProfileFromRequest(user, request);
            return userRepository.save(user);
        }

        // New user
        user = User.builder()
                .login(cleanPhone)
                .password(passwordEncoder.encode(expectedPassword))
                .phone(cleanPhone)
                .telegramId(request.telegramId() != null ? request.telegramId() : "")
                .firstname(request.firstname() != null ? request.firstname() : "")
                .lastname(request.lastname() != null ? request.lastname() : "")
                .middlename(request.middlename() != null ? request.middlename() : "")
                .userType("patient")
                .state(0)
                .emailConfirmed(0)
                .lang("uz")
                .build();
        applyProfileFromRequest(user, request);
        return userRepository.save(user);
    }

    private void applyProfileFromRequest(User user, TelegramCompleteProfileRequest request) {
        if (request.firstname() != null)
            user.setFirstname(request.firstname());
        if (request.lastname() != null)
            user.setLastname(request.lastname());
        if (request.middlename() != null)
            user.setMiddlename(request.middlename());
        if (request.gender() != null)
            user.setGender(request.gender());
        if (request.email() != null)
            user.setEmail(request.email());
        if (request.address() != null)
            user.setAddress(request.address());
        if (request.birthDate() != null) {
            // Validation: birthDate is required
            if (request.birthDate().trim().isEmpty()) {
                throw new RuntimeException("Birth date is required");
            }
            user.setBirthDate(uz.education.util.DateUtils.normalizeDate(request.birthDate()));
        }
        if (request.phone1() != null)
            user.setPhone1(request.phone1());
        if (request.phone2() != null)
            user.setPhone2(request.phone2());

        // Save telegram info if provided
        if (request.tgUserId() != null && !request.tgUserId().isEmpty()) {
            user.setTgUserId(request.tgUserId());
        }
        if (request.tgUsername() != null && !request.tgUsername().isEmpty()) {
            user.setTgUsername(request.tgUsername());
        }
    }

    @Transactional
    public User updateUserProfile(String userId, uz.education.dto.UserUpdateRequest request) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            throw new RuntimeException("User not found");
        }

        User user = userOpt.get();

        // Update user fields
        if (request.firstname() != null)
            user.setFirstname(request.firstname());
        if (request.lastname() != null)
            user.setLastname(request.lastname());
        if (request.middlename() != null)
            user.setMiddlename(request.middlename());
        if (request.email() != null)
            user.setEmail(request.email());
        if (request.address() != null)
            user.setAddress(request.address());
        if (request.gender() != null)
            user.setGender(convertGenderToDatabase(request.gender()));
        if (request.birthDate() != null) {
            if (request.birthDate().trim().isEmpty()) {
                throw new RuntimeException("Birth date is required");
            }
            user.setBirthDate(uz.education.util.DateUtils.normalizeDate(request.birthDate()));
        }
        if (request.phone1() != null)
            user.setPhone1(request.phone1());
        if (request.phone2() != null)
            user.setPhone2(request.phone2());

        // Update interface settings
        if (request.themeMode() != null) {
            user.setThemeMode(request.themeMode());
        }
        if (request.themeId() != null) {
            user.setThemeId(request.themeId());
        }
        if (request.sidebarExpanded() != null) {
            user.setSidebarExpanded(request.sidebarExpanded());
        }

        // Save telegram info if current fields are empty and request provides them
        if ((user.getTelegramId() == null || user.getTelegramId().isEmpty()) && request.telegramId() != null) {
            user.setTelegramId(request.telegramId());
        }
        if ((user.getTgUserId() == null || user.getTgUserId().isEmpty()) && request.tgUserId() != null) {
            user.setTgUserId(request.tgUserId());
        }
        if ((user.getTgUsername() == null || user.getTgUsername().isEmpty()) && request.tgUsername() != null) {
            user.setTgUsername(request.tgUsername());
        }

        user.setUpdTime(new Date());
        User savedUser = userRepository.save(user);
        System.out.println("User profile updated in database with photo: " + savedUser.getPhoto());

        // Create a copy for response to avoid modifying the saved entity
        User responseUser = createResponseUser(savedUser);
        return responseUser;
    }

    /**
     * Convert gender from frontend format to database format
     * Frontend: male/female -> Database: M/F
     */
    private String convertGenderToDatabase(String gender) {
        if (gender == null || gender.trim().isEmpty()) {
            return "";
        }

        switch (gender.toLowerCase().trim()) {
            case "male":
            case "erkak":
                return "M";
            case "female":
            case "ayol":
                return "F";
            default:
                // If already in M/F format or unknown, return as is
                return gender.toUpperCase().trim();
        }
    }

    /**
     * Convert photo file to base64 string for frontend display
     */
    private String convertPhotoToBase64(String fileName) {
        try {
            Path photoPath = Paths.get(UPLOAD_DIR + fileName);
            if (Files.exists(photoPath)) {
                byte[] fileBytes = Files.readAllBytes(photoPath);
                String base64 = Base64.getEncoder().encodeToString(fileBytes);

                // Determine MIME type based on file extension
                String extension = fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase();
                String mimeType = switch (extension) {
                    case "jpg", "jpeg" -> "image/jpeg";
                    case "png" -> "image/png";
                    case "gif" -> "image/gif";
                    case "webp" -> "image/webp";
                    default -> "image/jpeg";
                };

                return "data:" + mimeType + ";base64," + base64;
            }
        } catch (IOException e) {
            System.err.println("Error converting photo to base64: " + e.getMessage());
        }
        return null;
    }

    /**
     * Create a response user object with base64 photo for frontend
     */
    private User createResponseUser(User savedUser) {
        User responseUser = new User();
        // Copy all fields from savedUser to responseUser
        responseUser.setId(savedUser.getId());
        responseUser.setLogin(savedUser.getLogin());
        responseUser.setFirstname(savedUser.getFirstname());
        responseUser.setLastname(savedUser.getLastname());
        responseUser.setMiddlename(savedUser.getMiddlename());
        responseUser.setEmail(savedUser.getEmail());
        responseUser.setPhone(savedUser.getPhone());
        responseUser.setAddress(savedUser.getAddress());
        responseUser.setGender(savedUser.getGender());
        responseUser.setPassport_no(savedUser.getPassport_no());
        responseUser.setPinfl(savedUser.getPinfl());
        responseUser.setUserType(savedUser.getUserType());
        responseUser.setDescription(savedUser.getDescription());
        responseUser.setLang(savedUser.getLang());
        responseUser.setPasswordOpen(savedUser.getPasswordOpen());
        responseUser.setTelegramId(savedUser.getTelegramId());
        responseUser.setState(savedUser.getState());
        responseUser.setEmailConfirmed(savedUser.getEmailConfirmed());
        responseUser.setPhone1(savedUser.getPhone1());
        responseUser.setPhone2(savedUser.getPhone2());
        responseUser.setExperience(savedUser.getExperience());
        responseUser.setSmena(savedUser.getSmena());
        responseUser.setTgUserId(savedUser.getTgUserId());
        responseUser.setTgUsername(savedUser.getTgUsername());
        responseUser.setSpeciality(savedUser.getSpeciality());
        responseUser.setBirthDate(savedUser.getBirthDate());
        responseUser.setThemeMode(savedUser.getThemeMode());
        responseUser.setThemeId(savedUser.getThemeId());
        responseUser.setSidebarExpanded(savedUser.getSidebarExpanded());
        responseUser.setDoctorType(savedUser.getDoctorType());
        responseUser.setRoom(savedUser.getRoom());

        // Convert photo to base64 for frontend display (only for response)
        if (savedUser.getPhoto() != null && !savedUser.getPhoto().trim().isEmpty()) {
            String base64Photo = convertPhotoToBase64(savedUser.getPhoto());
            if (base64Photo != null) {
                responseUser.setPhoto(base64Photo); // Set base64 for response
                System.out.println("Photo converted to base64 for frontend response");
            } else {
                responseUser.setPhoto(savedUser.getPhoto()); // Fallback to filename
            }
        } else {
            responseUser.setPhoto("");
        }

        return responseUser;
    }

    /**
     * Create a response user object for list display (public method for controller)
     */
    public User createResponseUserForList(User savedUser) {
        return createResponseUser(savedUser);
    }

    /**
     * Get doctor statistics by speciality
     * Returns list of specialities with doctor counts and percentages
     */
    public List<DoctorStatisticsResponse> getDoctorStatistics() {
        List<Object[]> rawResults = userRepository.getDoctorStatisticsBySpeciality();

        // Calculate total doctors for percentage calculation
        long totalDoctors = rawResults.stream()
                .mapToLong(result -> ((Number) result[1]).longValue())
                .sum();

        return rawResults.stream()
                .map(result -> {
                    String specialityName = (String) result[0];
                    Long doctorCount = ((Number) result[1]).longValue();
                    Double percentage = totalDoctors > 0 ? (doctorCount * 100.0) / totalDoctors : 0.0;

                    return DoctorStatisticsResponse.builder()
                            .specialityName(specialityName)
                            .doctorCount(doctorCount)
                            .percentage(Math.round(percentage * 10.0) / 10.0) // Round to 1 decimal place
                            .build();
                })
                .collect(java.util.stream.Collectors.toList());
    }

    /**
     * Get all services for a doctor with category names
     * Returns a list of maps containing service information with category names
     */
    public List<java.util.Map<String, Object>> getDoctorServicesWithNames(String userId) {
        List<java.util.Map<String, Object>> servicesList = new java.util.ArrayList<>();

        List<DoctorServices> doctorServices = doctorServicesRepository.findByUserId(userId);

        for (DoctorServices service : doctorServices) {
            java.util.Map<String, Object> serviceMap = new java.util.HashMap<>();

            // Add low category information
            if (service.getLowCategoryId() != null && !service.getLowCategoryId().trim().isEmpty()) {
                try {
                    Long lowCatId = Long.parseLong(service.getLowCategoryId().trim());
                    Optional<uz.education.entity.LowCategory> lowCatOpt = lowCategoryService
                            .getLowCategoryById(lowCatId);
                    if (lowCatOpt.isPresent()) {
                        uz.education.entity.LowCategory lowCat = lowCatOpt.get();
                        java.util.Map<String, Object> lowCatMap = new java.util.HashMap<>();
                        lowCatMap.put("id", lowCat.getId());
                        lowCatMap.put("nameUz", lowCat.getNameUz());
                        lowCatMap.put("nameRu", lowCat.getNameRu());
                        lowCatMap.put("price1", lowCat.getPrice1());
                        lowCatMap.put("price2", lowCat.getPrice2());
                        serviceMap.put("lowCategory", lowCatMap);
                    }
                } catch (NumberFormatException e) {
                    // Invalid ID, skip
                }
            }

            // Add category information
            if (service.getCategoryId() != null && !service.getCategoryId().trim().isEmpty()) {
                try {
                    Long catId = Long.parseLong(service.getCategoryId().trim());
                    Optional<uz.education.entity.Category> catOpt = categoryService.getCategoryById(catId);
                    if (catOpt.isPresent()) {
                        uz.education.entity.Category cat = catOpt.get();
                        java.util.Map<String, Object> catMap = new java.util.HashMap<>();
                        catMap.put("id", cat.getId());
                        catMap.put("nameUz", cat.getNameUz());
                        catMap.put("nameRu", cat.getNameRu());
                        serviceMap.put("category", catMap);
                    }
                } catch (NumberFormatException e) {
                    // Invalid ID, skip
                }
            }

            // Add top category information
            if (service.getTopCategoryId() != null && !service.getTopCategoryId().trim().isEmpty()) {
                try {
                    Long topCatId = Long.parseLong(service.getTopCategoryId().trim());
                    Optional<uz.education.entity.TopCategory> topCatOpt = topCategoryService
                            .getTopCategoryById(topCatId);
                    if (topCatOpt.isPresent()) {
                        uz.education.entity.TopCategory topCat = topCatOpt.get();
                        java.util.Map<String, Object> topCatMap = new java.util.HashMap<>();
                        topCatMap.put("id", topCat.getId());
                        topCatMap.put("nameUz", topCat.getNameUz());
                        topCatMap.put("nameRu", topCat.getNameRu());
                        serviceMap.put("topCategory", topCatMap);
                    }
                } catch (NumberFormatException e) {
                    // Invalid ID, skip
                }
            }

            if (!serviceMap.isEmpty()) {
                servicesList.add(serviceMap);
            }
        }

        return servicesList;
    }

    /**
     * Check if search text is primarily a doctor name search
     * Returns true if doctors are found by name and the search text doesn't match
     * service names
     */
    public boolean isDoctorNameSearch(String searchingText) {
        if (searchingText == null || searchingText.trim().isEmpty()) {
            return false;
        }

        String searchText = searchingText.trim();

        // Search by doctor names
        List<User> nameResults = userRepository.searchDoctorsByName(searchText);

        // Also search with converted text (Cyrillic <-> Latin)
        String convertedText = convertCyrillicLatin(searchingText);
        if (!convertedText.equals(searchingText)) {
            List<User> convertedNameResults = userRepository.searchDoctorsByName(convertedText);
            nameResults.addAll(convertedNameResults);
        }

        // Remove duplicates
        nameResults = nameResults.stream().distinct().toList();

        // If no doctors found by name, it's not a doctor name search
        if (nameResults.isEmpty()) {
            return false;
        }

        // Check if search text matches any service names
        String lowerSearchText = searchText.toLowerCase();
        String lowerConvertedText = convertedText.toLowerCase();

        // Check in Low Categories
        if (lowCategoryRepository != null) {
            List<uz.education.entity.LowCategory> lowCategories = lowCategoryRepository
                    .findByNameContaining(lowerSearchText);
            if (!lowCategories.isEmpty()) {
                // Check if any category name closely matches the search text
                for (uz.education.entity.LowCategory lowCat : lowCategories) {
                    String nameUz = lowCat.getNameUz() != null ? lowCat.getNameUz().toLowerCase() : "";
                    String nameRu = lowCat.getNameRu() != null ? lowCat.getNameRu().toLowerCase() : "";
                    // If service name matches closely, it's likely a service search
                    if (nameUz.contains(lowerSearchText) || nameRu.contains(lowerSearchText) ||
                            nameUz.contains(lowerConvertedText) || nameRu.contains(lowerConvertedText)) {
                        // Check if the match is strong (service name is the primary match)
                        // If search text is short and matches service name exactly or closely, it's a
                        // service search
                        if (lowerSearchText.length() <= 10 ||
                                nameUz.equals(lowerSearchText) || nameRu.equals(lowerSearchText)) {
                            return false; // It's a service search
                        }
                    }
                }
            }
        }

        // Check in Categories
        if (categoryRepository != null) {
            List<uz.education.entity.Category> categories = categoryRepository.findByNameContaining(lowerSearchText);
            if (!categories.isEmpty()) {
                for (uz.education.entity.Category cat : categories) {
                    String nameUz = cat.getNameUz() != null ? cat.getNameUz().toLowerCase() : "";
                    String nameRu = cat.getNameRu() != null ? cat.getNameRu().toLowerCase() : "";
                    if (nameUz.contains(lowerSearchText) || nameRu.contains(lowerSearchText) ||
                            nameUz.contains(lowerConvertedText) || nameRu.contains(lowerConvertedText)) {
                        if (lowerSearchText.length() <= 10 ||
                                nameUz.equals(lowerSearchText) || nameRu.equals(lowerSearchText)) {
                            return false; // It's a service search
                        }
                    }
                }
            }
        }

        // Check in Top Categories
        if (topCategoryRepository != null) {
            List<uz.education.entity.TopCategory> topCategories = topCategoryRepository
                    .findByNameContaining(lowerSearchText);
            if (!topCategories.isEmpty()) {
                for (uz.education.entity.TopCategory topCat : topCategories) {
                    String nameUz = topCat.getNameUz() != null ? topCat.getNameUz().toLowerCase() : "";
                    String nameRu = topCat.getNameRu() != null ? topCat.getNameRu().toLowerCase() : "";
                    if (nameUz.contains(lowerSearchText) || nameRu.contains(lowerSearchText) ||
                            nameUz.contains(lowerConvertedText) || nameRu.contains(lowerConvertedText)) {
                        if (lowerSearchText.length() <= 10 ||
                                nameUz.equals(lowerSearchText) || nameRu.equals(lowerSearchText)) {
                            return false; // It's a service search
                        }
                    }
                }
            }
        }

        // If doctors found by name and no strong service match, it's a doctor name
        // search
        return true;
    }

    /**
     * Search doctors by name only (without service search)
     */
    public List<User> searchDoctorsByNameOnly(String searchingText) {
        if (searchingText == null || searchingText.trim().isEmpty()) {
            return getAllDoctors();
        }

        String searchText = searchingText.trim();

        // Search by doctor names
        List<User> nameResults = userRepository.searchDoctorsByName(searchText);

        // Also search with converted text (Cyrillic <-> Latin)
        String convertedText = convertCyrillicLatin(searchingText);
        if (!convertedText.equals(searchingText)) {
            List<User> convertedNameResults = userRepository.searchDoctorsByName(convertedText);
            nameResults.addAll(convertedNameResults);
        }

        return nameResults.stream().distinct().toList();
    }
}