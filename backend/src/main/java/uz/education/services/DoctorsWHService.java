package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uz.education.dto.DoctorsWHRequest;
import uz.education.dto.DoctorsWHResponse;
import uz.education.entity.DoctorsWH;
import uz.education.entity.User;
import uz.education.repository.DoctorsWHRepository;
import uz.education.repository.UserRepository;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import uz.education.dto.DoctorWorkingHoursDto;

@Service
@Transactional
public class DoctorsWHService {

    @Autowired
    private DoctorsWHRepository doctorsWHRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * Create new doctor working hours
     */
    public DoctorsWHResponse createDoctorWorkingHours(DoctorsWHRequest request, String language) {
        // Check if user exists
        Optional<User> userOpt = userRepository.findById(request.userId());
        if (userOpt.isEmpty()) {
            String errorMsg = "ru".equals(language) 
                ? "Пользователь не найден с ID: " + request.userId()
                : "Foydalanuvchi topilmadi ID: " + request.userId();
            throw new RuntimeException(errorMsg);
        }

        // Check if working hours already exist for this user
        if (doctorsWHRepository.existsByUserId(request.userId())) {
            User user = userOpt.get();
            // Get user's full name (FISH)
            String fullName = buildFullName(user.getLastname(), user.getFirstname(), user.getMiddlename());
            
            String errorMsg;
            if ("ru".equals(language)) {
                errorMsg = "Рабочие часы уже существуют для врача: " + fullName;
            } else {
                errorMsg = "Shifokor uchun ish vaqtlari allaqachon mavjud: " + fullName;
            }
            throw new RuntimeException(errorMsg);
        }

        DoctorsWH doctorsWH = DoctorsWH.builder()
                .userId(request.userId())
                .monday(request.monday() != null ? request.monday() : 0)
                .tuesday(request.tuesday() != null ? request.tuesday() : 0)
                .wednesday(request.wednesday() != null ? request.wednesday() : 0)
                .thursday(request.thursday() != null ? request.thursday() : 0)
                .friday(request.friday() != null ? request.friday() : 0)
                .saturday(request.saturday() != null ? request.saturday() : 0)
                .sunday(request.sunday() != null ? request.sunday() : 0)
                .mondayStartTime(request.mondayStartTime())
                .tuesdayStartTime(request.tuesdayStartTime())
                .wednesdayStartTime(request.wednesdayStartTime())
                .thursdayStartTime(request.thursdayStartTime())
                .fridayStartTime(request.fridayStartTime())
                .saturdayStartTime(request.saturdayStartTime())
                .sundayStartTime(request.sundayStartTime())
                .mondayEndTime(request.mondayEndTime())
                .tuesdayEndTime(request.tuesdayEndTime())
                .wednesdayEndTime(request.wednesdayEndTime())
                .thursdayEndTime(request.thursdayEndTime())
                .fridayEndTime(request.fridayEndTime())
                .saturdayEndTime(request.saturdayEndTime())
                .sundayEndTime(request.sundayEndTime())
                .dinnerStartTime(request.dinnerStartTime())
                .dinnerEndTime(request.dinnerEndTime())
                .build();

        DoctorsWH saved = doctorsWHRepository.save(doctorsWH);
        
        // Fetch with user data for response
        Optional<DoctorsWH> withUser = doctorsWHRepository.findById(saved.getId());
        return DoctorsWHResponse.fromEntity(withUser.orElse(saved));
    }

