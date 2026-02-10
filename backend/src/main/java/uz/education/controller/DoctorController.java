package uz.education.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.ApiResponse;
import uz.education.dto.DoctorWorkingHoursDto;
import uz.education.entity.User;
import uz.education.services.DoctorsWHService;
import uz.education.services.UserService;

import java.util.*;
import java.util.stream.Collectors;
import uz.education.repository.DoctorServicesRepository;

@RestController
@RequestMapping("/api/doctor")
@RequiredArgsConstructor
@CrossOrigin(origins = { "http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz",
        "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz",
        "https://*.mctac.uz" }, allowCredentials = "true")
public class DoctorController {

    private final UserService userService;
    private final DoctorServicesRepository doctorServicesRepository;
    private final DoctorsWHService doctorsWHService;

    @PostMapping("/all")
    public ResponseEntity<ApiResponse<List<User>>> getAllDoctors() {
        try {
            List<User> doctors = userService.getAllDoctors();
            // Convert photos to base64 for all doctors
            List<User> responseDoctors = doctors.stream()
                    .map(doctor -> userService.createResponseUserForList(doctor))
                    .toList();

            return ResponseEntity.ok(ApiResponse.success(responseDoctors, "Barcha shifokorlar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            System.err.println("Get all doctors error: " + e.getMessage());
            return ResponseEntity
                    .ok(ApiResponse.error(1, "Shifokorlarni olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/bySpeciality")
    public ResponseEntity<ApiResponse<List<User>>> getDoctorsBySpeciality(@RequestBody SpecialityRequest request) {
        try {
            List<User> doctors = userService.getDoctorsBySpeciality(request.specialityId());
            // Convert photos to base64 for all doctors
            List<User> responseDoctors = doctors.stream()
                    .map(doctor -> userService.createResponseUserForList(doctor))
                    .toList();

            return ResponseEntity.ok(
                    ApiResponse.success(responseDoctors, "Mutaxassislik bo'yicha shifokorlar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            System.err.println("Get doctors by speciality error: " + e.getMessage());
            return ResponseEntity.ok(ApiResponse.error(1,
                    "Mutaxassislik bo'yicha shifokorlarni olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/delete")
    public ResponseEntity<ApiResponse<Boolean>> deleteDoctor(@RequestBody DeleteRequest request,
            Authentication authentication) {
        try {
            String currentUserId = null;
            if (authentication != null && authentication.getPrincipal() instanceof User) {
                User currentUser = (User) authentication.getPrincipal();
                currentUserId = currentUser.getId();
            }

            boolean deleted = userService.deleteUser(request.id(), currentUserId);
            if (deleted) {
                return ResponseEntity.ok(ApiResponse.success(true, "Foydalanuvchi muvaffaqiyatli o'chirildi"));
            } else {
                return ResponseEntity.ok(ApiResponse.error(1, "Foydalanuvchi topilmadi yoki allaqachon o'chirilgan"));
            }
        } catch (Exception e) {
            System.err.println("Delete user error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity
                    .ok(ApiResponse.error(1, "Foydalanuvchini o'chirishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/services")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getDoctorServices(
            @RequestBody DoctorServicesRequest request) {
        try {
            if (request.doctorId() == null || request.doctorId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(1, "Shifokor ID kiritilishi shart"));
            }

            List<Map<String, Object>> services = userService.getDoctorServicesWithNames(request.doctorId());
            return ResponseEntity.ok(ApiResponse.success(services, "Shifokor xizmatlari muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Shifokor xizmatlarini olishda xatolik: " + e.getMessage()));
        }
    }

    @PostMapping("/search")
    public ResponseEntity<ApiResponse<List<Object>>> searchDoctors(@RequestBody SearchRequest request) {
        try {
            String searchingText = request.searchingText();
            String doctorTypeFilter = request.doctorType(); // "hybrid", "online", etc.
            Long lowCategoryIdFilter = request.lowCategoryId();

            // 1. Get base list of doctors (either by search text or all)
            List<User> doctors;

            boolean isDoctorNameSearch = userService.isDoctorNameSearch(searchingText);

            if (isDoctorNameSearch) {
                doctors = userService.searchDoctorsByNameOnly(searchingText);
            } else {
                doctors = userService.searchDoctorsByName(searchingText);
            }

            // 2. Filter by doctorType if provided
            if (doctorTypeFilter != null && !doctorTypeFilter.trim().isEmpty()) {
                String[] types = doctorTypeFilter.split(",");
                doctors = doctors.stream()
                        .filter(d -> {
                            String dt = d.getDoctorType();
                            if (dt == null)
                                return false;
                            for (String t : types) {
                                if (dt.equalsIgnoreCase(t.trim()))
                                    return true;
                            }
                            return false;
                        })
                        .collect(java.util.stream.Collectors.toList());
            }

            // 3. Filter by lowCategoryId if provided
            if (lowCategoryIdFilter != null) {
                List<String> doctorIdsForService = doctorServicesRepository.findDistinctUserIdsByCategories(
                        null, null, String.valueOf(lowCategoryIdFilter));

                Set<String> serviceDoctorIds = new HashSet<>(doctorIdsForService);
                doctors = doctors.stream()
                        .filter(doc -> serviceDoctorIds.contains(doc.getId()))
                        .collect(Collectors.toList());
            }

            // 4. Prepare response
            Map<String, DoctorWorkingHoursDto> workingHoursByDoctor = doctorsWHService
                    .getTodayWorkingHoursForUsers(doctors.stream()
                            .map(User::getId)
                            .filter(Objects::nonNull)
                            .distinct()
                            .collect(Collectors.toList()));

            if (isDoctorNameSearch && (lowCategoryIdFilter == null)) {
                // Return with services structure if it was a name search AND no specific
                // service filter was applied
                // (Preserving original logic for name-only search where we want to show what
                // services they have)

                List<Map<String, Object>> responseDoctors = new ArrayList<>();
                for (User doctor : doctors) {
                    User responseDoctor = userService.createResponseUserForList(doctor);
                    Map<String, Object> doctorMap = convertUserToMap(responseDoctor, workingHoursByDoctor);
                    List<Map<String, Object>> services = userService.getDoctorServicesWithNames(doctor.getId());
                    doctorMap.put("services", services);
                    responseDoctors.add(doctorMap);
                }

                String message = responseDoctors.isEmpty()
                        ? "Qidiruv bo'yicha shifokorlar topilmadi"
                        : responseDoctors.size() + " ta shifokor topildi";

                return ResponseEntity.ok(ApiResponse.success(new ArrayList<>(responseDoctors), message));

            } else {
                // Return simple list (or list filtered by strict service/type)
                List<User> responseDoctors = doctors.stream()
                        .map(doctor -> userService.createResponseUserForList(doctor))
                        .toList();

                List<Object> responseDoctorsAsObjects = responseDoctors.stream()
                        .map(doctor -> convertUserToMap(doctor, workingHoursByDoctor))
                        .collect(Collectors.toList());

                String message = responseDoctorsAsObjects.isEmpty()
                        ? "Qidiruv bo'yicha shifokorlar topilmadi"
                        : responseDoctorsAsObjects.size() + " ta shifokor topildi";

                return ResponseEntity.ok(ApiResponse.success(responseDoctorsAsObjects, message));
            }

        } catch (Exception e) {
            System.err.println("Search doctors error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity
                    .ok(ApiResponse.error(1, "Shifokorlarni qidirishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    /**
     * Convert User object to Map for JSON serialization
     */
    private Map<String, Object> convertUserToMap(User user, Map<String, DoctorWorkingHoursDto> workingHoursMap) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", user.getId());
        map.put("login", user.getLogin());
        map.put("firstname", user.getFirstname());
        map.put("lastname", user.getLastname());
        map.put("middlename", user.getMiddlename());
        map.put("email", user.getEmail());
        map.put("phone", user.getPhone());
        map.put("address", user.getAddress());
        map.put("gender", user.getGender());
        map.put("passport_no", user.getPassport_no());
        map.put("pinfl", user.getPinfl());
        map.put("userType", user.getUserType());
        map.put("doctorType", user.getDoctorType()); // Added doctorType
        map.put("room", user.getRoom());
        map.put("description", user.getDescription());
        map.put("lang", user.getLang());
        map.put("passwordOpen", user.getPasswordOpen());
        map.put("telegramId", user.getTelegramId());
        map.put("state", user.getState());
        map.put("emailConfirmed", user.getEmailConfirmed());
        map.put("phone1", user.getPhone1());
        map.put("phone2", user.getPhone2());
        map.put("experience", user.getExperience());
        map.put("smena", user.getSmena());
        map.put("tgUserId", user.getTgUserId());
        map.put("tgUsername", user.getTgUsername());
        map.put("speciality", user.getSpeciality());
        map.put("birthDate", user.getBirthDate());
        map.put("photo", user.getPhoto());
        map.put("isDeleted", user.isDeleted());
        map.put("insTime", user.getInsTime());
        map.put("updTime", user.getUpdTime());
        map.put("insUser", user.getInsUser());
        map.put("updUser", user.getUpdUser());
        if (workingHoursMap != null) {
            DoctorWorkingHoursDto hours = workingHoursMap.get(user.getId());
            if (hours != null) {
                map.put("workingHours", hours);
            }
        }
        return map;
    }

    public record SpecialityRequest(String specialityId) {
    }

    public record DeleteRequest(String id) {
    }

    public record SearchRequest(String searchingText, String doctorType, Long lowCategoryId) {
    }

    /**
     * Shifokorlarni faqat berilgan xizmat turi (low_category_id) bo'yicha qaytaradi.
     * DoctorServices jadvalidan shu low_category_id ga ega bo'lgan doctor_id lar olinadi.
     */
    @PostMapping("/byLowCategory")
    public ResponseEntity<ApiResponse<List<User>>> getDoctorsByLowCategory(@RequestBody ByLowCategoryRequest request) {
        try {
            String lowCategoryIdStr = request.lowCategoryId() != null ? String.valueOf(request.lowCategoryId()).trim() : null;
            if (lowCategoryIdStr == null || lowCategoryIdStr.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(1, "lowCategoryId kiritilishi shart"));
            }
            List<String> doctorIds = doctorServicesRepository.findDistinctUserIdsByCategories(null, null, lowCategoryIdStr);
            List<User> doctors = userService.getDoctorsByIds(doctorIds);
            List<User> responseDoctors = doctors.stream()
                    .map(doctor -> userService.createResponseUserForList(doctor))
                    .toList();
            return ResponseEntity.ok(ApiResponse.success(responseDoctors, "Xizmat turi bo'yicha shifokorlar olindi"));
        } catch (Exception e) {
            System.err.println("Get doctors by low category error: " + e.getMessage());
            return ResponseEntity.ok(ApiResponse.error(1, "Shifokorlarni olishda xatolik: " + e.getMessage()));
        }
    }

    public record DoctorServicesRequest(String doctorId) {
    }

    public record ByLowCategoryRequest(Long lowCategoryId) {
    }
}
