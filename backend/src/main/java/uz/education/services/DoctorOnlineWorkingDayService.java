package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uz.education.dto.DoctorOnlineWorkingDayRowResponse;
import uz.education.entity.DoctorOnlineWorkingDay;
import uz.education.entity.User;
import uz.education.repository.DoctorOnlineWorkingDayRepository;
import uz.education.repository.UserRepository;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class DoctorOnlineWorkingDayService {

    @Autowired
    private DoctorOnlineWorkingDayRepository doctorOnlineWorkingDayRepository;

    @Autowired
    private UserRepository userRepository;

    private static final List<String> DAYS = List.of(
            "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"
    );

    @Transactional(readOnly = true)
    public List<DoctorOnlineWorkingDayRowResponse> getAllDoctorRows() {
        List<User> doctors = userRepository.findAllActiveDoctorsOrdered();
        if (doctors.isEmpty()) {
            return List.of();
        }

        List<String> doctorIds = doctors.stream()
                .map(User::getId)
                .toList();

        List<DoctorOnlineWorkingDay> rows = doctorOnlineWorkingDayRepository.findByUserIdIn(doctorIds);
        Map<String, Map<String, Integer>> matrix = new LinkedHashMap<>();

        for (User doctor : doctors) {
            matrix.put(doctor.getId(), createEmptyDayMap());
        }

        for (DoctorOnlineWorkingDay row : rows) {
            Map<String, Integer> days = matrix.computeIfAbsent(row.getUserId(), k -> createEmptyDayMap());
            days.put(row.getDayOfWeek().toLowerCase(Locale.ROOT), row.getEnabled() != null && row.getEnabled() > 0 ? 1 : 0);
        }

        return doctors.stream()
                .map(doctor -> {
                    Map<String, Integer> dayValues = matrix.getOrDefault(doctor.getId(), createEmptyDayMap());
                    return new DoctorOnlineWorkingDayRowResponse(
                            doctor.getId(),
                            buildFullName(doctor),
                            doctor.getEmail(),
                            dayValues.getOrDefault("monday", 0),
                            dayValues.getOrDefault("tuesday", 0),
                            dayValues.getOrDefault("wednesday", 0),
                            dayValues.getOrDefault("thursday", 0),
                            dayValues.getOrDefault("friday", 0),
                            dayValues.getOrDefault("saturday", 0),
                            dayValues.getOrDefault("sunday", 0)
                    );
                })
                .collect(Collectors.toList());
    }

    public DoctorOnlineWorkingDayRowResponse updateDoctorDay(String userId, String dayOfWeek, Integer enabled) {
        if (userId == null || userId.trim().isEmpty()) {
            throw new RuntimeException("User ID is required");
        }

        String normalizedDay = normalizeDay(dayOfWeek);
        int safeEnabled = enabled != null && enabled > 0 ? 1 : 0;

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Doctor not found: " + userId));

        if (!"doctor".equalsIgnoreCase(user.getUserType()) || user.getIsDeleted() == 1) {
            throw new RuntimeException("User is not an active doctor: " + userId);
        }

        DoctorOnlineWorkingDay row = doctorOnlineWorkingDayRepository.findByUserIdAndDayOfWeek(userId, normalizedDay)
                .orElseGet(() -> DoctorOnlineWorkingDay.builder()
                        .userId(userId)
                        .dayOfWeek(normalizedDay)
                        .enabled(0)
                        .build());

        row.setEnabled(safeEnabled);
        row.setDayOfWeek(normalizedDay);
        row.setIsDeleted(0);
        doctorOnlineWorkingDayRepository.save(row);

        return getDoctorRow(user);
    }

    public DoctorOnlineWorkingDayRowResponse saveDoctorRow(String userId, Map<String, Integer> dayStatuses) {
        if (dayStatuses == null) {
            dayStatuses = new LinkedHashMap<>();
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Doctor not found: " + userId));

        for (String day : DAYS) {
            Integer enabled = dayStatuses.get(day);
            if (enabled != null) {
                updateDoctorDay(userId, day, enabled);
            }
        }
        return getDoctorRow(user);
    }

    /**
     * Ensure every active doctor has 7 online day rows.
     * Missing rows are created as enabled=0 (not working online by default).
     */
    public void ensureDefaultsOnStartup() {
        List<User> doctors = userRepository.findAllActiveDoctorsOrdered();
        if (doctors.isEmpty()) {
            return;
        }

        List<String> doctorIds = doctors.stream().map(User::getId).toList();
        List<DoctorOnlineWorkingDay> existingRows = doctorOnlineWorkingDayRepository.findByUserIdIn(doctorIds);

        Map<String, Map<String, DoctorOnlineWorkingDay>> existingMap = new LinkedHashMap<>();
        for (DoctorOnlineWorkingDay row : existingRows) {
            existingMap
                    .computeIfAbsent(row.getUserId(), k -> new LinkedHashMap<>())
                    .put(row.getDayOfWeek().toLowerCase(Locale.ROOT), row);
        }

        List<DoctorOnlineWorkingDay> toInsert = new ArrayList<>();
        for (String doctorId : doctorIds) {
            Map<String, DoctorOnlineWorkingDay> dayMap = existingMap.getOrDefault(doctorId, Map.of());
            for (String day : DAYS) {
                if (!dayMap.containsKey(day)) {
                    toInsert.add(DoctorOnlineWorkingDay.builder()
                            .userId(doctorId)
                            .dayOfWeek(day)
                            .enabled(0)
                            .build());
                }
            }
        }

        if (!toInsert.isEmpty()) {
            doctorOnlineWorkingDayRepository.saveAll(toInsert);
        }
    }

    private DoctorOnlineWorkingDayRowResponse getDoctorRow(User doctor) {
        List<DoctorOnlineWorkingDay> rows = doctorOnlineWorkingDayRepository.findByUserIdIn(List.of(doctor.getId()));
        Map<String, Integer> dayValues = createEmptyDayMap();

        for (DoctorOnlineWorkingDay row : rows) {
            dayValues.put(row.getDayOfWeek().toLowerCase(Locale.ROOT), row.getEnabled() != null && row.getEnabled() > 0 ? 1 : 0);
        }

        return new DoctorOnlineWorkingDayRowResponse(
                doctor.getId(),
                buildFullName(doctor),
                doctor.getEmail(),
                dayValues.getOrDefault("monday", 0),
                dayValues.getOrDefault("tuesday", 0),
                dayValues.getOrDefault("wednesday", 0),
                dayValues.getOrDefault("thursday", 0),
                dayValues.getOrDefault("friday", 0),
                dayValues.getOrDefault("saturday", 0),
                dayValues.getOrDefault("sunday", 0)
        );
    }

    private String normalizeDay(String dayOfWeek) {
        if (dayOfWeek == null || dayOfWeek.trim().isEmpty()) {
            throw new RuntimeException("Day of week is required");
        }
        String normalized = dayOfWeek.trim().toLowerCase(Locale.ROOT);
        if (!DAYS.contains(normalized)) {
            throw new RuntimeException("Invalid day: " + dayOfWeek);
        }
        return normalized;
    }

    private Map<String, Integer> createEmptyDayMap() {
        Map<String, Integer> map = new LinkedHashMap<>();
        for (String day : DAYS) {
            map.put(day, 0);
        }
        return map;
    }

    private String buildFullName(User user) {
        List<String> parts = new ArrayList<>();
        if (user.getFirstname() != null && !user.getFirstname().trim().isEmpty()) {
            parts.add(user.getFirstname().trim());
        }
        if (user.getLastname() != null && !user.getLastname().trim().isEmpty()) {
            parts.add(user.getLastname().trim());
        }
        if (user.getMiddlename() != null && !user.getMiddlename().trim().isEmpty()) {
            parts.add(user.getMiddlename().trim());
        }
        return parts.isEmpty() ? "Noma'lum" : String.join(" ", parts);
    }
}
