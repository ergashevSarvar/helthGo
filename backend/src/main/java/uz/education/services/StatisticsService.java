package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import uz.education.entity.Booking;
import uz.education.entity.DoctorsWH;
import uz.education.entity.Holiday;
import uz.education.entity.User;
import uz.education.entity.TopCategory;
import uz.education.entity.Category;
import uz.education.entity.LowCategory;
import uz.education.repository.BookingRepository;
import uz.education.repository.DoctorsWHRepository;
import uz.education.repository.HolidayRepository;
import uz.education.repository.UserRepository;
import uz.education.repository.TopCategoryRepository;
import uz.education.repository.CategoryRepository;
import uz.education.repository.LowCategoryRepository;
import uz.education.repository.MedicalReportRepository;
import uz.education.entity.MedicalReport;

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

    @Autowired
    private TopCategoryRepository topCategoryRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private LowCategoryRepository lowCategoryRepository;

    @Autowired
    private MedicalReportRepository medicalReportRepository;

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
            if (wh.getIsDeleted() == 0) {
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
            if (wh.getIsDeleted() == 0) {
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
     * Get general statistics for reports page
     * All statistics are calculated for all time (isDeleted = 0)
     */
    public GeneralStatistics getGeneralStatistics() {
        // Get all paid bookings (statusPayment = 1, isDeleted = 0)
        List<Booking> allPaidBookings = bookingRepository.findAllPaidBookings();

        // Total revenue (sum of all paid bookings)
        long totalRevenue = allPaidBookings.stream()
            .mapToLong(b -> b.getPrice() != null ? b.getPrice() : 0L)
            .sum();

        // Cash revenue (paymmentType = 'cash')
        long cashRevenue = allPaidBookings.stream()
            .filter(b -> {
                String paymmentType = b.getPaymmentType() != null ? b.getPaymmentType().toLowerCase() : "";
                return "cash".equals(paymmentType);
            })
            .mapToLong(b -> b.getPrice() != null ? b.getPrice() : 0L)
            .sum();

        // Electronic revenue (paymmentType = 'card' or 'payme')
        long electronicRevenue = allPaidBookings.stream()
            .filter(b -> {
                String paymmentType = b.getPaymmentType() != null ? b.getPaymmentType().toLowerCase() : "";
                return "card".equals(paymmentType) || "payme".equals(paymmentType);
            })
            .mapToLong(b -> b.getPrice() != null ? b.getPrice() : 0L)
            .sum();

        // Completed services (status = 1, isDeleted = 0)
        List<Booking> allBookings = bookingRepository.findAllActive();
        long completedServices = allBookings.stream()
            .filter(b -> b.getStatus() != null && b.getStatus() == 1)
            .count();

        // Cancelled bookings (status = 2, isDeleted = 0)
        long cancelledBookings = allBookings.stream()
            .filter(b -> b.getStatus() != null && b.getStatus() == 2)
            .count();

        // Total bookings (isDeleted = 0)
        long totalBookings = allBookings.size();

        // Total doctors (userType = 'doctor', isDeleted = 0)
        Long totalDoctors = userRepository.countAllDoctors();
        if (totalDoctors == null) totalDoctors = 0L;

        // Top categories count (isDeleted = 0)
        List<TopCategory> topCategories = topCategoryRepository.findAll();
        long topCategoriesCount = topCategories.size();

        // Categories count (isDeleted = 0)
        List<Category> categories = categoryRepository.findAllActive();
        long categoriesCount = categories.size();

        // Low categories count (isDeleted = 0)
        List<LowCategory> lowCategories = lowCategoryRepository.findAllActive();
        long lowCategoriesCount = lowCategories.size();

        // Total holidays (isDeleted = 0)
        List<Holiday> holidays = holidayRepository.findAllActive();
        long totalHolidays = holidays.size();

        // Total medical reports (isDeleted = 0)
        List<MedicalReport> medicalReports = medicalReportRepository.findAll().stream()
            .filter(mr -> mr.getIsDeleted() == 0)
            .toList();
        long totalMedicalReports = medicalReports.size();

        return new GeneralStatistics(
            totalRevenue,
            cashRevenue,
            electronicRevenue,
            completedServices,
            totalDoctors.intValue(),
            topCategoriesCount,
            categoriesCount,
            lowCategoriesCount,
            cancelledBookings,
            totalBookings,
            totalHolidays,
            totalMedicalReports
        );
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

    /**
     * DTO for general statistics
     */
    public static class GeneralStatistics {
        private long totalRevenue;
        private long cashRevenue;
        private long electronicRevenue;
        private long completedServices;
        private int totalDoctors;
        private long topCategories;
        private long categories;
        private long lowCategories;
        private long cancelledBookings;
        private long totalBookings;
        private long totalHolidays;
        private long totalMedicalReports;

        public GeneralStatistics(long totalRevenue, long cashRevenue, long electronicRevenue,
                               long completedServices, int totalDoctors, long topCategories,
                               long categories, long lowCategories, long cancelledBookings,
                               long totalBookings, long totalHolidays, long totalMedicalReports) {
            this.totalRevenue = totalRevenue;
            this.cashRevenue = cashRevenue;
            this.electronicRevenue = electronicRevenue;
            this.completedServices = completedServices;
            this.totalDoctors = totalDoctors;
            this.topCategories = topCategories;
            this.categories = categories;
            this.lowCategories = lowCategories;
            this.cancelledBookings = cancelledBookings;
            this.totalBookings = totalBookings;
            this.totalHolidays = totalHolidays;
            this.totalMedicalReports = totalMedicalReports;
        }

        public long getTotalRevenue() { return totalRevenue; }
        public void setTotalRevenue(long totalRevenue) { this.totalRevenue = totalRevenue; }

        public long getCashRevenue() { return cashRevenue; }
        public void setCashRevenue(long cashRevenue) { this.cashRevenue = cashRevenue; }

        public long getElectronicRevenue() { return electronicRevenue; }
        public void setElectronicRevenue(long electronicRevenue) { this.electronicRevenue = electronicRevenue; }

        public long getCompletedServices() { return completedServices; }
        public void setCompletedServices(long completedServices) { this.completedServices = completedServices; }

        public int getTotalDoctors() { return totalDoctors; }
        public void setTotalDoctors(int totalDoctors) { this.totalDoctors = totalDoctors; }

        public long getTopCategories() { return topCategories; }
        public void setTopCategories(long topCategories) { this.topCategories = topCategories; }

        public long getCategories() { return categories; }
        public void setCategories(long categories) { this.categories = categories; }

        public long getLowCategories() { return lowCategories; }
        public void setLowCategories(long lowCategories) { this.lowCategories = lowCategories; }

        public long getCancelledBookings() { return cancelledBookings; }
        public void setCancelledBookings(long cancelledBookings) { this.cancelledBookings = cancelledBookings; }

        public long getTotalBookings() { return totalBookings; }
        public void setTotalBookings(long totalBookings) { this.totalBookings = totalBookings; }

        public long getTotalHolidays() { return totalHolidays; }
        public void setTotalHolidays(long totalHolidays) { this.totalHolidays = totalHolidays; }

        public long getTotalMedicalReports() { return totalMedicalReports; }
        public void setTotalMedicalReports(long totalMedicalReports) { this.totalMedicalReports = totalMedicalReports; }
    }
}

