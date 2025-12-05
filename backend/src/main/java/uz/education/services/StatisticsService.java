package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import uz.education.entity.Booking;
import uz.education.entity.DoctorsWH;
import uz.education.entity.Holiday;
import uz.education.entity.User;
import uz.education.repository.BookingRepository;
import uz.education.repository.DoctorsWHRepository;
import uz.education.repository.HolidayRepository;
import uz.education.repository.UserRepository;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class StatisticsService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private DoctorsWHRepository doctorsWHRepository;

    @Autowired
    private HolidayRepository holidayRepository;

    /**
     * Get daily statistics for dashboard
     * All statistics are calculated for today only
     */
    public DailyStatistics getDailyStatistics() {
        LocalDate today = LocalDate.now();
        DayOfWeek dayOfWeek = today.getDayOfWeek();
        String dayName = getDayName(dayOfWeek);

        // Get total doctors
        Long totalDoctors = userRepository.countAllDoctors();

        // Get active doctors (working today and not on holiday)
        Long activeDoctors = getActiveDoctorsCount(dayName, today);

        // Get doctors on holiday
        Long doctorsOnHoliday = getDoctorsOnHolidayCount(dayName, today);

        // Get booking statistics for today
        List<Booking> allPaidBookings = bookingRepository.findAllPaidBookings();
        LocalDateTime todayStart = today.atStartOfDay();
        LocalDateTime todayEnd = today.atTime(23, 59, 59);

        // Filter bookings for today
        List<Booking> todayBookings = allPaidBookings.stream()
            .filter(b -> {
                if (b.getInsTime() == null) return false;
                java.util.Date insTime = b.getInsTime();
                LocalDateTime bookingDateTime = insTime.toInstant()
                    .atZone(java.time.ZoneId.systemDefault())
                    .toLocalDateTime();
                return !bookingDateTime.isBefore(todayStart) && !bookingDateTime.isAfter(todayEnd);
            })
            .toList();

        int totalBookings = todayBookings.size();
        int completedBookings = (int) todayBookings.stream()
            .filter(b -> b.getStatus() != null && b.getStatus() == 1)
            .count();
        int pendingBookings = totalBookings - completedBookings;

        // Calculate revenue statistics for today
        long totalRevenue = todayBookings.stream()
            .mapToLong(b -> b.getPrice() != null ? b.getPrice() : 0L)
            .sum();

        long cashRevenue = todayBookings.stream()
            .filter(b -> {
                String paymentType = b.getPaymentType() != null ? b.getPaymentType() : "";
                String paymmentType = b.getPaymmentType() != null ? b.getPaymmentType() : "";
                return "cash".equalsIgnoreCase(paymentType) || "cash".equalsIgnoreCase(paymmentType);
            })
            .mapToLong(b -> b.getPrice() != null ? b.getPrice() : 0L)
            .sum();

        long electronicRevenue = todayBookings.stream()
            .filter(b -> {
                String paymentType = b.getPaymentType() != null ? b.getPaymentType() : "";
                String paymmentType = b.getPaymmentType() != null ? b.getPaymmentType() : "";
                return ("card".equalsIgnoreCase(paymentType) || "payme".equalsIgnoreCase(paymentType) ||
                        "card".equalsIgnoreCase(paymmentType) || "payme".equalsIgnoreCase(paymmentType));
            })
            .mapToLong(b -> b.getPrice() != null ? b.getPrice() : 0L)
            .sum();

        return new DailyStatistics(
            totalDoctors != null ? totalDoctors.intValue() : 0,
            activeDoctors != null ? activeDoctors.intValue() : 0,
            doctorsOnHoliday != null ? doctorsOnHoliday.intValue() : 0,
            totalBookings,
            completedBookings,
            pendingBookings,
            totalRevenue,
            cashRevenue,
            electronicRevenue
        );
    }

    /**
     * Get count of active doctors (working today and not on holiday)
     */
    private Long getActiveDoctorsCount(String dayName, LocalDate today) {
        // Get all doctors
        List<User> allDoctors = userRepository.findAll().stream()
            .filter(u -> "doctor".equals(u.getUserType()) && u.isDeleted() == 0)
            .toList();

        // Get doctors working today
        List<DoctorsWH> workingDoctors = doctorsWHRepository.findDoctorsWorkingOnDay(dayName);

        Set<String> workingDoctorIds = new HashSet<>();
        for (DoctorsWH wh : workingDoctors) {
            if (wh.getIsDeleted() == null || wh.getIsDeleted() == 0) {
                workingDoctorIds.add(wh.getUserId());
            }
        }

        // Get doctors on holiday today
        List<Holiday> holidaysToday = holidayRepository.findAllActive().stream()
            .filter(h -> {
                if (h.getStartDateTime() == null || h.getEndDateTime() == null) {
                    return false;
                }
                LocalDateTime start = h.getStartDateTime();
                LocalDateTime end = h.getEndDateTime();
                LocalDateTime todayStart = today.atStartOfDay();
                LocalDateTime todayEnd = today.atTime(23, 59, 59);
                
                // Check if holiday overlaps with today
                return !start.isAfter(todayEnd) && !end.isBefore(todayStart);
            })
            .toList();

        Set<String> doctorsOnHolidayIds = new HashSet<>();
        for (Holiday holiday : holidaysToday) {
            doctorsOnHolidayIds.add(holiday.getUserId());
        }

        // Count active doctors: working today AND not on holiday
        long activeCount = allDoctors.stream()
            .filter(doctor -> {
                boolean isWorking = workingDoctorIds.contains(doctor.getId());
                boolean isOnHoliday = doctorsOnHolidayIds.contains(doctor.getId());
                return isWorking && !isOnHoliday;
            })
            .count();

        return activeCount;
    }

    /**
     * Get count of doctors on holiday today
     */
    private Long getDoctorsOnHolidayCount(String dayName, LocalDate today) {
        // Get doctors working today
        List<DoctorsWH> workingDoctors = doctorsWHRepository.findDoctorsWorkingOnDay(dayName);
        Set<String> workingDoctorIds = new HashSet<>();
        for (DoctorsWH wh : workingDoctors) {
            if (wh.getIsDeleted() == null || wh.getIsDeleted() == 0) {
                workingDoctorIds.add(wh.getUserId());
            }
        }

        // Get doctors on holiday today
        List<Holiday> holidaysToday = holidayRepository.findAllActive().stream()
            .filter(h -> {
                if (h.getStartDateTime() == null || h.getEndDateTime() == null) {
                    return false;
                }
                LocalDateTime start = h.getStartDateTime();
                LocalDateTime end = h.getEndDateTime();
                LocalDateTime todayStart = today.atStartOfDay();
                LocalDateTime todayEnd = today.atTime(23, 59, 59);
                
                // Check if holiday overlaps with today
                return !start.isAfter(todayEnd) && !end.isBefore(todayStart);
            })
            .toList();

        Set<String> doctorsOnHolidayIds = new HashSet<>();
        for (Holiday holiday : holidaysToday) {
            // Only count if doctor is supposed to work today
            if (workingDoctorIds.contains(holiday.getUserId())) {
                doctorsOnHolidayIds.add(holiday.getUserId());
            }
        }

        return (long) doctorsOnHolidayIds.size();
    }

    /**
     * Convert DayOfWeek to day name string
     */
    private String getDayName(DayOfWeek dayOfWeek) {
        switch (dayOfWeek) {
            case MONDAY: return "monday";
            case TUESDAY: return "tuesday";
            case WEDNESDAY: return "wednesday";
            case THURSDAY: return "thursday";
            case FRIDAY: return "friday";
            case SATURDAY: return "saturday";
            case SUNDAY: return "sunday";
            default: return "monday";
        }
    }

    /**
     * DTO for daily statistics
     */
    public static class DailyStatistics {
        private int totalDoctors;
        private int activeDoctors;
        private int doctorsOnHoliday;
        private int totalBookings;
        private int completedBookings;
        private int pendingBookings;
        private long totalRevenue;
        private long cashRevenue;
        private long electronicRevenue;

        public DailyStatistics(int totalDoctors, int activeDoctors, int doctorsOnHoliday,
                              int totalBookings, int completedBookings, int pendingBookings,
                              long totalRevenue, long cashRevenue, long electronicRevenue) {
            this.totalDoctors = totalDoctors;
            this.activeDoctors = activeDoctors;
            this.doctorsOnHoliday = doctorsOnHoliday;
            this.totalBookings = totalBookings;
            this.completedBookings = completedBookings;
            this.pendingBookings = pendingBookings;
            this.totalRevenue = totalRevenue;
            this.cashRevenue = cashRevenue;
            this.electronicRevenue = electronicRevenue;
        }

        public int getTotalDoctors() { return totalDoctors; }
        public void setTotalDoctors(int totalDoctors) { this.totalDoctors = totalDoctors; }

        public int getActiveDoctors() { return activeDoctors; }
        public void setActiveDoctors(int activeDoctors) { this.activeDoctors = activeDoctors; }

        public int getDoctorsOnHoliday() { return doctorsOnHoliday; }
        public void setDoctorsOnHoliday(int doctorsOnHoliday) { this.doctorsOnHoliday = doctorsOnHoliday; }

        public int getTotalBookings() { return totalBookings; }
        public void setTotalBookings(int totalBookings) { this.totalBookings = totalBookings; }

        public int getCompletedBookings() { return completedBookings; }
        public void setCompletedBookings(int completedBookings) { this.completedBookings = completedBookings; }

        public int getPendingBookings() { return pendingBookings; }
        public void setPendingBookings(int pendingBookings) { this.pendingBookings = pendingBookings; }

        public long getTotalRevenue() { return totalRevenue; }
        public void setTotalRevenue(long totalRevenue) { this.totalRevenue = totalRevenue; }

        public long getCashRevenue() { return cashRevenue; }
        public void setCashRevenue(long cashRevenue) { this.cashRevenue = cashRevenue; }

        public long getElectronicRevenue() { return electronicRevenue; }
        public void setElectronicRevenue(long electronicRevenue) { this.electronicRevenue = electronicRevenue; }
    }
}

