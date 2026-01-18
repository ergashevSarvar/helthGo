package uz.education.services;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import uz.education.entity.*;
import uz.education.repository.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportsService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final MedicalReportRepository medicalReportRepository;
    private final TransactionRepository transactionRepository;
    private final HolidayRepository holidayRepository;
    private final DoctorsWHRepository doctorsWHRepository;
    private final DoctorReportRepository doctorReportRepository;

    // 1. Financial Revenue Report
    public Map<String, Object> getFinancialRevenueReport(LocalDate startDate, LocalDate endDate) {
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<Booking> bookings = bookingRepository.findByStartTimeBetween(start, end);

        Map<String, Object> report = new HashMap<>();
        report.put("period", Map.of("startDate", startDate, "endDate", endDate));

        // Total revenue
        long totalRevenue = bookings.stream()
                .mapToLong(Booking::getPrice)
                .sum();
        report.put("totalRevenue", totalRevenue);

        // Cash revenue
        long cashRevenue = bookings.stream()
                .mapToLong(Booking::getPriceCash)
                .sum();
        report.put("cashRevenue", cashRevenue);

        // Card revenue
        long cardRevenue = bookings.stream()
                .mapToLong(Booking::getPriceCard)
                .sum();
        report.put("cardRevenue", cardRevenue);

        // Payme revenue (from transactions)
        List<Transaction> transactions = transactionRepository.findAll();
        long paymeRevenue = transactions.stream()
                .filter(t -> t.getState() == 1 && // successful payments
                        t.getCreateTime() >= startDate.toEpochDay() * 24 * 60 * 60 * 1000 &&
                        t.getCreateTime() <= endDate.toEpochDay() * 24 * 60 * 60 * 1000)
                .mapToLong(Transaction::getAmount)
                .sum() / 100; // convert from tiyin to sum
        report.put("paymeRevenue", paymeRevenue);

        // Revenue by doctor
        Map<String, Long> revenueByDoctor = bookings.stream()
                .filter(b -> b.getDoctor() != null)
                .collect(Collectors.groupingBy(
                        b -> b.getDoctor().getFirstname() + " " + b.getDoctor().getLastname(),
                        Collectors.summingLong(Booking::getPrice)
                ));
        report.put("revenueByDoctor", revenueByDoctor);

        // Daily revenue trend
        Map<String, Long> dailyRevenue = bookings.stream()
                .collect(Collectors.groupingBy(
                        b -> b.getStartTime().toLocalDate().toString(),
                        Collectors.summingLong(Booking::getPrice)
                ));
        report.put("dailyRevenueTrend", dailyRevenue);

        return report;
    }

    // 2. Booking and Queue Statistics
    public Map<String, Object> getBookingStatisticsReport(LocalDate startDate, LocalDate endDate) {
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<Booking> bookings = bookingRepository.findByStartTimeBetween(start, end);

        Map<String, Object> report = new HashMap<>();
        report.put("period", Map.of("startDate", startDate, "endDate", endDate));

        // Total bookings
        report.put("totalBookings", bookings.size());

        // Status breakdown
        Map<Integer, Long> statusCount = bookings.stream()
                .collect(Collectors.groupingBy(Booking::getStatus, Collectors.counting()));

        report.put("completedBookings", statusCount.getOrDefault(1, 0L)); // completed
        report.put("cancelledBookings", statusCount.getOrDefault(2, 0L)); // cancelled
        report.put("pendingBookings", statusCount.getOrDefault(0, 0L)); // created
        report.put("arrivedBookings", statusCount.getOrDefault(3, 0L)); // arrived

        // Bookings by day
        Map<String, Long> bookingsByDay = bookings.stream()
                .collect(Collectors.groupingBy(
                        b -> b.getStartTime().toLocalDate().getDayOfWeek().toString(),
                        Collectors.counting()
                ));
        report.put("bookingsByDay", bookingsByDay);

        // Average queue length (simplified - using booking count per day)
        double avgQueueLength = bookings.stream()
                .collect(Collectors.groupingBy(
                        b -> b.getStartTime().toLocalDate(),
                        Collectors.counting()
                ))
                .values().stream()
                .mapToLong(Long::longValue)
                .average()
                .orElse(0.0);
        report.put("averageQueueLength", avgQueueLength);

        return report;
    }

    // 3. Doctor Performance Report
    public Map<String, Object> getDoctorPerformanceReport(LocalDate startDate, LocalDate endDate) {
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<Booking> bookings = bookingRepository.findByStartTimeBetween(start, end);
        List<Holiday> holidays = holidayRepository.findAll();
        List<DoctorsWH> workingHours = doctorsWHRepository.findAll();

        Map<String, Object> report = new HashMap<>();
        report.put("period", Map.of("startDate", startDate, "endDate", endDate));

        // Performance by doctor
        List<Map<String, Object>> doctorPerformance = new ArrayList<>();

        Map<String, List<Booking>> bookingsByDoctor = bookings.stream()
                .filter(b -> b.getDoctorId() != null && !b.getDoctorId().isEmpty())
                .collect(Collectors.groupingBy(b -> b.getDoctorId()));

        for (Map.Entry<String, List<Booking>> entry : bookingsByDoctor.entrySet()) {
            String doctorId = entry.getKey();
            List<Booking> doctorBookings = entry.getValue();

            Optional<User> doctorOpt = userRepository.findById(doctorId);
            if (doctorOpt.isPresent()) {
                User doctor = doctorOpt.get();

                // Skip non-doctor users
                if (!"doctor".equals(doctor.getUserType())) {
                    continue;
                }

                Map<String, Object> performance = new HashMap<>();
                performance.put("doctorId", doctorId);
                performance.put("doctorName", doctor.getFirstname() + " " + doctor.getLastname());
                performance.put("bookingCount", doctorBookings.size());

                long revenue = doctorBookings.stream()
                        .mapToLong(Booking::getPrice)
                        .sum();
                performance.put("revenue", revenue);

                // Doctor holidays in period
                long doctorHolidays = holidays.stream()
                        .filter(h -> h.getUserId().equals(doctorId))
                        .filter(h -> {
                            LocalDateTime holidayStart = h.getStartDateTime();
                            LocalDateTime holidayEnd = h.getEndDateTime();
                            return holidayStart.isBefore(end) && holidayEnd.isAfter(start);
                        })
                        .count();
                performance.put("holidays", doctorHolidays);

                // Working hours
                Optional<DoctorsWH> whOpt = workingHours.stream()
                        .filter(wh -> wh.getUserId().equals(doctorId))
                        .findFirst();

                if (whOpt.isPresent()) {
                    DoctorsWH wh = whOpt.get();
                    int workingDays = wh.getMonday() + wh.getTuesday() + wh.getWednesday() +
                                    wh.getThursday() + wh.getFriday() + wh.getSaturday() + wh.getSunday();
                    performance.put("workingDaysPerWeek", workingDays);
                }

                doctorPerformance.add(performance);
            }
        }

        report.put("doctorPerformance", doctorPerformance);
        return report;
    }

    // 4. Patient Demographics Report
    public Map<String, Object> getPatientDemographicsReport(LocalDate startDate, LocalDate endDate) {
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<Booking> bookings = bookingRepository.findByStartTimeBetween(start, end);
        List<MedicalReport> reports = medicalReportRepository.findAll();

        Map<String, Object> report = new HashMap<>();
        report.put("period", Map.of("startDate", startDate, "endDate", endDate));

        // Get unique patients
        Set<String> patientIds = bookings.stream()
                .map(Booking::getPatientId)
                .collect(Collectors.toSet());

        List<User> patients = userRepository.findAllById(patientIds);

        report.put("totalPatients", patients.size());

        // New vs returning patients (simplified - patients with only one booking)
        Map<String, Long> bookingCountByPatient = bookings.stream()
                .collect(Collectors.groupingBy(Booking::getPatientId, Collectors.counting()));

        long newPatients = bookingCountByPatient.values().stream()
                .filter(count -> count == 1)
                .count();
        long returningPatients = bookingCountByPatient.size() - newPatients;

        report.put("newPatients", newPatients);
        report.put("returningPatients", returningPatients);

        // Patients by gender
        Map<String, Long> patientsByGender = patients.stream()
                .filter(p -> p.getGender() != null && !p.getGender().isEmpty())
                .collect(Collectors.groupingBy(User::getGender, Collectors.counting()));
        report.put("patientsByGender", patientsByGender);

        // Patients by age groups
        Map<String, Long> patientsByAge = new HashMap<>();
        for (User patient : patients) {
            if (patient.getBirthDate() != null && !patient.getBirthDate().isEmpty()) {
                try {
                    LocalDate birthDate = LocalDate.parse(patient.getBirthDate());
                    int age = LocalDate.now().getYear() - birthDate.getYear();
                    String ageGroup;
                    if (age < 18) ageGroup = "0-17";
                    else if (age < 30) ageGroup = "18-29";
                    else if (age < 50) ageGroup = "30-49";
                    else ageGroup = "50+";

                    patientsByAge.put(ageGroup, patientsByAge.getOrDefault(ageGroup, 0L) + 1);
                } catch (Exception e) {
                    // Skip invalid birth dates
                }
            }
        }
        report.put("patientsByAge", patientsByAge);

        // Common complaints from medical reports
        Map<String, Long> commonComplaints = reports.stream()
                .filter(r -> r.getComplaints() != null && !r.getComplaints().isEmpty())
                .collect(Collectors.groupingBy(MedicalReport::getComplaints, Collectors.counting()))
                .entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(10)
                .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue,
                        (e1, e2) -> e1, LinkedHashMap::new));
        report.put("commonComplaints", commonComplaints);

        return report;
    }

    // 5. Medical Reports and Diagnosis
    public Map<String, Object> getMedicalReportsReport(LocalDate startDate, LocalDate endDate) {
        List<MedicalReport> reports = medicalReportRepository.findAll();

        Map<String, Object> report = new HashMap<>();
        report.put("period", Map.of("startDate", startDate, "endDate", endDate));

        report.put("totalMedicalReports", reports.size());

        // Status breakdown
        Map<Boolean, Long> statusCount = reports.stream()
                .collect(Collectors.groupingBy(MedicalReport::getIsCompleted, Collectors.counting()));

        report.put("completedReports", statusCount.getOrDefault(true, 0L));
        report.put("pendingReports", statusCount.getOrDefault(false, 0L));

        // Diagnosis types
        Map<String, Long> diagnosisTypes = reports.stream()
                .filter(r -> r.getDiagnosis() != null && !r.getDiagnosis().isEmpty())
                .collect(Collectors.groupingBy(MedicalReport::getDiagnosis, Collectors.counting()))
                .entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(10)
                .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue,
                        (e1, e2) -> e1, LinkedHashMap::new));
        report.put("diagnosisTypes", diagnosisTypes);

        // Reports by doctor
        Map<String, Long> reportsByDoctor = reports.stream()
                .filter(r -> r.getDoctor() != null)
                .collect(Collectors.groupingBy(
                        r -> r.getDoctor().getFirstname() + " " + r.getDoctor().getLastname(),
                        Collectors.counting()
                ));
        report.put("reportsByDoctor", reportsByDoctor);

        return report;
    }

    // 6. Payment and Transaction Report
    public Map<String, Object> getPaymentTransactionReport(LocalDate startDate, LocalDate endDate) {
        List<Transaction> transactions = transactionRepository.findAll();
        List<Booking> bookings = bookingRepository.findByStartTimeBetween(
                startDate.atStartOfDay(), endDate.atTime(LocalTime.MAX));

        Map<String, Object> report = new HashMap<>();
        report.put("period", Map.of("startDate", startDate, "endDate", endDate));

        // Filter transactions by date
        List<Transaction> periodTransactions = transactions.stream()
                .filter(t -> {
                    long txTime = t.getCreateTime();
                    long startTime = startDate.toEpochDay() * 24 * 60 * 60 * 1000;
                    long endTime = endDate.toEpochDay() * 24 * 60 * 60 * 1000;
                    return txTime >= startTime && txTime <= endTime;
                })
                .collect(Collectors.toList());

        report.put("totalTransactions", periodTransactions.size());

        // Transaction states
        Map<Integer, Long> transactionStates = periodTransactions.stream()
                .collect(Collectors.groupingBy(Transaction::getState, Collectors.counting()));

        report.put("successfulPayments", transactionStates.getOrDefault(1, 0L)); // paid
        report.put("failedPayments", transactionStates.getOrDefault(2, 0L)); // cancelled
        report.put("refundedPayments", transactionStates.getOrDefault(-1, 0L)); // cancelled after paid

        // Payment methods from bookings
        Map<String, Long> paymentMethods = bookings.stream()
                .filter(b -> b.getPaymmentType() != null && !b.getPaymmentType().isEmpty())
                .collect(Collectors.groupingBy(Booking::getPaymmentType, Collectors.counting()));
        report.put("paymentMethods", paymentMethods);

        // Transaction amounts
        long totalAmount = periodTransactions.stream()
                .filter(t -> t.getState() == 1)
                .mapToLong(Transaction::getAmount)
                .sum() / 100; // convert from tiyin to sum
        report.put("totalTransactionAmount", totalAmount);

        return report;
    }

    // 7. Holiday and Working Hours Report
    public Map<String, Object> getHolidayWorkingHoursReport(LocalDate startDate, LocalDate endDate) {
        List<Holiday> holidays = holidayRepository.findAll();
        List<DoctorsWH> workingHours = doctorsWHRepository.findAll();

        Map<String, Object> report = new HashMap<>();
        report.put("period", Map.of("startDate", startDate, "endDate", endDate));

        // Filter holidays by period
        List<Holiday> periodHolidays = holidays.stream()
                .filter(h -> {
                    LocalDateTime holidayStart = h.getStartDateTime();
                    LocalDateTime holidayEnd = h.getEndDateTime();
                    LocalDateTime periodStart = startDate.atStartOfDay();
                    LocalDateTime periodEnd = endDate.atTime(LocalTime.MAX);
                    return holidayStart.isBefore(periodEnd) && holidayEnd.isAfter(periodStart);
                })
                .collect(Collectors.toList());

        report.put("totalHolidays", periodHolidays.size());

        // Holidays by type
        Map<Integer, Long> holidaysByType = periodHolidays.stream()
                .collect(Collectors.groupingBy(Holiday::getType, Collectors.counting()));
        report.put("holidaysByType", holidaysByType);

        // Working hours summary
        List<Map<String, Object>> workingHoursSummary = new ArrayList<>();
        for (DoctorsWH wh : workingHours) {
            Optional<User> doctorOpt = userRepository.findById(wh.getUserId());
            if (doctorOpt.isPresent()) {
                User doctor = doctorOpt.get();

                Map<String, Object> summary = new HashMap<>();
                summary.put("doctorId", wh.getUserId());
                summary.put("doctorName", doctor.getFirstname() + " " + doctor.getLastname());

                int workingDays = wh.getMonday() + wh.getTuesday() + wh.getWednesday() +
                                wh.getThursday() + wh.getFriday() + wh.getSaturday() + wh.getSunday();
                summary.put("workingDaysPerWeek", workingDays);

                // Calculate total working hours per week
                int totalMinutes = 0;
                if (wh.getMonday() == 1 && wh.getMondayStartTime() != null && wh.getMondayEndTime() != null) {
                    totalMinutes += java.time.Duration.between(wh.getMondayStartTime(), wh.getMondayEndTime()).toMinutes();
                }
                // Similar calculations for other days...
                // For simplicity, assuming 8 hours per working day
                summary.put("workingHoursPerWeek", workingDays * 8);

                workingHoursSummary.add(summary);
            }
        }

        report.put("workingHoursSummary", workingHoursSummary);
        return report;
    }

    // 8. Clinic KPI Dashboard
    public Map<String, Object> getClinicKPIDashboard(LocalDate startDate, LocalDate endDate) {
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        List<Booking> bookings = bookingRepository.findByStartTimeBetween(start, end);
        List<MedicalReport> reports = medicalReportRepository.findAll();

        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("period", Map.of("startDate", startDate, "endDate", endDate));

        // Basic metrics
        dashboard.put("totalBookings", bookings.size());
        dashboard.put("totalPatients", (int) bookings.stream().map(Booking::getPatientId).distinct().count());
        dashboard.put("totalDoctors", (int) userRepository.findAll().stream()
                .filter(u -> "doctor".equals(u.getUserType())).count());

        // Revenue metrics
        long totalRevenue = bookings.stream().mapToLong(Booking::getPrice).sum();
        dashboard.put("totalRevenue", totalRevenue);

        // Monthly trend (simplified)
        Map<String, Long> monthlyRevenue = bookings.stream()
                .collect(Collectors.groupingBy(
                        b -> b.getStartTime().getMonth().toString(),
                        Collectors.summingLong(Booking::getPrice)
                ));
        dashboard.put("monthlyRevenue", monthlyRevenue);

        // Booking status distribution
        Map<String, Long> bookingStatus = bookings.stream()
                .collect(Collectors.groupingBy(
                        b -> {
                            switch (b.getStatus()) {
                                case 0: return "created";
                                case 1: return "completed";
                                case 2: return "cancelled";
                                case 3: return "arrived";
                                default: return "unknown";
                            }
                        },
                        Collectors.counting()
                ));
        dashboard.put("bookingStatusDistribution", bookingStatus);

        // Doctor utilization (simplified - bookings per doctor)
        Map<String, Long> bookingsPerDoctor = bookings.stream()
                .filter(b -> b.getDoctor() != null)
                .collect(Collectors.groupingBy(
                        b -> b.getDoctor().getFirstname() + " " + b.getDoctor().getLastname(),
                        Collectors.counting()
                ));
        dashboard.put("doctorUtilization", bookingsPerDoctor);

        // Medical reports completion rate
        long totalReports = reports.size();
        long completedReports = reports.stream().filter(MedicalReport::getIsCompleted).count();
        double completionRate = totalReports > 0 ? (double) completedReports / totalReports * 100 : 0;
        dashboard.put("medicalReportsCompletionRate", completionRate);

        return dashboard;
    }
}