    /**
     * Get all doctors working hours (excluding deleted)
     */
    @Transactional(readOnly = true)
    public List<DoctorsWHResponse> getAllDoctorsWorkingHours() {
        return doctorsWHRepository.findAllWithUsers()
                .stream()
                .filter(wh -> wh.getIsDeleted() == 0) // Filter out deleted records
                .map(DoctorsWHResponse::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Get doctor working hours by ID
     */
    @Transactional(readOnly = true)
    public DoctorsWHResponse getDoctorWorkingHoursById(String id) {
        DoctorsWH doctorsWH = doctorsWHRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor working hours not found with ID: " + id));
        return DoctorsWHResponse.fromEntity(doctorsWH);
    }

    /**
     * Get doctor working hours by user ID
     */
    @Transactional(readOnly = true)
    public DoctorsWHResponse getDoctorWorkingHoursByUserId(String userId) {
        DoctorsWH doctorsWH = doctorsWHRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Doctor working hours not found for user ID: " + userId));
        return DoctorsWHResponse.fromEntity(doctorsWH);
    }

    /**
     * Update doctor working hours
     */
    public DoctorsWHResponse updateDoctorWorkingHours(String id, DoctorsWHRequest request) {
        DoctorsWH existing = doctorsWHRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor working hours not found with ID: " + id));

        // Update fields
        existing.setMonday(request.monday() != null ? request.monday() : existing.getMonday());
        existing.setTuesday(request.tuesday() != null ? request.tuesday() : existing.getTuesday());
        existing.setWednesday(request.wednesday() != null ? request.wednesday() : existing.getWednesday());
        existing.setThursday(request.thursday() != null ? request.thursday() : existing.getThursday());
        existing.setFriday(request.friday() != null ? request.friday() : existing.getFriday());
        existing.setSaturday(request.saturday() != null ? request.saturday() : existing.getSaturday());
        existing.setSunday(request.sunday() != null ? request.sunday() : existing.getSunday());

        // Update start times
        if (request.mondayStartTime() != null) existing.setMondayStartTime(request.mondayStartTime());
        if (request.tuesdayStartTime() != null) existing.setTuesdayStartTime(request.tuesdayStartTime());
        if (request.wednesdayStartTime() != null) existing.setWednesdayStartTime(request.wednesdayStartTime());
        if (request.thursdayStartTime() != null) existing.setThursdayStartTime(request.thursdayStartTime());
        if (request.fridayStartTime() != null) existing.setFridayStartTime(request.fridayStartTime());
        if (request.saturdayStartTime() != null) existing.setSaturdayStartTime(request.saturdayStartTime());
        if (request.sundayStartTime() != null) existing.setSundayStartTime(request.sundayStartTime());

        // Update end times
        if (request.mondayEndTime() != null) existing.setMondayEndTime(request.mondayEndTime());
        if (request.tuesdayEndTime() != null) existing.setTuesdayEndTime(request.tuesdayEndTime());
        if (request.wednesdayEndTime() != null) existing.setWednesdayEndTime(request.wednesdayEndTime());
        if (request.thursdayEndTime() != null) existing.setThursdayEndTime(request.thursdayEndTime());
        if (request.fridayEndTime() != null) existing.setFridayEndTime(request.fridayEndTime());
        if (request.saturdayEndTime() != null) existing.setSaturdayEndTime(request.saturdayEndTime());
        if (request.sundayEndTime() != null) existing.setSundayEndTime(request.sundayEndTime());

        // Update lunch/dinner times
        if (request.dinnerStartTime() != null) existing.setDinnerStartTime(request.dinnerStartTime());
        if (request.dinnerEndTime() != null) existing.setDinnerEndTime(request.dinnerEndTime());

        DoctorsWH updated = doctorsWHRepository.save(existing);
        return DoctorsWHResponse.fromEntity(updated);
    }

    /**
     * Soft delete doctor working hours (set isDeleted = 1)
     */
    public void deleteDoctorWorkingHours(String id) {
        DoctorsWH existing = doctorsWHRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor working hours not found with ID: " + id));
        
        // Check if already deleted
        if (existing.getIsDeleted() == 1) {
            throw new RuntimeException("Doctor working hours already deleted");
        }
        
        // Soft delete: set isDeleted = 1
        existing.setIsDeleted(1);
        doctorsWHRepository.save(existing);
    }

    /**
     * Soft delete doctor working hours by user ID (set isDeleted = 1)
     */
    public void deleteDoctorWorkingHoursByUserId(String userId) {
        DoctorsWH existing = doctorsWHRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Doctor working hours not found for user ID: " + userId));
        
        // Check if already deleted
        if (existing.getIsDeleted() == 1) {
            throw new RuntimeException("Doctor working hours already deleted");
        }
        
        // Soft delete: set isDeleted = 1
        existing.setIsDeleted(1);
        doctorsWHRepository.save(existing);
    }

    /**
     * Get today's working hours summary for a list of doctors.
     */
    @Transactional(readOnly = true)
    public Map<String, DoctorWorkingHoursDto> getTodayWorkingHoursForUsers(List<String> userIds) {
        if (userIds == null || userIds.isEmpty()) {
            return Map.of();
        }

        List<DoctorsWH> entries = doctorsWHRepository.findByUserIdIn(userIds);
        if (entries.isEmpty()) {
            return Map.of();
        }

        Map<String, DoctorWorkingHoursDto> result = new HashMap<>();
        LocalDate today = LocalDate.now();
        DayOfWeek dayOfWeek = today.getDayOfWeek();
        LocalTime now = LocalTime.now();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("HH:mm");

        for (DoctorsWH entry : entries) {
            DayInfo info = extractDayInfo(entry, dayOfWeek);
            if (info == null) {
                continue;
            }

            boolean workingToday = info.status != null && info.status > 0;
            String startFormatted = info.start != null ? info.start.format(formatter) : null;
            String endFormatted = info.end != null ? info.end.format(formatter) : null;
            boolean hasHours = workingToday && startFormatted != null && endFormatted != null;
            boolean expired = hasHours && (info.end.equals(now) || info.end.isBefore(now));
            List<String> weekDays = collectWorkingDays(entry);
            Map<String, String> dayStartTimes = collectDayStartTimes(entry, formatter);
            Map<String, String> dayEndTimes = collectDayEndTimes(entry, formatter);

            DoctorWorkingHoursDto summary = new DoctorWorkingHoursDto(
                    startFormatted,
                    endFormatted,
                    hasHours,
                    expired,
                    info.status,
                    workingToday,
                    weekDays,
                    dayStartTimes,
                    dayEndTimes
            );
            result.put(entry.getUserId(), summary);
        }
        return result;
    }

    private record DayInfo(LocalTime start, LocalTime end, Integer status) {
    }

    private DayInfo extractDayInfo(DoctorsWH entry, DayOfWeek dayOfWeek) {
        return switch (dayOfWeek) {
            case MONDAY -> new DayInfo(entry.getMondayStartTime(), entry.getMondayEndTime(), entry.getMonday());
            case TUESDAY -> new DayInfo(entry.getTuesdayStartTime(), entry.getTuesdayEndTime(), entry.getTuesday());
            case WEDNESDAY -> new DayInfo(entry.getWednesdayStartTime(), entry.getWednesdayEndTime(), entry.getWednesday());
            case THURSDAY -> new DayInfo(entry.getThursdayStartTime(), entry.getThursdayEndTime(), entry.getThursday());
            case FRIDAY -> new DayInfo(entry.getFridayStartTime(), entry.getFridayEndTime(), entry.getFriday());
            case SATURDAY -> new DayInfo(entry.getSaturdayStartTime(), entry.getSaturdayEndTime(), entry.getSaturday());
            case SUNDAY -> new DayInfo(entry.getSundayStartTime(), entry.getSundayEndTime(), entry.getSunday());
        };
    }

    private List<String> collectWorkingDays(DoctorsWH entry) {
        List<String> days = new ArrayList<>();
        for (DayOfWeek dayOfWeek : DayOfWeek.values()) {
            DayInfo info = extractDayInfo(entry, dayOfWeek);
            if (info != null && info.status != null && info.status > 0) {
                days.add(dayOfWeek.name().toLowerCase());
            }
        }
        return days;
    }

    private Map<String, String> collectDayStartTimes(DoctorsWH entry, DateTimeFormatter formatter) {
        Map<String, String> map = new HashMap<>();
        map.put("monday", formatTime(entry.getMondayStartTime(), formatter));
        map.put("tuesday", formatTime(entry.getTuesdayStartTime(), formatter));
        map.put("wednesday", formatTime(entry.getWednesdayStartTime(), formatter));
        map.put("thursday", formatTime(entry.getThursdayStartTime(), formatter));
        map.put("friday", formatTime(entry.getFridayStartTime(), formatter));
        map.put("saturday", formatTime(entry.getSaturdayStartTime(), formatter));
        map.put("sunday", formatTime(entry.getSundayStartTime(), formatter));
        return map;
    }

    private Map<String, String> collectDayEndTimes(DoctorsWH entry, DateTimeFormatter formatter) {
        Map<String, String> map = new HashMap<>();
        map.put("monday", formatTime(entry.getMondayEndTime(), formatter));
        map.put("tuesday", formatTime(entry.getTuesdayEndTime(), formatter));
        map.put("wednesday", formatTime(entry.getWednesdayEndTime(), formatter));
        map.put("thursday", formatTime(entry.getThursdayEndTime(), formatter));
        map.put("friday", formatTime(entry.getFridayEndTime(), formatter));
        map.put("saturday", formatTime(entry.getSaturdayEndTime(), formatter));
        map.put("sunday", formatTime(entry.getSundayEndTime(), formatter));
        return map;
    }

    private String formatTime(LocalTime time, DateTimeFormatter formatter) {
        return time != null ? time.format(formatter) : "";
    }

    /**
     * Get doctors working on a specific day
     */
    @Transactional(readOnly = true)
    public List<DoctorsWHResponse> getDoctorsWorkingOnDay(String day) {
        List<DoctorsWH> doctors = doctorsWHRepository.findDoctorsWorkingOnDay(day.toLowerCase());
        return doctors.stream()
                .map(DoctorsWHResponse::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Check if doctor has working hours configured
     */
    @Transactional(readOnly = true)
    public boolean hasDoctorWorkingHours(String userId) {
        return doctorsWHRepository.existsByUserId(userId);
    }

    /**
     * Build full name (FISH) from lastname, firstname, and middlename
     */
    private String buildFullName(String lastname, String firstname, String middlename) {
        StringBuilder fullName = new StringBuilder();
        if (lastname != null && !lastname.trim().isEmpty()) {
            fullName.append(lastname.trim());
        }
        if (firstname != null && !firstname.trim().isEmpty()) {
            if (fullName.length() > 0) fullName.append(" ");
            fullName.append(firstname.trim());
        }
        if (middlename != null && !middlename.trim().isEmpty()) {
            if (fullName.length() > 0) fullName.append(" ");
            fullName.append(middlename.trim());
        }
        return fullName.length() > 0 ? fullName.toString() : "Noma'lum";
    }
}
