package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import uz.education.dto.BookingHistoryDto;
import uz.education.dto.DoctorAvailableTimesResponse;
import java.util.stream.Collectors;
import uz.education.entity.Booking;
import uz.education.entity.BookingHistory;
import uz.education.entity.BookingRescheduleHistory;
import uz.education.entity.BookingServiceItem;
import uz.education.entity.DoctorsWH;
import uz.education.entity.Holiday;
import uz.education.entity.User;
import uz.education.entity.DoctorServices;
import uz.education.entity.DoctorType;
import uz.education.entity.LowCategory;
import uz.education.entity.Category;
import uz.education.entity.TopCategory;
import uz.education.entity.Partner;
import uz.education.entity.OnlineWorkingDay;
import uz.education.entity.DoctorOnlineWorkingDay;
import uz.education.repository.BookingRepository;
import uz.education.repository.BookingHistoryRepository;
import uz.education.repository.BookingRescheduleHistoryRepository;
import uz.education.repository.BookingServiceItemRepository;
import uz.education.repository.DoctorsWHRepository;
import uz.education.repository.DoctorServicesRepository;
import uz.education.repository.OnlineWorkingDayRepository;
import uz.education.repository.DoctorOnlineWorkingDayRepository;
import uz.education.repository.UserRepository;
import uz.education.repository.HolidayRepository;
import uz.education.repository.LowCategoryRepository;
import uz.education.repository.TransactionRepository;
import uz.education.entity.Transaction;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.time.Duration;
import java.time.LocalDate;
import java.util.Date;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.DayOfWeek;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.Collections;
import java.util.stream.Collectors;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.transaction.annotation.Transactional;
import uz.education.dto.ChangeBookingPatientRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

@Service
public class BookingService {
    private static final long MAX_CHECK_FILE_SIZE = 5L * 1024L * 1024L;
    private static final String CHECK_UPLOAD_DIR = "src/main/resources/static/check";
    private static final LocalTime ORDER_DAY_RESET_TIME = LocalTime.of(3, 0);

    private static class OrderDayWindow {
        private final LocalDate orderDate;
        private final LocalDateTime start;
        private final LocalDateTime end;

        private OrderDayWindow(LocalDate orderDate, LocalDateTime start, LocalDateTime end) {
            this.orderDate = orderDate;
            this.start = start;
            this.end = end;
        }
    }

    public Map<String, Long> getFutureBookingCounts() {
        LocalDateTime now = LocalDateTime.now();
        List<Object[]> counts = bookingRepository.countFutureBookingsGroupedByDoctor(now);
        Map<String, Long> result = new HashMap<>();
        for (Object[] row : counts) {
            String doctorId = (String) row[0];
            Long count = (Long) row[1];
            result.put(doctorId, count);
        }
        return result;
    }

    /**
     * Operational day for order numbers: from 03:00 to next day 03:00.
     */
    private OrderDayWindow resolveOrderDayWindow(LocalDateTime referenceTime) {
        if (referenceTime == null) {
            referenceTime = LocalDateTime.now();
        }
        LocalDate logicalDate = referenceTime.toLocalDate();
        if (referenceTime.toLocalTime().isBefore(ORDER_DAY_RESET_TIME)) {
            logicalDate = logicalDate.minusDays(1);
        }
        LocalDateTime start = logicalDate.atTime(ORDER_DAY_RESET_TIME);
        LocalDateTime end = start.plusDays(1);
        return new OrderDayWindow(logicalDate, start, end);
    }

    @PersistenceContext
    private EntityManager entityManager;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private BookingHistoryRepository bookingHistoryRepository;
    @Autowired
    private BookingRescheduleHistoryRepository bookingRescheduleHistoryRepository;
    @Autowired
    private BookingServiceItemRepository bookingServiceItemRepository;

    @Autowired
    private DoctorsWHRepository doctorsWHRepository;

    @Autowired
    private HolidayService holidayService;

    @Autowired
    private HolidayRepository holidayRepository;

    @Autowired
    private DoctorServicesRepository doctorServicesRepository;

    @Autowired
    private LowCategoryRepository lowCategoryRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DoctorTypeService doctorTypeService;

    @Autowired
    private LowCategoryService lowCategoryService;

    @Autowired
    private CategoryService categoryService;

    @Autowired
    private TopCategoryService topCategoryService;

    @Autowired
    private PartnerService partnerService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private OnlineWorkingDayRepository onlineWorkingDayRepository;

    @Autowired
    private DoctorOnlineWorkingDayRepository doctorOnlineWorkingDayRepository;

    public List<Booking> getAllBookings() {
        return bookingRepository.findAllActive();
    }

    public List<Booking> getAllBookingsByDateRange(LocalDate startDate, LocalDate endDate, Boolean isDeleted) {
        System.out.println("DEBUG: getAllBookingsByDateRange called. startDate=" + startDate + ", endDate=" + endDate
                + ", isDeleted=" + isDeleted);

        if (Boolean.TRUE.equals(isDeleted)) {
            // Deleted bookings don't have a specific efficient query by start time yet,
            // but we can filter in memory or add another repo method if needed.
            // For now, keep existing behavior for deleted items but filter by startTime in
            // memory if needed.
            List<Booking> deletedBookings = bookingRepository.findAllDeleted();
            if (startDate != null && endDate != null) {
                return deletedBookings.stream()
                        .filter(booking -> {
                            if (booking.getStartTime() != null) {
                                LocalDateTime bookingStart = booking.getStartTime();
                                LocalDateTime startBound = startDate.atTime(3, 0);
                                LocalDateTime endBound = endDate.plusDays(1).atTime(3, 0);
                                return !bookingStart.isBefore(startBound) && !bookingStart.isAfter(endBound); // <=
                                                                                                              // endBound
                            }
                            return false;
                        })
                        .collect(java.util.stream.Collectors.toList());
            }
            return deletedBookings;
        }

        // Active bookings
        if (startDate != null && endDate != null) {
            // Use strict startTime filtering from 03:00 of startDate to 03:00 of endDate +
            // 1 day
            LocalDateTime startDateTime = startDate.atTime(3, 0);
            LocalDateTime endDateTime = endDate.plusDays(1).atTime(3, 0); // exclusive in concept, inclusive in repo
                                                                          // (<=)
            // Repo uses <=, so this includes bookings exactly at 03:00 next day.
            // Acceptable given user request for "03:00 gacha" (until 03:00).

            return bookingRepository.findAllActiveByStartTimeBetween(startDateTime, endDateTime);
        }

        return bookingRepository.findAllActive();
    }

    /**
     * Broadcasts the QR code and patient info for a booking to all connected
     * InfoDisplays
     */
    public void broadcastQRCode(String bookingId, String qrUrl) throws Exception {
        Booking booking = bookingRepository.findActiveById(bookingId).orElse(null);
        if (booking == null) {
            throw new Exception("Booking not found");
        }

        // Fetch related data
        User patient = userRepository.findById(booking.getPatientId()).orElse(null);
        User doctor = userRepository.findById(booking.getDoctorId()).orElse(null);

        if (patient == null || doctor == null) {
            throw new Exception("Patient or Doctor not found");
        }

        Map<String, Object> payload = new HashMap<>();
        Map<String, Object> data = new HashMap<>();

        data.put("id", booking.getId());

        // Format Patient Name (Last First Middle)
        String patientName = patient.getLastname() + " " + patient.getFirstname();
        if (patient.getMiddlename() != null && !patient.getMiddlename().isEmpty()) {
            patientName += " " + patient.getMiddlename();
        }
        data.put("patientName", patientName.trim());

        // Format Doctor Name
        String doctorName = doctor.getLastname() + " " + doctor.getFirstname();
        data.put("doctorName", doctorName.trim());

        data.put("price", booking.getPrice());
        data.put("priceElectron", booking.getPriceElectron() != null ? booking.getPriceElectron() : 0);
        data.put("price_electron", booking.getPriceElectron() != null ? booking.getPriceElectron() : 0);
        data.put("startTime", booking.getStartTime());

        // Generate QR URL (Using a standard format, update if specific format needed)
        // For now using a placeholder format that matches potential payment URLs or
        // just the ID if that's what's used.
        // Based on typical Payme integration:
        // https://checkout.paycom.uz/{base64-encoded-params}
        // But since I don't have the encoder, I'll use a direct link for now:
        data.put("qrUrl", qrUrl != null ? qrUrl : "");

        payload.put("type", "SHOW_BOOKING_QR");
        payload.put("data", data);

        // Broadcast to WebSocket topic
        messagingTemplate.convertAndSend("/topic/display-qr", payload);
    }

    /**
     * Get all bookings filtered by created date (insTime) range
     */
    public List<Booking> getAllBookingsByCreatedDateRange(LocalDate startDate, LocalDate endDate) {
        if (startDate != null && endDate != null) {
            return bookingRepository.findAllActive().stream()
                    .filter(booking -> {
                        // Filter by insTime (created date) only
                        if (booking.getInsTime() != null) {
                            LocalDate insDate = booking.getInsTime().toInstant()
                                    .atZone(java.time.ZoneId.systemDefault())
                                    .toLocalDate();
                            return !insDate.isBefore(startDate) && !insDate.isAfter(endDate);
                        }
                        return false;
                    })
                    .toList();
        }
        return bookingRepository.findAllActive();
    }

    /**
     * Get ALL bookings (including deleted) filtered by insTime range.
     * Returns raw entities without transformation.
     */
    public List<Booking> getRawBookingsByDateRange(Date startDate, Date endDate) {
        if (startDate != null && endDate != null) {
            return bookingRepository.findAllByInsTimeBetween(startDate, endDate);
        }
        return new ArrayList<>();
    }

    /**
     * Get all bookings with multiple filters (doctorId, status, statusPayment,
     * dateFrom, dateTo, searchText)
     * dateFrom and dateTo filter by startTime in operational-day window:
     * [dateFrom 03:00, (dateTo + 1 day) 03:00)
     * Returns enhanced booking data with patient, doctor, categories, and partner
     * information
     */
    public List<Map<String, Object>> getAllBookingsWithFilters(String doctorId, Integer status,
            java.util.List<Integer> statuses, Integer statusPayment,
            LocalDate dateFrom, LocalDate dateTo, String searchText,
            Long topCategoryId, Long categoryId, Long lowCategoryId, String partnerId, String patientId,
            Boolean isDeleted) {
        List<Booking> bookings;

        if (Boolean.TRUE.equals(isDeleted)) {
            bookings = bookingRepository.findAllDeleted();
        } else {
            System.out.println("DEBUG: getAllBookingsWithFilters params: doctorId=" + doctorId +
                    ", status=" + status + ", statuses=" + statuses +
                    ", statusPayment=" + statusPayment + ", dateFrom=" + dateFrom +
                    ", dateTo=" + dateTo + ", topCat=" + topCategoryId + ", cat=" + categoryId +
                    ", lowCat=" + lowCategoryId + ", partner=" + partnerId + ", patient=" + patientId);

            if (dateFrom != null && dateTo != null) {
                // Filter by startTime in operational-day window: [dateFrom 03:00, (dateTo + 1
                // day) 03:00)
                LocalDateTime startBoundary = dateFrom.atTime(3, 0);
                LocalDateTime endBoundaryExclusive = dateTo.plusDays(1).atTime(3, 0);

                System.out.println(
                        "DEBUG: getAllBookingsWithFilters DB Query. Start: " + startBoundary + ", End (Exclusive): "
                                + endBoundaryExclusive);
                bookings = bookingRepository.findAllActiveByStartTimeRange(startBoundary, endBoundaryExclusive);
                System.out.println("DEBUG: DB Query returned " + bookings.size() + " bookings.");
            } else {
                bookings = bookingRepository.findAllActive();
            }
        }

        List<Map<String, Object>> result = bookings.stream().filter(booking -> {
            // Filter by doctorId
            if (doctorId != null && !doctorId.trim().isEmpty()) {
                String bookingDoctorId = booking.getDoctorId();
                if (bookingDoctorId == null || !bookingDoctorId.equals(doctorId)) {
                    System.out.println("DEBUG: Filter excluded booking " + booking.getId()
                            + " - Doctor Mismatch: expected " + doctorId + ", got " + bookingDoctorId);
                    return false;
                }
            }

            // Filter by status (multiple statuses for reports: e.g. 1=completed, 3=arrived)
            if (statuses != null && !statuses.isEmpty()) {
                Integer bookingStatus = booking.getStatus();
                if (bookingStatus == null || !statuses.contains(bookingStatus)) {
                    System.out.println("DEBUG: Filter excluded booking " + booking.getId()
                            + " - StatusES Mismatch: expected in " + statuses + ", got " + bookingStatus);
                    return false;
                }
            }

            // Filter by single status if "statuses" list is empty
            if ((statuses == null || statuses.isEmpty()) && status != null) {
                Integer bookingStatus = booking.getStatus();
                if (bookingStatus == null || !bookingStatus.equals(status)) {
                    System.out.println("DEBUG: Filter excluded booking " + booking.getId()
                            + " - Status Mismatch: expected " + status + ", got " + bookingStatus);
                    return false;
                }
            }

            // Filter by payment status
            if (statusPayment != null && statusPayment != -1) { // -1 usually means "all"
                Integer bookingPaymentStatus = booking.getStatusPayment();
                if (bookingPaymentStatus == null || !bookingPaymentStatus.equals(statusPayment)) {
                    System.out.println("DEBUG: Filter excluded booking " + booking.getId()
                            + " - PaymentStatus Mismatch: expected " + statusPayment + ", got " + bookingPaymentStatus);
                    return false;
                }
            }

            // Filter by topCategoryId (if provided)
            if (topCategoryId != null) {
                // We need to check service items or the main category if stored in booking
                // Booking has topCategoryId field
                Long bookingTopCat = booking.getTopCategoryId();
                if (bookingTopCat == null || !bookingTopCat.equals(topCategoryId)) {
                    // Check if ANY service item has this top category (if booking topCat is
                    // null/different but maybe mixed?)
                    // For now, assume booking.topCategoryId is the source of truth for the primary
                    // category
                    System.out.println("DEBUG: Filter excluded booking " + booking.getId()
                            + " - TopCategory Mismatch: expected " + topCategoryId + ", got " + bookingTopCat);
                    return false;
                }
            }

            // Filter by categoryId
            if (categoryId != null) {
                Long bookingCat = booking.getCategoryId();
                if (bookingCat == null || !bookingCat.equals(categoryId)) {
                    System.out.println("DEBUG: Filter excluded booking " + booking.getId()
                            + " - Category Mismatch: expected " + categoryId + ", got " + bookingCat);
                    return false;
                }
            }

            // Filter by lowCategoryId
            if (lowCategoryId != null) {
                Long bookingLowCat = booking.getLowCategoryId();
                // If filtering by lowCategory, we must match it
                if (bookingLowCat == null || !bookingLowCat.equals(lowCategoryId)) {
                    // Check service items? Usually booking has the main lowCategory
                    System.out.println("DEBUG: Filter excluded booking " + booking.getId()
                            + " - LowCategory Mismatch: expected " + lowCategoryId + ", got " + bookingLowCat);
                    return false;
                }
            }

            // Filter by Partner
            if (partnerId != null && !partnerId.trim().isEmpty()) {
                String bookingPartner = booking.getPartnerId();
                if (bookingPartner == null || !bookingPartner.equals(partnerId)) {
                    System.out.println("DEBUG: Filter excluded booking " + booking.getId()
                            + " - Partner Mismatch: expected " + partnerId + ", got " + bookingPartner);
                    return false;
                }
            }

            // Filter by Client (Patient)
            if (patientId != null && !patientId.trim().isEmpty()) {
                String bookingPatient = booking.getPatientId();
                if (bookingPatient == null || !bookingPatient.equals(patientId)) {
                    System.out.println("DEBUG: Filter excluded booking " + booking.getId()
                            + " - Patient Mismatch: expected " + patientId + ", got " + bookingPatient);
                    return false;
                }
            }

            // Filter by searchText (patient name, phone, patientId)
            if (searchText != null && !searchText.trim().isEmpty()) {
                String searchLower = searchText.toLowerCase().trim();
                boolean matches = false;

                // Search in patient name
                if (booking.getPatientId() != null) {
                    Optional<User> patientOpt = userRepository.findById(booking.getPatientId());
                    if (patientOpt.isPresent()) {
                        User patient = patientOpt.get();
                        String patientName = (patient.getLastname() + " " +
                                patient.getFirstname() + " " +
                                (patient.getMiddlename() != null ? patient.getMiddlename() : ""))
                                .toLowerCase();
                        String patientPhone = (patient.getPhone() != null ? patient.getPhone()
                                : (patient.getPhone1() != null ? patient.getPhone1() : ""))
                                .toLowerCase();
                        String bookingPatientIdLower = booking.getPatientId().toLowerCase();

                        matches = patientName.contains(searchLower) ||
                                patientPhone.contains(searchLower) ||
                                bookingPatientIdLower.contains(searchLower);
                    }
                }

                if (!matches) {
                    return false;
                }
            }

            return true;
        }).map(this::createEnhancedBookingResponse).collect(Collectors.toList());

        System.out.println("DEBUG: getAllBookingsWithFilters returning " + result.size() + " items.");
        return result;
    }

    public List<Booking> getBookingsByDoctorId(String doctorId, LocalDate dateFrom, LocalDate dateTo,
            Boolean isDeleted) {
        List<Booking> bookings;
        if (Boolean.TRUE.equals(isDeleted)) {
            // Since we don't have findAllDeletedByDoctorId, we filter in memory or add a
            // repo method
            // For now, let's add filtering here to be safe and quick
            bookings = bookingRepository.findAllDeleted().stream()
                    .filter(b -> doctorId.equals(b.getDoctorId()))
                    .collect(Collectors.toList());
        } else if (dateFrom != null && dateTo != null) {
            // Filter by startTime (03:00 to next day 03:00)
            LocalDateTime startBoundary = dateFrom.atTime(3, 0);
            LocalDateTime endBoundaryExclusive = dateTo.plusDays(1).atTime(3, 0);

            bookings = bookingRepository.findByDoctorIdAndStartTimeBetweenOrderByStartTimeDesc(doctorId, startBoundary,
                    endBoundaryExclusive);
        } else {
            bookings = bookingRepository.findByDoctorIdOrderByStartTimeDesc(doctorId);
        }

        // Collect LowCategory IDs
        Set<Long> lowCategoryIds = bookings.stream()
                .map(Booking::getLowCategoryId)
                .filter(id -> id != null)
                .collect(Collectors.toSet());

        // Fetch LowCategories
        Map<Long, LowCategory> lowCategoryMap = new HashMap<>();
        if (!lowCategoryIds.isEmpty()) {
            List<LowCategory> categories = lowCategoryRepository.findAllById(lowCategoryIds);
            for (LowCategory cat : categories) {
                lowCategoryMap.put(cat.getId(), cat);
            }
        }

        // Populate transient fields for patient and service
        for (Booking booking : bookings) {
            if (booking.getPatient() != null) {
                User patient = booking.getPatient();
                String fullName = patient.getLastname() + " " + patient.getFirstname() + " " + patient.getMiddlename();
                booking.setPatientName(fullName.trim());
                booking.setPatientPhone(patient.getPhone());
                if (patient.getBirthDate() != null) {
                    booking.setPatientBirthDate(patient.getBirthDate().toString());
                }
                booking.setPatientGender(patient.getGender());
            }

            // Populate service info
            if (booking.getLowCategoryId() != null) {
                LowCategory cat = lowCategoryMap.get(booking.getLowCategoryId());
                if (cat != null) {
                    booking.setServiceNameUz(cat.getNameUz());
                    booking.setServiceNameRu(cat.getNameRu());
                }
            }
        }

        return bookings;
    }

    public List<Booking> getBookingsByPatientId(String patientId) {
        return bookingRepository.findByPatientId(patientId);
    }

    public List<Map<String, Object>> getEnhancedBookingsByPatientId(String patientId) {
        List<Booking> bookings = bookingRepository.findByPatientIdOrderByStartTime(patientId);
        return bookings.stream()
                .map(this::createEnhancedBookingResponse)
                .collect(Collectors.toList());
    }

    public List<Map<String, Object>> getEnhancedBookingsByDoctorId(String doctorId, LocalDate startDate,
            LocalDate endDate) {
        List<Booking> bookings;
        if (startDate != null && endDate != null) {
            bookings = bookingRepository.findByDoctorIdAndStartTimeBetweenOrderByStartTimeDesc(doctorId,
                    startDate.atStartOfDay(), endDate.atTime(23, 59, 59, 999999999));
        } else {
            bookings = bookingRepository.findByDoctorId(doctorId);
        }

        List<Map<String, Object>> enhancedBookings = new ArrayList<>();

        for (Booking booking : bookings) {
            Map<String, Object> bookingData = createEnhancedBookingResponse(booking);
            enhancedBookings.add(bookingData);
        }

        return enhancedBookings;
    }

    public List<Map<String, Object>> getEnhancedBookingsByDoctorId(String doctorId) {
        return getEnhancedBookingsByDoctorId(doctorId, null, null);
    }

    public Optional<Booking> getBookingById(String id) {
        return bookingRepository.findActiveById(id);
    }

    public Map<String, Object> getEnhancedBookingById(String id) {
        // Trim and validate booking ID
        if (id == null) {
            return null;
        }
        id = id.trim();
        if (id.isEmpty()) {
            return null;
        }

        // Find booking by ID (including deleted ones for QR code scanning and general
        // access)
        Optional<Booking> bookingOpt = bookingRepository.findById(id);
        if (bookingOpt.isPresent()) {
            return createEnhancedBookingResponse(bookingOpt.get());
        }
        return null;
    }

    /**
     * Chek (receipt) uchun barcha ma'lumotlarni bazadan olib qaytaradi: bemor fish,
     * tug'ilgan kun,
     * qabul vaqt, shifokor fish, registrator, xizmatlar va boshqalar.
     */
    public Map<String, Object> getCheckData(String bookingId) {
        if (bookingId == null || bookingId.trim().isEmpty()) {
            return null;
        }
        bookingId = bookingId.trim();
        Map<String, Object> data = getEnhancedBookingById(bookingId);
        if (data == null) {
            return null;
        }
        List<BookingServiceItem> rawItems = bookingServiceItemRepository.findAllByBookingId(bookingId);
        List<Map<String, Object>> enrichedItems = new ArrayList<>();
        for (BookingServiceItem item : rawItems) {
            // Filter out deleted items (inactive services)
            if (item.getIsDeleted() == 1) {
                continue;
            }
            Map<String, Object> m = new HashMap<>();
            m.put("id", item.getId());
            m.put("bookingId", item.getBookingId());
            m.put("doctorId", item.getDoctorId());
            m.put("lowCategoryId", item.getLowCategoryId());
            m.put("price", item.getPrice() != null ? item.getPrice() : 0);
            m.put("startTime", item.getStartTime());
            m.put("partnerId", item.getPartnerId());
            m.put("topCategoryId", item.getTopCategoryId());
            m.put("categoryId", item.getCategoryId());
            Optional<User> doctorOpt = userRepository
                    .findById(item.getDoctorId() != null ? item.getDoctorId().trim() : "");
            if (doctorOpt.isPresent()) {
                User d = doctorOpt.get();
                String fn = d.getFirstname() != null ? d.getFirstname().trim() : "";
                String ln = d.getLastname() != null ? d.getLastname().trim() : "";
                String mn = d.getMiddlename() != null ? d.getMiddlename().trim() : "";
                String fullName = (fn + " " + ln).trim();
                if (!mn.isEmpty()) {
                    fullName = fullName + " " + mn;
                }
                m.put("doctorFullName", fullName.isEmpty() ? "Noma'lum" : fullName);
                String fi = fn.isEmpty() ? "" : fn.substring(0, 1).toUpperCase() + ".";
                String mi = mn.isEmpty() ? "" : mn.substring(0, 1).toUpperCase() + ".";
                String inits = (fi + " " + mi).trim();
                String shortName = inits.isEmpty() ? ln : (ln + " " + inits).trim();
                if (shortName.isEmpty()) {
                    shortName = fn.isEmpty() ? "Noma'lum" : fn;
                }
                m.put("doctorShortName", shortName);
                m.put("room", d.getRoom() != null ? d.getRoom() : "");
            } else {
                m.put("doctorFullName", "Noma'lum");
                m.put("doctorShortName", "Noma'lum");
                m.put("room", "");
            }
            enrichedItems.add(m);
        }
        data.put("serviceItems", enrichedItems);
        return data;
    }

    /**
     * Bemor tarixi: status=1, status_payment=1, start_time &lt; now bo'lgan bronlar
     * va ularning xizmatlari.
     * Har bir xizmat uchun bitta qator: №, Doctor FIO, yaratilgan vaqt, qabul
     * vaqti, xizmat nomi, narx, book_type.
     */
    public Map<String, Object> getPatientHistory(String patientId) {
        Map<String, Object> result = new HashMap<>();
        result.put("patientName", "");
        result.put("rows", new ArrayList<Map<String, Object>>());
        if (patientId == null || patientId.trim().isEmpty()) {
            return result;
        }
        patientId = patientId.trim();
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        List<Booking> bookings = bookingRepository.findCompletedPaidPastByPatientId(patientId, now);
        if (bookings.isEmpty()) {
            return result;
        }
        Optional<User> patientOpt = userRepository.findById(patientId);
        if (patientOpt.isPresent()) {
            User p = patientOpt.get();
            String fn = (p.getFirstname() != null ? p.getFirstname().trim() : "");
            String ln = (p.getLastname() != null ? p.getLastname().trim() : "");
            String mn = (p.getMiddlename() != null ? p.getMiddlename().trim() : "");
            result.put("patientName", (ln + " " + fn + " " + mn).trim());
        }
        Set<String> doctorIds = new HashSet<>();
        Set<Long> lowCategoryIds = new HashSet<>();
        for (Booking b : bookings) {
            if (b.getDoctorId() != null)
                doctorIds.add(b.getDoctorId());
        }
        List<BookingServiceItem> allItems = new ArrayList<>();
        for (Booking b : bookings) {
            List<BookingServiceItem> items = bookingServiceItemRepository.findAllByBookingId(b.getId());
            for (BookingServiceItem item : items) {
                if (item.getLowCategoryId() != null)
                    lowCategoryIds.add(item.getLowCategoryId());
            }
            allItems.addAll(items);
        }
        Map<String, String> doctorFioMap = new HashMap<>();
        for (String did : doctorIds) {
            userRepository.findById(did).ifPresent(d -> {
                String ln = d.getLastname() != null ? d.getLastname().trim() : "";
                String fn = d.getFirstname() != null ? d.getFirstname().trim() : "";
                String mn = d.getMiddlename() != null ? d.getMiddlename().trim() : "";
                doctorFioMap.put(did, (ln + " " + fn + " " + mn).trim());
            });
        }
        Map<Long, LowCategory> lowCatMap = new HashMap<>();
        if (!lowCategoryIds.isEmpty()) {
            for (LowCategory lc : lowCategoryRepository.findAllById(lowCategoryIds)) {
                lowCatMap.put(lc.getId(), lc);
            }
        }
        Map<String, Booking> bookingById = new HashMap<>();
        for (Booking b : bookings) {
            bookingById.put(b.getId(), b);
        }
        List<Map<String, Object>> rows = new ArrayList<>();
        int rowNum = 1;
        for (Booking b : bookings) {
            List<BookingServiceItem> items = bookingServiceItemRepository.findAllByBookingId(b.getId());
            String doctorFio = doctorFioMap.getOrDefault(b.getDoctorId(), "");
            String createdAt = b.getInsTime() != null ? b.getInsTime().toString() : "";
            String startTimeStr = b.getStartTime() != null ? b.getStartTime().toString() : "";
            String bookType = b.getBookType() != null ? b.getBookType() : "";
            for (BookingServiceItem item : items) {
                if (item.getIsDeleted() == 1)
                    continue;
                Map<String, Object> row = new HashMap<>();
                row.put("rowNum", rowNum++);
                row.put("doctorFio", doctorFio);
                row.put("createdAt", createdAt);
                row.put("startTime", startTimeStr);
                LowCategory lc = item.getLowCategoryId() != null ? lowCatMap.get(item.getLowCategoryId()) : null;
                row.put("serviceNameUz", lc != null ? (lc.getNameUz() != null ? lc.getNameUz() : "") : "");
                row.put("serviceNameRu", lc != null ? (lc.getNameRu() != null ? lc.getNameRu() : "") : "");
                row.put("servicePrice", item.getPrice() != null ? item.getPrice() : 0);
                row.put("bookType", bookType);
                rows.add(row);
            }
        }
        result.put("rows", rows);
        return result;
    }

    /**
     * Mark booking as used (status = 3) and return enhanced booking data
     * 
     * @param bookingId The booking ID
     * @return Enhanced booking data with doctor, patient, and category information,
     *         or null if booking not found
     * @throws IllegalStateException with specific error codes:
     *                               "PAYMENT_NOT_PAID" - if statusPayment = 0
     *                               "ALREADY_COMPLETED" - if status = 1
     *                               "ALREADY_CANCELLED" - if status = 2
     *                               "ALREADY_USED" - if status = 3
     */
    @CacheEvict(value = "timeSlots", allEntries = true)
    public Map<String, Object> markBookingAsUsed(String bookingId) {
        // Trim and validate booking ID
        if (bookingId == null) {
            System.out.println("markBookingAsUsed: bookingId is null");
            return null;
        }
        bookingId = bookingId.trim();
        if (bookingId.isEmpty()) {
            System.out.println("markBookingAsUsed: bookingId is empty after trim");
            return null;
        }

        System.out.println("markBookingAsUsed: Searching for booking with ID: [" + bookingId + "] (length: "
                + bookingId.length() + ")");

        // Find booking by ID (including deleted ones for QR code scanning)
        Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
        if (!bookingOpt.isPresent()) {
            // Log for debugging - try to find any booking with similar ID
            System.out.println("Booking not found with ID: [" + bookingId + "]");
            // Try to find with findActiveById as fallback
            Optional<Booking> activeBookingOpt = bookingRepository.findActiveById(bookingId);
            if (activeBookingOpt.isPresent()) {
                System.out.println("Found booking with findActiveById, but it might be deleted");
                bookingOpt = activeBookingOpt;
            } else {
                // Log total bookings count for debugging
                long totalBookings = bookingRepository.count();
                System.out.println("Total bookings in database: " + totalBookings);
                return null; // Booking not found
            }
        }

        Booking booking = bookingOpt.get();

        // 1. Check payment status
        if (booking.getStatusPayment() == null || booking.getStatusPayment() == 0) {
            throw new IllegalStateException("PAYMENT_NOT_PAID"); // Payment not paid
        }

        // 2. Check booking status
        Integer status = booking.getStatus();
        if (status == null) {
            status = 0; // Default to created if null
        }

        // 3. Update status to 4 (Klininkada) if it's currently 0 or 3
        if (status == 0 || status == 3) {
            booking.setStatus(4);

            // Tartib raqam endi faqat Print bosilganda beriladi (assignOrderNumberForPrint)
            booking = bookingRepository.save(booking);
            publishBookingChange("BOOKING_UPDATED", booking.getId());
        }

        // 4. Return booking data even if it was already 4 or 1 (completed),
        // to satisfy "check har doim chiqaverishi kerak"
        return createEnhancedBookingResponse(booking);
    }

    /**
     * Toggle booking arrival status (status = 3 <-> status = 0)
     * 
     * @param bookingId The booking ID
     * @return Enhanced booking data with updated status, or null if booking not
     *         found
     */
    @CacheEvict(value = "timeSlots", allEntries = true)
    public Map<String, Object> toggleBookingArrivalStatus(String bookingId) {
        // Trim and validate booking ID
        if (bookingId == null) {
            return null;
        }
        bookingId = bookingId.trim();
        if (bookingId.isEmpty()) {
            return null;
        }

        // Find booking by ID
        Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
        if (!bookingOpt.isPresent()) {
            return null;
        }

        Booking booking = bookingOpt.get();

        // Toggle status: if status = 3, set to 0; if status = 0, set to 3
        Integer currentStatus = booking.getStatus();
        if (currentStatus == null) {
            currentStatus = 0;
        }

        if (currentStatus == 4 || currentStatus == 0) {
            // Change from created (0) or klininkada (4) to arrived (3)
            // Only if payment is paid
            if (booking.getStatusPayment() == null || booking.getStatusPayment() == 0) {
                throw new IllegalStateException("PAYMENT_NOT_PAID");
            }
            booking.setStatus(3);
            booking.setArrivedTime(LocalDateTime.now());

            // Tartib raqam endi faqat Print bosilganda beriladi
        } else {
            // Other statuses (including 3 - arrived) cannot be toggled back
            throw new IllegalStateException("INVALID_STATUS_FOR_TOGGLE");
        }

        Booking updated = bookingRepository.save(booking);
        publishBookingChange("BOOKING_UPDATED", updated.getId());
        return createEnhancedBookingResponse(updated);
    }

    /**
     * Update booking order number
     * 
     * @param bookingId      The booking ID
     * @param newOrderNumber The new order number
     * @return Enhanced booking data
     */
    @CacheEvict(value = "timeSlots", allEntries = true)
    public Map<String, Object> updateOrderNumber(String bookingId, Integer newOrderNumber) {
        // Trim and validate booking ID
        if (bookingId == null || newOrderNumber == null) {
            return null;
        }
        bookingId = bookingId.trim();
        if (bookingId.isEmpty()) {
            return null;
        }

        Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
        if (!bookingOpt.isPresent()) {
            return null;
        }

        Booking booking = bookingOpt.get();
        LocalDate targetOrderDate = booking.getOrderDate();
        if (targetOrderDate == null && booking.getStartTime() != null) {
            OrderDayWindow orderDay = resolveOrderDayWindow(booking.getStartTime());
            targetOrderDate = orderDay.orderDate;
            booking.setOrderDate(targetOrderDate);
        }

        if (booking.getDoctorId() != null && targetOrderDate != null) {
            boolean alreadyExists = bookingRepository.existsByDoctorIdAndOrderDateAndOrderNumberAndIdNot(
                    booking.getDoctorId(),
                    targetOrderDate,
                    newOrderNumber,
                    booking.getId());
            if (alreadyExists) {
                throw new IllegalStateException("ORDER_NUMBER_ALREADY_EXISTS");
            }
        }
        booking.setOrderNumber(newOrderNumber);

        Booking saved = bookingRepository.save(booking);
        publishBookingChange("BOOKING_UPDATED", saved.getId());
        return createEnhancedBookingResponse(saved);
    }

    /**
     * Print bosilganda tartib raqam berish:
     * - avval berilgan real raqamlar (1..998) o'zgarmaydi;
     * - start_time (va bir xil start_time da duration=treat+break) bo'yicha navbat
     * joyi hisoblanadi;
     * - paid online (TG, status_payment=1, order=999) bronlar ham navbat joyini
     * band qiladi;
     * - o'chirilgan bron raqamlari qayta ishlatilmaydi.
     */
    @CacheEvict(value = "timeSlots", allEntries = true)
    @Transactional
    public synchronized Map<String, Object> assignOrderNumberForPrint(String bookingId) {
        if (bookingId == null || bookingId.trim().isEmpty()) {
            return null;
        }
        bookingId = bookingId.trim();
        Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
        if (bookingOpt.isEmpty()) {
            return null;
        }
        Booking booking = bookingOpt.get();
        Integer existing = booking.getOrderNumber();
        if (existing != null && existing != 0 && existing < 999) {
            return createEnhancedBookingResponse(booking);
        }

        LocalDateTime startTime = booking.getStartTime();
        String doctorId = booking.getDoctorId();
        if (startTime == null || doctorId == null) {
            return createEnhancedBookingResponse(booking);
        }

        OrderDayWindow orderDay = resolveOrderDayWindow(startTime);
        LocalDateTime startOfDay = orderDay.start;
        LocalDateTime endOfDay = orderDay.end;
        int lockKey1 = doctorId.hashCode();
        long lockKey2 = orderDay.orderDate.toEpochDay();
        entityManager.createNativeQuery("SELECT pg_advisory_xact_lock(CAST(:k1 AS int), CAST(:k2 AS int))")
                .setParameter("k1", lockKey1)
                .setParameter("k2", lockKey2)
                .getSingleResult();

        // Lockdan keyin yana tekshiramiz: parallel oqim allaqachon tartib raqam bergan
        // bo'lishi mumkin.
        Booking lockedBooking = bookingRepository.findById(bookingId).orElse(booking);
        Integer lockedExisting = lockedBooking.getOrderNumber();
        if (lockedExisting != null && lockedExisting != 0 && lockedExisting < 999) {
            return createEnhancedBookingResponse(lockedBooking);
        }

        List<Booking> dayBookings = bookingRepository.findActiveByDoctorAndDate(doctorId, startOfDay, endOfDay)
                .stream()
                .filter(b -> b.getStatus() == null || b.getStatus() != 2)
                .collect(Collectors.toList());

        Map<Long, Integer> durationByLowCategory = new HashMap<>();
        java.util.function.Function<Booking, Integer> durationFor = b -> getDurationMinutesForLowCategory(
                b.getLowCategoryId(), durationByLowCategory);

        dayBookings.sort(java.util.Comparator
                .comparing(Booking::getStartTime, java.util.Comparator.nullsLast(java.util.Comparator.naturalOrder()))
                .thenComparing(durationFor)
                .thenComparing(Booking::getId, java.util.Comparator.nullsLast(java.util.Comparator.naturalOrder())));

        int desiredOrder = 1;
        boolean foundCurrent = false;
        for (Booking b : dayBookings) {
            if (bookingId.equals(b.getId())) {
                foundCurrent = true;
                break;
            }
            desiredOrder++;
        }
        if (!foundCurrent) {
            desiredOrder = dayBookings.size() + 1;
        }

        int nextOrder = Math.max(1, desiredOrder);
        while (nextOrder == 999 || bookingRepository.countOrderNumberForDoctorAndDateIncludingDeleted(
                doctorId, startOfDay, endOfDay, nextOrder) > 0) {
            nextOrder++;
        }

        lockedBooking.setOrderNumber(nextOrder);
        lockedBooking.setOrderDate(orderDay.orderDate);
        Booking saved = bookingRepository.save(lockedBooking);
        entityManager.flush();
        publishBookingChange("BOOKING_UPDATED", bookingId);
        return createEnhancedBookingResponse(saved);
    }

    /**
     * Finish booking treatment (set status to 1 and realFinishedTime to now)
     */
    @CacheEvict(value = "timeSlots", allEntries = true)
    public Map<String, Object> finishBookingTreatment(String bookingId) {
        if (bookingId == null)
            return null;
        bookingId = bookingId.trim();
        if (bookingId.isEmpty())
            return null;

        Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
        if (!bookingOpt.isPresent())
            return null;

        Booking booking = bookingOpt.get();

        // Status must be 3 (arrived) or 4 (klininkada) to finish treatment
        if (booking.getStatus() != 3 && booking.getStatus() != 4) {
            throw new IllegalStateException("BOOKING_NOT_ARRIVED");
        }

        booking.setStatus(1); // Completed
        booking.setRealFinishedTime(LocalDateTime.now());

        Booking updated = bookingRepository.save(booking);
        publishBookingChange("BOOKING_UPDATED", updated.getId());
        return createEnhancedBookingResponse(updated);
    }

    /**
     * Reschedule booking to another doctor and/or time. Saves history to
     * BOOKING_RESCHEDULE_HISTORY.
     */
    @CacheEvict(value = "timeSlots", allEntries = true)
    @Transactional
    public Map<String, Object> reschedule(String bookingId, String newDoctorId, LocalDateTime newStartTime) {
        if (bookingId == null || bookingId.trim().isEmpty()) {
            return null;
        }
        if (newDoctorId == null || newDoctorId.trim().isEmpty() || newStartTime == null) {
            return null;
        }
        Optional<Booking> opt = bookingRepository.findById(bookingId.trim());
        if (opt.isEmpty()) {
            return null;
        }
        Booking booking = opt.get();
        if (booking.getIsDeleted() != 0) {
            return null;
        }
        String oldDoctorId = booking.getDoctorId();
        LocalDateTime oldStartTime = booking.getStartTime();
        if (oldDoctorId == null || oldStartTime == null) {
            return null;
        }

        BookingRescheduleHistory history = new BookingRescheduleHistory();
        history.setBookingId(booking.getId());
        history.setPatientId(booking.getPatientId());
        history.setOldDoctorId(oldDoctorId);
        history.setNewDoctorId(newDoctorId);
        history.setOldStartTime(oldStartTime);
        history.setNewStartTime(newStartTime);
        bookingRescheduleHistoryRepository.save(history);

        booking.setDoctorId(newDoctorId);
        booking.setStartTime(newStartTime);
        booking.setOrderDate(newStartTime.toLocalDate());
        booking.setOrderNumber(null);
        Booking saved = bookingRepository.save(booking);
        publishBookingChange("BOOKING_UPDATED", booking.getId());
        return createEnhancedBookingResponse(saved);
    }

    /**
     * Check if patient already has a booking on the same day and time
     * 
     * @param patientId The patient ID
     * @param startTime The booking start time
     * @return true if duplicate exists, false otherwise
     */
    public boolean hasDuplicateBooking(String patientId, LocalDateTime startTime) {
        if (patientId == null || startTime == null) {
            return false;
        }

        // Get the date from startTime
        LocalDate bookingDate = startTime.toLocalDate();

        // Find all bookings for this patient on this date
        List<Booking> patientBookings = bookingRepository.findByPatientIdAndDateRange(
                patientId,
                bookingDate.atStartOfDay(),
                bookingDate.atTime(23, 59, 59));

        // Check if any booking has the same start time (within 1 minute tolerance)
        for (Booking existingBooking : patientBookings) {
            if (existingBooking.getStartTime() != null) {
                // Check if times are within 1 minute of each other
                long minutesDiff = Math.abs(
                        java.time.Duration.between(existingBooking.getStartTime(), startTime).toMinutes());
                if (minutesDiff < 1) { // Same time slot
                    return true;
                }
            }
        }

        return false;
    }

    /**
     * Yangi bron saqlash — ocheredga qo'yiladi: bir nechta odam bir vaqtda save
     * bosganda ham tartib raqam takrorlanmaydi (doctor+kun bo'yicha max+1).
     * TG+to'langan online bronlar ham tartibda hisoblanadi (bo'sh slot tashlanadi).
     */
    @Transactional
    @CacheEvict(value = "timeSlots", allEntries = true)
    public synchronized Map<String, Object> saveBooking(Booking booking) {
        // Bir shifokor: start_time 5 daqiqadan yaqin takrorlanmasin (bemor ko'rik
        // vaqti, 5 d da ikkinchi bemor boshlab bo'lmaydi)
        boolean isOnlineBooking = booking.getBookType() != null && booking.getBookType().equalsIgnoreCase("TG");
        if (booking.getDoctorId() != null && booking.getStartTime() != null) {
            String excludeId = (booking.getId() != null && !booking.getId().trim().isEmpty()) ? booking.getId() : null;
            java.time.LocalDateTime startFrom = booking.getStartTime().minusMinutes(5);
            java.time.LocalDateTime startTo = booking.getStartTime().plusMinutes(5);
            long inWindow = bookingRepository.countByDoctorIdAndStartTimeBetweenAndIsDeleted0(
                    booking.getDoctorId(), startFrom, startTo, excludeId);
            if (inWindow > 0) {
                if (!isOnlineBooking) {
                    LocalDateTime nextSlot = findNextAvailableSlotForBooking(booking, booking.getStartTime());
                    booking.setStartTime(nextSlot);
                } else {
                    throw new RuntimeException(
                            "Bu vaqt shu shifokor uchun band (5 daqiqa atrofida boshqa bron bor). Boshqa vaqtni tanlang.");
                }
            }
        } else if (booking.getDoctorId() != null && booking.getStartTime() == null && !isOnlineBooking) {
            LocalDateTime nextSlot = findNextAvailableSlotForBooking(booking, LocalDateTime.now());
            booking.setStartTime(nextSlot);
        }

        // Update patient info (birth date, gender, phone if provided)
        updatePatientInfo(booking);

        if (booking.getServiceItems() != null && !booking.getServiceItems().isEmpty()) {
            booking.setPrice(calculateServiceItemsTotal(booking.getServiceItems()));
        }

        // Force paymentType to 'payme' for Telegram bookings
        if (booking.getBookType() != null && booking.getBookType().equalsIgnoreCase("TG")) {
            booking.setPaymentType("payme");
            booking.setPaymmentType("payme");
            // Telegram bookings are always electronic (Payme)
            booking.setPriceElectron(booking.getPrice());
            booking.setPriceClick(0);
        }

        // price_electron=0 -> status_payment=1 (to'langan), price_electron>0 (Payme
        // qo'shilgan) -> status_payment=0 (to'lanmadi)
        int priceElectronVal = booking.getPriceElectron() != null ? booking.getPriceElectron() : 0;
        booking.setStatusPayment(priceElectronVal <= 0 ? 1 : 0);

        // Tartib raqam saqlashda berilmaydi — default null. Faqat Print bosilganda
        // assignOrderNumberForPrint orqali start_time bo'yicha beriladi. Frontend null
        // ni 0 qilib ko'rsatadi.
        booking.setOrderNumber(null);
        booking.setOrderDate(null);

        // Generate unique code if not present
        if (booking.getUnicod() == null || booking.getUnicod().isEmpty())

        {
            Optional<User> patientOpt = userRepository.findById(booking.getPatientId());
            if (patientOpt.isPresent()) {
                String generatedCode = generateUniqueCode(patientOpt.get());
                booking.setUnicod(generatedCode);
            }
        }

        Booking saved = bookingRepository.save(booking);

        saveBookingServiceItems(saved, booking.getServiceItems());

        // If booking is paid (statusPayment = 1), cancel conflicting unpaid bookings
        if (saved.getStatusPayment() != null && saved.getStatusPayment() == 1) {
            cancelConflictingUnpaidBookings(saved.getDoctorId(), saved.getStartTime(), saved.getId());
        }
        publishBookingChange("BOOKING_CREATED", saved.getId());
        return createEnhancedBookingResponse(saved);
    }

    private String generateUniqueCode(User patient) {
        String initials = "";

        // Get initials with transliteration
        if (patient.getLastname() != null && !patient.getLastname().trim().isEmpty()) {
            String latinc = transliterateToLatin(patient.getLastname().trim());
            if (!latinc.isEmpty()) {
                initials += latinc.substring(0, 1).toUpperCase();
            }
        }

        if (patient.getFirstname() != null && !patient.getFirstname().trim().isEmpty()) {
            String latinc = transliterateToLatin(patient.getFirstname().trim());
            if (!latinc.isEmpty()) {
                initials += latinc.substring(0, 1).toUpperCase();
            }
        }

        if (initials.isEmpty()) {
            initials = "XX"; // Fallback
        }

        String code;
        boolean unique = false;
        int maxRetries = 15;
        int attempts = 0;

        // Define today's range
        LocalDate today = LocalDate.now();
        Date startOfDay = java.sql.Timestamp.valueOf(today.atStartOfDay());
        Date endOfDay = java.sql.Timestamp.valueOf(today.atTime(23, 59, 59));

        java.util.Random random = new java.util.Random();

        do {
            // Generate random number 001-999
            int randomNum = random.nextInt(999) + 1;
            code = String.format("%s-%03d", initials, randomNum);

            if (!bookingRepository.existsByUnicodAndInsTimeBetween(code, startOfDay, endOfDay)) {
                unique = true;
            }
            attempts++;
        } while (!unique && attempts < maxRetries);

        if (!unique) {
            // Fallback strategy: appending a short timestamp part if collision persists
            code = String.format("%s-%d", initials, System.currentTimeMillis() % 1000);
        }

        return code;
    }

    private String transliterateToLatin(String input) {
        if (input == null)
            return "";
        StringBuilder sb = new StringBuilder();

        for (int i = 0; i < input.length(); i++) {
            char c = input.charAt(i);
            String replacement = getLatinChar(c);
            sb.append(replacement);
        }
        return sb.toString();
    }

    private String getLatinChar(char c) {
        switch (Character.toUpperCase(c)) {
            case 'А':
                return "A";
            case 'Б':
                return "B";
            case 'В':
                return "V";
            case 'Г':
                return "G";
            case 'Д':
                return "D";
            case 'Е':
                return "E";
            case 'Ё':
                return "Yo";
            case 'Ж':
                return "J";
            case 'З':
                return "Z";
            case 'И':
                return "I";
            case 'Й':
                return "Y";
            case 'К':
                return "K";
            case 'Л':
                return "L";
            case 'М':
                return "M";
            case 'Н':
                return "N";
            case 'О':
                return "O";
            case 'П':
                return "P";
            case 'Р':
                return "R";
            case 'С':
                return "S";
            case 'Т':
                return "T";
            case 'У':
                return "U";
            case 'Ф':
                return "F";
            case 'Х':
                return "X";
            case 'Ц':
                return "S"; // Or Ts
            case 'Ч':
                return "Ch";
            case 'Ш':
                return "Sh";
            case 'Щ':
                return "Sh";
            case 'Ъ':
                return "";
            case 'Ы':
                return "I";
            case 'Ь':
                return "";
            case 'Э':
                return "E";
            case 'Ю':
                return "Yu";
            case 'Я':
                return "Ya";
            case 'Ў':
                return "O'";
            case 'Қ':
                return "Q";
            case 'Ғ':
                return "G'";
            case 'Ҳ':
                return "H";
            default:
                return String.valueOf(c); // Return as is if not cyrillic or already latin
        }
    }

    /**
     * Finds the next available time slot for a walk-in patient.
     * Skips over existing bookings (including future online bookings).
     */
    private LocalDateTime findNextAvailableSlot(String doctorId, LocalDateTime referenceTime) {
        LocalDate date = referenceTime.toLocalDate();
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime endOfDay = date.plusDays(1).atStartOfDay();

        // Get all active bookings for the day, sorted by start time
        List<Booking> dailyBookings = bookingRepository.findActiveByDoctorAndDate(doctorId, startOfDay, endOfDay);
        // Sort in memory to be safe or rely on query order
        dailyBookings.sort(java.util.Comparator.comparing(Booking::getStartTime));

        // Start looking from MAX(NOW, referenceTime)
        // Usually referenceTime is NOW for walk-ins.
        // Round up to next 5 minutes to be clean? Or just use exact time?
        // Let's use exact time but maybe align to minutes.
        LocalDateTime candidateStats = referenceTime;
        if (candidateStats.isBefore(LocalDateTime.now())) {
            candidateStats = LocalDateTime.now();
        }

        // Default treatment time (gap needed)
        long treatTimeMinutes = 15; // default, ideally fetch from doctor config

        // We need to find a slot [candidate, candidate + treatTime] that doesn't
        // overlap with any booking
        boolean found = false;

        while (!found) {
            boolean collision = false;
            LocalDateTime candidateEnd = candidateStats.plusMinutes(treatTimeMinutes);

            // Check collision with any existing booking
            for (Booking b : dailyBookings) {
                if (b.getStartTime() == null)
                    continue;

                LocalDateTime bStart = b.getStartTime();
                LocalDateTime bEnd = b.getFinishedTime();

                // If bEnd is missing, estimate it
                if (bEnd == null) {
                    bEnd = bStart.plusMinutes(treatTimeMinutes);
                }

                // Check overlap: (StartA < EndB) and (EndA > StartB)
                if (candidateStats.isBefore(bEnd) && candidateEnd.isAfter(bStart)) {
                    // Collision!
                    // Move candidate to end of this booking
                    candidateStats = bEnd;
                    // Add a small buffer? (e.g. 1 min clean up). Let's stick to strict time for
                    // now.
                    collision = true;
                    break; // Restart check with new candidate
                }
            }

            if (!collision) {
                found = true;
            } else {
                // Should also check if we went past end of day?
                if (candidateStats.isAfter(endOfDay)) {
                    // Fallback: just return end of last booking or NOW?
                    // If full, maybe just return the candidate (will overlap).
                    // But requirement is to reserve slots.
                    // For now, let's assume valid slot found or push to late.
                    found = true;
                }
            }
        }

        return candidateStats;
    }

    private int getDurationMinutesForLowCategory(Long lowCategoryId, java.util.Map<Long, Integer> cache) {
        if (lowCategoryId == null) {
            return 15;
        }
        return cache.computeIfAbsent(lowCategoryId, id -> {
            Optional<LowCategory> lc = lowCategoryService.getLowCategoryById(id);
            if (lc.isPresent()) {
                int t = lc.get().getTreatTime() != null ? lc.get().getTreatTime() : 0;
                int br = lc.get().getBreakTime() != null ? lc.get().getBreakTime() : 0;
                int duration = t + br;
                return duration > 0 ? duration : 15;
            }
            return 15;
        });
    }

    /**
     * Finds the next available time slot for a walk-in patient.
     * Skips over existing bookings (including online) using LowCategory treat+break
     * time.
     */
    private LocalDateTime findNextAvailableSlotForBooking(Booking booking, LocalDateTime referenceTime) {
        if (booking == null || booking.getDoctorId() == null || referenceTime == null) {
            return referenceTime;
        }

        LocalDate date = referenceTime.toLocalDate();
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime endOfDay = date.plusDays(1).atStartOfDay();

        List<Booking> dailyBookings = bookingRepository.findActiveByDoctorAndDate(
                booking.getDoctorId(), startOfDay, endOfDay);
        if (booking.getId() != null && !booking.getId().trim().isEmpty()) {
            String currentId = booking.getId().trim();
            dailyBookings.removeIf(b -> currentId.equals(b.getId()));
        }
        dailyBookings.sort(java.util.Comparator
                .comparing(Booking::getStartTime, java.util.Comparator.nullsLast(java.util.Comparator.naturalOrder())));

        LocalDateTime candidate = referenceTime;
        if (candidate.isBefore(LocalDateTime.now())) {
            candidate = LocalDateTime.now();
        }

        java.util.Map<Long, Integer> durationByLowCategory = new java.util.HashMap<>();
        int incomingDuration = getDurationMinutesForLowCategory(booking.getLowCategoryId(), durationByLowCategory);

        boolean found = false;
        while (!found) {
            boolean collision = false;
            LocalDateTime candidateEnd = candidate.plusMinutes(incomingDuration);

            for (Booking b : dailyBookings) {
                if (b.getStartTime() == null) {
                    continue;
                }
                int duration = getDurationMinutesForLowCategory(b.getLowCategoryId(), durationByLowCategory);
                LocalDateTime bStart = b.getStartTime();
                LocalDateTime bEnd = bStart.plusMinutes(duration);

                if (candidate.isBefore(bEnd) && candidateEnd.isAfter(bStart)) {
                    candidate = bEnd;
                    collision = true;
                    break;
                }
            }

            if (!collision) {
                found = true;
            } else if (candidate.isAfter(endOfDay)) {
                found = true;
            }
        }

        return candidate;
    }

    /**
     * Assigns the next sequential order number for a doctor on a specific day.
     * Uses Time-Slot based counting: (BookingTime - Shift Start) / (TreatTime +
     * BreakTime) + 1.
     */
    private synchronized void assignNextOrderNumber(Booking booking) {
        LocalDateTime referenceTime = booking.getStartTime();

        // If start time is missing (walk-in), calculate next available slot
        if (referenceTime == null) {
            LocalDateTime now = LocalDateTime.now();
            referenceTime = findNextAvailableSlot(booking.getDoctorId(), now);
            booking.setStartTime(referenceTime);
        }

        if (referenceTime != null && booking.getDoctorId() != null) {
            try {
                OrderDayWindow orderDay = resolveOrderDayWindow(referenceTime);
                LocalDateTime startOfDay = orderDay.start;
                LocalDateTime endOfDay = orderDay.end;

                // Doctor+kun bo'yicha DB lock: bir nechta save bir vaqtda kelsa ham tartib
                // raqam takrorlanmaydi (key = doctorId, kun)
                int lockKey1 = booking.getDoctorId().hashCode();
                long lockKey2 = orderDay.orderDate.toEpochDay();
                entityManager.createNativeQuery("SELECT pg_advisory_xact_lock(CAST(:k1 AS int), CAST(:k2 AS int))")
                        .setParameter("k1", lockKey1)
                        .setParameter("k2", lockKey2)
                        .getSingleResult();

                // Bugungi shu doctor uchun maksimal order_number + 1; o'chirilgan bronlar ham
                // hisobga olinadi (native query) — 1 o'chirilsa 2 qayta berilmasin, 3 beriladi
                Integer maxOrder = bookingRepository.findMaxOrderNumberForDoctorAndDateIncludingDeleted(
                        booking.getDoctorId(), startOfDay, endOfDay);

                int nextOrder = (maxOrder == null ? 0 : maxOrder) + 1;
                booking.setOrderNumber(nextOrder);
                booking.setOrderDate(orderDay.orderDate);
                System.out.println("[BookingService] assignNextOrderNumber: doctorId=" + booking.getDoctorId()
                        + ", date=" + orderDay.orderDate + ", maxOrder=" + maxOrder + " -> orderNumber=" + nextOrder);
            } catch (Exception e) {
                System.err.println("Error calculating order number: " + e.getMessage());
                booking.setOrderNumber(999);
            }
        } else {
            booking.setOrderNumber(999);
        }
    }

    /**
     * Assigns the next sequential order number for Laboratory (TopCat=2) bookings.
     * Resets daily based on startTime.
     */
    private synchronized void assignNextOrderNumberForLab(Booking booking) {
        LocalDateTime referenceTime = booking.getStartTime();

        // If start time is missing, use NOW
        if (referenceTime == null) {
            referenceTime = LocalDateTime.now();
            booking.setStartTime(referenceTime);
        }

        OrderDayWindow orderDay = resolveOrderDayWindow(referenceTime);
        java.time.LocalDateTime startOfDay = orderDay.start;
        java.time.LocalDateTime endOfDay = orderDay.end;

        // Count existing bookings for TopCategoryId=2 on this day
        long count = bookingRepository.countByTopCategoryIdAndStartTimeBetween(2L, startOfDay, endOfDay);

        // Assign next number
        booking.setOrderNumber((int) count + 1);
        booking.setOrderDate(orderDay.orderDate);
    }

    /**
     * Re-assign queue number when doctor is changed from edit modal.
     * Rule: use CURRENT operational date for the target doctor and assign max+1.
     * start_time is intentionally left unchanged by caller.
     */
    private synchronized void assignNextOrderNumberForDoctorCurrentDate(Booking booking) {
        if (booking == null || booking.getDoctorId() == null || booking.getDoctorId().trim().isEmpty()) {
            return;
        }

        String doctorId = booking.getDoctorId().trim();
        OrderDayWindow orderDay = resolveOrderDayWindow(LocalDateTime.now());
        int lockKey1 = doctorId.hashCode();
        long lockKey2 = orderDay.orderDate.toEpochDay();

        entityManager.createNativeQuery("SELECT pg_advisory_xact_lock(CAST(:k1 AS int), CAST(:k2 AS int))")
                .setParameter("k1", lockKey1)
                .setParameter("k2", lockKey2)
                .getSingleResult();

        Integer maxOrder = bookingRepository.findMaxOrderNumberForDoctorAndOrderDateIncludingDeleted(
                doctorId, orderDay.orderDate);
        int nextOrder = (maxOrder == null ? 0 : maxOrder) + 1;
        if (nextOrder == 999) {
            nextOrder++;
        }

        String excludeId = booking.getId() != null ? booking.getId() : "";
        while (bookingRepository.existsByDoctorIdAndOrderDateAndOrderNumberAndIdNot(
                doctorId, orderDay.orderDate, nextOrder, excludeId)) {
            nextOrder++;
            if (nextOrder == 999) {
                nextOrder++;
            }
        }

        booking.setOrderDate(orderDay.orderDate);
        booking.setOrderNumber(nextOrder);
    }

    private void saveBookingServiceItems(Booking booking, List<BookingServiceItem> items) {
        if (items == null || items.isEmpty()) {
            // If no service items provided (e.g. online booking), create a default one
            // using the booking's own category and time info.
            if (booking.getLowCategoryId() != null && booking.getStartTime() != null) {
                BookingServiceItem defaultItem = new BookingServiceItem();
                defaultItem.setBookingId(booking.getId());
                defaultItem.setDoctorId(booking.getDoctorId());
                defaultItem.setPartnerId(booking.getPartnerId());
                defaultItem.setTopCategoryId(booking.getTopCategoryId());
                defaultItem.setCategoryId(booking.getCategoryId());
                defaultItem.setLowCategoryId(booking.getLowCategoryId());
                defaultItem.setPrice(booking.getPrice() != null ? booking.getPrice() : 0);
                defaultItem.setStartTime(booking.getStartTime());

                // Calculate finish time for the default item
                lowCategoryService.getLowCategoryById(booking.getLowCategoryId()).ifPresent(lowCategory -> {
                    Integer treatTime = lowCategory.getTreatTime();
                    if (treatTime != null && treatTime > 0) {
                        defaultItem.setFinishTime(booking.getStartTime().plusMinutes(treatTime));
                    }
                });

                bookingServiceItemRepository.save(defaultItem);
            }
            return;
        }
        for (BookingServiceItem item : items) {
            BookingServiceItem entity = new BookingServiceItem();
            entity.setBookingId(booking.getId());
            entity.setDoctorId(item.getDoctorId());
            entity.setPartnerId(item.getPartnerId());
            entity.setTopCategoryId(item.getTopCategoryId());
            entity.setCategoryId(item.getCategoryId());
            entity.setLowCategoryId(item.getLowCategoryId());
            entity.setPrice(item.getPrice() != null ? item.getPrice() : 0);
            entity.setStartTime(item.getStartTime());

            if (item.getFinishTime() != null) {
                entity.setFinishTime(item.getFinishTime());
            } else if (item.getStartTime() != null && item.getLowCategoryId() != null) {
                lowCategoryService.getLowCategoryById(item.getLowCategoryId()).ifPresent(lowCategory -> {
                    Integer treatTime = lowCategory.getTreatTime();
                    if (treatTime != null && treatTime > 0) {
                        entity.setFinishTime(item.getStartTime().plusMinutes(treatTime));
                    }
                });
            }

            // ESA-FIX: Ensure isDeleted flag is copied
            entity.setDeleted(item.getIsDeleted());

            bookingServiceItemRepository.save(entity);
        }
    }

    private Integer calculateServiceItemsTotal(List<BookingServiceItem> items) {
        int total = 0;
        for (BookingServiceItem item : items) {
            if (item != null && item.getPrice() != null) {
                total += item.getPrice();
            }
        }
        return total;
    }

    private int safeInt(Integer value) {
        return value != null ? value : 0;
    }

    private String normalizePaymentType(String paymentType, String legacyPaymentType) {
        String value = paymentType;
        if ((value == null || value.trim().isEmpty()) && legacyPaymentType != null) {
            value = legacyPaymentType;
        }
        return value != null ? value.trim().toLowerCase() : "";
    }

    private void replaceBookingServiceItems(Booking booking, List<BookingServiceItem> items) {
        if (items == null) {
            return;
        }
        List<BookingServiceItem> existing = bookingServiceItemRepository.findByBookingId(booking.getId());
        for (BookingServiceItem item : existing) {
            item.setDeleted(1);
            bookingServiceItemRepository.save(item);
        }
        saveBookingServiceItems(booking, items);
    }

    /**
     * Cancel conflicting unpaid bookings for the same doctor and start time
     * This is a helper method used by both saveBooking and
     * markBookingAsPaidAndCancelConflicts
     * 
     * @param doctorId         The doctor ID
     * @param startTime        The start time
     * @param excludeBookingId The booking ID to exclude (current booking)
     */
    private void cancelConflictingUnpaidBookings(String doctorId, LocalDateTime startTime, String excludeBookingId) {
        if (doctorId == null || startTime == null || excludeBookingId == null) {
            return;
        }

        List<Booking> conflictingBookings = bookingRepository.findConflictingUnpaidBookings(
                doctorId,
                startTime,
                excludeBookingId);

        // Soft delete all conflicting unpaid bookings
        for (Booking conflictingBooking : conflictingBookings) {
            conflictingBooking.setDeleted(1);
            bookingRepository.save(conflictingBooking);
        }

        if (!conflictingBookings.isEmpty()) {
            System.out.println("Cancelled " + conflictingBookings.size() +
                    " conflicting unpaid bookings for doctor " + doctorId +
                    " at time " + startTime);
        }
    }

    /**
     * Create enhanced booking response with doctor and category information
     * 
     * @param booking The booking entity
     * @return Map containing booking data with doctor and category information
     */
    public Map<String, Object> createEnhancedBookingResponse(Booking booking) {
        Map<String, Object> bookingData = new HashMap<>();

        // Basic booking information
        bookingData.put("id", booking.getId());
        bookingData.put("patientId", booking.getPatientId());
        bookingData.put("doctorId", booking.getDoctorId());
        bookingData.put("lowCategoryId", booking.getLowCategoryId());
        bookingData.put("topCategoryId", booking.getTopCategoryId());
        bookingData.put("categoryId", booking.getCategoryId());
        bookingData.put("bookType", booking.getBookType());
        bookingData.put("status", booking.getStatus());
        bookingData.put("statusPayment", booking.getStatusPayment());
        bookingData.put("description", booking.getDescription());
        bookingData.put("paymentType", booking.getPaymentType());
        bookingData.put("price", booking.getPrice());
        bookingData.put("priceCash", booking.getPriceCash());
        bookingData.put("priceCard", booking.getPriceCard());
        bookingData.put("priceElectron", booking.getPriceElectron());
        bookingData.put("priceClick", booking.getPriceClick());
        bookingData.put("clickCheckFile", booking.getClickCheckFile());
        bookingData.put("startTime", booking.getStartTime());
        bookingData.put("bookingTime", booking.getBookingTime());
        bookingData.put("finishedTime", booking.getFinishedTime());
        bookingData.put("realFinishedTime", booking.getRealFinishedTime());
        bookingData.put("notes", booking.getNotes());
        bookingData.put("notes", booking.getNotes());
        bookingData.put("partnerId", booking.getPartnerId());
        bookingData.put("unicod", booking.getUnicod());
        bookingData.put("arrivedTime", booking.getArrivedTime());
        bookingData.put("orderNumber", booking.getOrderNumber());

        // Audit fields
        bookingData.put("insUser", booking.getInsUser());
        bookingData.put("updUser", booking.getUpdUser());
        bookingData.put("insTime", booking.getInsTime());
        bookingData.put("updTime", booking.getUpdTime());
        bookingData.put("isDeleted", booking.isDeleted());

        // Category information
        Map<String, Object> categories = new HashMap<>();

        // Low Category information
        if (booking.getLowCategoryId() != null) {
            Optional<LowCategory> lowCategoryOpt = lowCategoryService.getLowCategoryById(booking.getLowCategoryId());
            if (lowCategoryOpt.isPresent()) {
                LowCategory lowCategory = lowCategoryOpt.get();
                Map<String, Object> lowCategoryData = new HashMap<>();
                lowCategoryData.put("id", lowCategory.getId());
                lowCategoryData.put("nameUz", lowCategory.getNameUz());
                lowCategoryData.put("nameRu", lowCategory.getNameRu());
                lowCategoryData.put("price1", lowCategory.getPrice1());
                lowCategoryData.put("price2", lowCategory.getPrice2());
                lowCategoryData.put("treatTime", lowCategory.getTreatTime());
                lowCategoryData.put("breakTime", lowCategory.getBreakTime());
                categories.put("lowCategory", lowCategoryData);
            }
        }

        // Category information
        if (booking.getCategoryId() != null) {
            Optional<Category> categoryOpt = categoryService.getCategoryById(booking.getCategoryId());
            if (categoryOpt.isPresent()) {
                Category category = categoryOpt.get();
                Map<String, Object> categoryData = new HashMap<>();
                categoryData.put("id", category.getId());
                categoryData.put("nameUz", category.getNameUz());
                categoryData.put("nameRu", category.getNameRu());
                categories.put("category", categoryData);
            }
        }

        // Top Category information
        if (booking.getTopCategoryId() != null) {
            Optional<TopCategory> topCategoryOpt = topCategoryService.getTopCategoryById(booking.getTopCategoryId());
            if (topCategoryOpt.isPresent()) {
                TopCategory topCategory = topCategoryOpt.get();
                Map<String, Object> topCategoryData = new HashMap<>();
                topCategoryData.put("id", topCategory.getId());
                topCategoryData.put("nameUz", topCategory.getNameUz());
                topCategoryData.put("nameRu", topCategory.getNameRu());
                categories.put("topCategory", topCategoryData);
            }
        }

        bookingData.put("categories", categories);

        // Service items (child rows)
        // Service items (child rows)
        // ESA-FIX: Use findAllByBookingId to include deleted items (isDeleted=1) for
        // history/audit
        List<BookingServiceItem> serviceItems = bookingServiceItemRepository.findAllByBookingId(booking.getId());
        bookingData.put("serviceItems", serviceItems);

        // Doctor information
        if (booking.getDoctorId() != null) {
            Optional<User> doctorOpt = userRepository.findById(booking.getDoctorId().trim());
            if (doctorOpt.isPresent()) {
                User doctor = doctorOpt.get();
                Map<String, Object> doctorData = new HashMap<>();
                doctorData.put("id", doctor.getId());
                doctorData.put("firstname", doctor.getFirstname());
                doctorData.put("lastname", doctor.getLastname());
                doctorData.put("middlename", doctor.getMiddlename());
                doctorData.put("speciality", doctor.getSpeciality());
                doctorData.put("phone", doctor.getPhone());
                doctorData.put("phone1", doctor.getPhone1());
                doctorData.put("phone2", doctor.getPhone2());
                doctorData.put("email", doctor.getEmail());
                doctorData.put("experience", doctor.getExperience());
                doctorData.put("description", doctor.getDescription());
                doctorData.put("photo", doctor.getPhoto());
                doctorData.put("room", doctor.getRoom());

                // Full name
                String fullName = (doctor.getFirstname() + " " + doctor.getLastname()).trim();
                if (doctor.getMiddlename() != null && !doctor.getMiddlename().trim().isEmpty()) {
                    fullName += " " + doctor.getMiddlename();
                }
                doctorData.put("fullName", fullName);

                // Get doctor specialty name from DoctorType
                if (doctor.getSpeciality() != null && !doctor.getSpeciality().trim().isEmpty()) {
                    try {
                        Long specId = Long.parseLong(doctor.getSpeciality().trim());
                        Optional<DoctorType> doctorTypeOpt = doctorTypeService.getDoctorTypeById(specId);
                        if (doctorTypeOpt.isPresent()) {
                            DoctorType doctorType = doctorTypeOpt.get();
                            doctorData.put("specialityNameUz", doctorType.getNameUz());
                            doctorData.put("specialityNameRu", doctorType.getNameRu());
                        }
                    } catch (NumberFormatException e) {
                        // Invalid speciality ID
                    }
                }

                bookingData.put("doctor", doctorData);
            }
        }

        // Partner information
        if (booking.getPartnerId() != null && !booking.getPartnerId().trim().isEmpty()) {
            Optional<Partner> partnerOpt = partnerService.getPartnerById(booking.getPartnerId());
            if (partnerOpt.isPresent()) {
                Partner partner = partnerOpt.get();
                Map<String, Object> partnerData = new HashMap<>();
                partnerData.put("id", partner.getId());
                partnerData.put("firstname", partner.getFirstname());
                partnerData.put("lastname", partner.getLastname());
                partnerData.put("middlename", partner.getMiddlename());
                partnerData.put("bonusPercent", partner.getBonusPercent()); // Add bonusPercent
                partnerData.put("doctorType", partner.getDoctorType());

                // Full name (FISH)
                String fullName = (partner.getFirstname() + " " + partner.getLastname()).trim();
                if (partner.getMiddlename() != null && !partner.getMiddlename().trim().isEmpty()) {
                    fullName += " " + partner.getMiddlename();
                }
                partnerData.put("fullName", fullName);

                bookingData.put("partner", partnerData);
            }
        }

        // Patient information
        if (booking.getPatientId() != null) {
            Optional<User> patientOpt = userRepository.findById(booking.getPatientId().trim());
            if (patientOpt.isPresent()) {
                User patient = patientOpt.get();
                Map<String, Object> patientData = new HashMap<>();
                patientData.put("id", patient.getId());
                patientData.put("firstname", patient.getFirstname());
                patientData.put("lastname", patient.getLastname());
                patientData.put("middlename", patient.getMiddlename());
                patientData.put("phone", patient.getPhone());
                patientData.put("phone1", patient.getPhone1());
                patientData.put("phone2", patient.getPhone2());
                patientData.put("email", patient.getEmail());
                patientData.put("address", patient.getAddress());
                patientData.put("gender", patient.getGender());
                patientData.put("passport_no", patient.getPassport_no());
                patientData.put("pinfl", patient.getPinfl());
                patientData.put("photo", patient.getPhoto());
                patientData.put("telegramId", patient.getTelegramId());
                patientData.put("tgUserId", patient.getTgUserId());
                patientData.put("tgUsername", patient.getTgUsername());
                patientData.put("birthDate", patient.getBirthDate() != null ? patient.getBirthDate() : "");
                patientData.put("birth_date", patient.getBirthDate() != null ? patient.getBirthDate() : "");

                // Full name
                String fullName = (patient.getFirstname() + " " + patient.getLastname()).trim();
                if (patient.getMiddlename() != null && !patient.getMiddlename().trim().isEmpty()) {
                    fullName += " " + patient.getMiddlename();
                }
                patientData.put("fullName", fullName);

                bookingData.put("patient", patientData);
            }
        }

        // Registrar (insUser) information
        if (booking.getInsUser() != null) {
            Optional<User> registrarOpt = userRepository.findById(booking.getInsUser());
            if (registrarOpt.isPresent()) {
                User registrar = registrarOpt.get();
                Map<String, Object> registrarData = new HashMap<>();
                registrarData.put("id", registrar.getId());
                registrarData.put("firstname", registrar.getFirstname());
                registrarData.put("lastname", registrar.getLastname());
                registrarData.put("middlename", registrar.getMiddlename());
                registrarData.put("userType", registrar.getUserType());

                String fullName = (registrar.getFirstname() + " " + registrar.getLastname()).trim();
                if (registrar.getMiddlename() != null && !registrar.getMiddlename().isEmpty()) {
                    fullName += " " + registrar.getMiddlename();
                }
                fullName = fullName.trim();
                registrarData.put("fullName", fullName);

                bookingData.put("registrar", registrarData);
            }
        }

        // Deleted User information
        if (booking.getDeletedUser() != null) {
            Optional<User> deletedUserOpt = userRepository.findById(booking.getDeletedUser());
            if (deletedUserOpt.isPresent()) {
                User deletedUser = deletedUserOpt.get();
                Map<String, Object> deletedUserData = new HashMap<>();
                deletedUserData.put("id", deletedUser.getId());

                String fullName = (deletedUser.getFirstname() + " " + deletedUser.getLastname()).trim();
                if (deletedUser.getMiddlename() != null && !deletedUser.getMiddlename().isEmpty()) {
                    fullName += " " + deletedUser.getMiddlename();
                }
                fullName = fullName.trim();
                deletedUserData.put("fullName", fullName);

                bookingData.put("deletedUser", deletedUserData);
            }
        }

        return bookingData;
    }

    /**
     * Check if the booking has a completed Payme transaction.
     * Returns "PAID" if a transaction with performTime (state=2) exists, otherwise
     * "NOT_PAID".
     * If booking payment type is not Payme/Electronic (or mixed with electronic
     * amount), returns "NOT_APPLICABLE".
     * When paid is detected, updates Booking.statusPayment = 1.
     */
    public String checkPaymeStatus(String bookingId) {
        if (bookingId == null || bookingId.trim().isEmpty()) {
            return "NOT_PAID";
        }

        Booking booking = bookingRepository.findActiveById(bookingId).orElse(null);
        if (booking != null) {
            String paymentType = booking.getPaymentType();
            if ((paymentType == null || paymentType.trim().isEmpty()) && booking.getPaymmentType() != null) {
                paymentType = booking.getPaymmentType();
            }
            String p = paymentType != null ? paymentType.trim().toLowerCase() : "";
            boolean hasElectronic = booking.getPriceElectron() != null && booking.getPriceElectron() > 0;
            boolean isPayme = "payme".equals(p) || "electronic".equals(p) || ("mixed".equals(p) && hasElectronic);
            if (!isPayme) {
                return "NOT_APPLICABLE";
            }
        }

        List<Transaction> transactions = transactionRepository.findByServiceId(bookingId);
        boolean paid = false;
        for (Transaction t : transactions) {
            if (t.getPerformTime() != null && t.getState() != null && t.getState() == 2) {
                paid = true;
                break;
            }
        }

        if (paid) {
            if (booking != null && (booking.getStatusPayment() == null || booking.getStatusPayment() != 1)) {
                booking.setStatusPayment(1);
                bookingRepository.save(booking);
            }
            return "PAID";
        }

        return "NOT_PAID";
    }

    /**
     * Helper to parse Uzbek full name into parts: lastname, firstname, middlename
     * Matches logic in Bookings.jsx parseUzbekName
     */
    private Map<String, String> parseUzbekName(String fullName) {
        Map<String, String> result = new HashMap<>();
        if (fullName == null || fullName.trim().isEmpty()) {
            result.put("firstname", "");
            result.put("lastname", "");
            result.put("middlename", "");
            return result;
        }

        String[] parts = fullName.trim().split("\\s+");
        if (parts.length == 1) {
            result.put("firstname", parts[0]);
            result.put("lastname", "");
            result.put("middlename", "");
        } else if (parts.length == 2) {
            result.put("firstname", parts[1]);
            result.put("lastname", parts[0]);
            result.put("middlename", "");
        } else {
            result.put("firstname", parts[1]);
            result.put("lastname", parts[0]);
            StringBuilder middlename = new StringBuilder();
            for (int i = 2; i < parts.length; i++) {
                if (i > 2)
                    middlename.append(" ");
                middlename.append(parts[i]);
            }
            result.put("middlename", middlename.toString());
        }
        return result;
    }

    @CacheEvict(value = "timeSlots", allEntries = true)
    @Transactional
    public Map<String, Object> updateBooking(String id, Booking bookingDetails) {
        // Find existing booking
        Booking existingBooking = bookingRepository.findActiveById(id).orElse(null);
        if (existingBooking == null)
            return null;
        String requestedDoctorId = bookingDetails.getDoctorId() != null ? bookingDetails.getDoctorId().trim() : null;
        String currentDoctorId = existingBooking.getDoctorId() != null ? existingBooking.getDoctorId().trim() : null;

        // Capture old state for history
        Map<String, Object> oldState = new HashMap<>();
        oldState.put("doctorId", existingBooking.getDoctorId());
        oldState.put("startTime", existingBooking.getStartTime());
        oldState.put("status", existingBooking.getStatus());
        oldState.put("statusPayment", existingBooking.getStatusPayment());
        oldState.put("description", existingBooking.getDescription());
        oldState.put("notes", existingBooking.getNotes());
        oldState.put("partnerId", existingBooking.getPartnerId());
        oldState.put("paymentType", existingBooking.getPaymentType());
        oldState.put("price", existingBooking.getPrice());

        // Capture old services
        List<BookingServiceItem> existingItemsForHistory = bookingServiceItemRepository.findByBookingId(id);
        oldState.put("serviceDescs", getServiceItemDescriptions(existingItemsForHistory));

        // Capture old Patient state
        User oldPatient = userRepository.findById(existingBooking.getPatientId()).orElse(null);
        oldState.put("patientFirstname",
                oldPatient != null ? (oldPatient.getFirstname() != null ? oldPatient.getFirstname() : "") : "");
        oldState.put("patientLastname",
                oldPatient != null ? (oldPatient.getLastname() != null ? oldPatient.getLastname() : "") : "");
        oldState.put("patientMiddlename",
                oldPatient != null ? (oldPatient.getMiddlename() != null ? oldPatient.getMiddlename() : "") : "");
        oldState.put("patientPhone",
                oldPatient != null ? (oldPatient.getPhone() != null ? oldPatient.getPhone() : "") : "");
        oldState.put("patientBirthDate",
                oldPatient != null ? (oldPatient.getBirthDate() != null ? oldPatient.getBirthDate() : "") : "");
        oldState.put("patientGender",
                oldPatient != null ? (oldPatient.getGender() != null ? oldPatient.getGender() : "") : "");

        String oldDoctorId = existingBooking.getDoctorId(); // Keep for logic usage below

        boolean doctorChanged = requestedDoctorId != null
                && !requestedDoctorId.isEmpty()
                && !requestedDoctorId.equals(currentDoctorId);
        boolean existingWasPaid = existingBooking.getStatusPayment() != null && existingBooking.getStatusPayment() == 1;
        boolean preservePaidTelegramStatus = existingBooking.getBookType() != null
                && "TG".equalsIgnoreCase(existingBooking.getBookType().trim())
                && existingBooking.getStatusPayment() != null
                && existingBooking.getStatusPayment() == 1;

        // Bir shifokor: yangi start_time 5 daqiqadan yaqin boshqa bron bilan ustma-ust
        // tushmasin
        if (bookingDetails.getDoctorId() != null && bookingDetails.getStartTime() != null) {
            java.time.LocalDateTime startFrom = bookingDetails.getStartTime().minusMinutes(5);
            java.time.LocalDateTime startTo = bookingDetails.getStartTime().plusMinutes(5);
            long inWindow = bookingRepository.countByDoctorIdAndStartTimeBetweenAndIsDeleted0(
                    bookingDetails.getDoctorId(), startFrom, startTo, id);
            if (inWindow > 0) {
                throw new RuntimeException(
                        "Bu vaqt shu shifokor uchun band (5 daqiqa atrofida boshqa bron bor). Boshqa vaqtni tanlang.");
            }
        }

        // 0. Update User (Patient) Information always if provided
        // Use the comprehensive updatePatientInfo method which uses the patient ID from
        // the booking details or existing booking
        // We need to ensure bookingDetails has the correct patient ID if it's missing
        if (bookingDetails.getPatientId() == null || bookingDetails.getPatientId().isEmpty()) {
            bookingDetails.setPatientId(existingBooking.getPatientId());
        }
        updatePatientInfo(bookingDetails);

        // 1. Detect if Service Items have changed
        List<BookingServiceItem> existingItems = bookingServiceItemRepository.findByBookingId(id);
        List<BookingServiceItem> newItems = bookingDetails.getServiceItems();

        boolean serviceItemsChanged = false;
        if (newItems == null) {
            serviceItemsChanged = false; // No new items provided, keep existing
        } else if (existingItems.size() != newItems.size()) {
            serviceItemsChanged = true;
        } else {
            // Compare items one-by-one
            for (int i = 0; i < newItems.size(); i++) {
                BookingServiceItem ni = newItems.get(i);
                BookingServiceItem ei = existingItems.get(i);
                if (!String.valueOf(ni.getLowCategoryId()).equals(String.valueOf(ei.getLowCategoryId())) ||
                        (ni.getIsDeleted() != ei.getIsDeleted())) {
                    serviceItemsChanged = true;
                    break;
                }
            }
        }

        // 2. Perform Update based on change type
        if (!serviceItemsChanged) {
            // IN-PLACE UPDATE for simple fields
            if (doctorChanged) {
                // Keep original accepted visit time unchanged; only doctor and queue are
                // changed.
                existingBooking.setDoctorId(requestedDoctorId);
                assignNextOrderNumberForDoctorCurrentDate(existingBooking);

                List<BookingServiceItem> existingServiceItems = bookingServiceItemRepository.findByBookingId(id);
                for (BookingServiceItem item : existingServiceItems) {
                    if (item.getIsDeleted() == 1) {
                        continue;
                    }
                    item.setDoctorId(requestedDoctorId);
                    if (existingBooking.getStartTime() != null) {
                        item.setStartTime(existingBooking.getStartTime());
                    }
                    bookingServiceItemRepository.save(item);
                }
            }

            existingBooking.setPaymentType(bookingDetails.getPaymentType() != null ? bookingDetails.getPaymentType()
                    : existingBooking.getPaymentType());
            existingBooking.setPartnerId(bookingDetails.getPartnerId() != null ? bookingDetails.getPartnerId()
                    : existingBooking.getPartnerId());
            existingBooking.setPaymmentType(bookingDetails.getPaymmentType() != null ? bookingDetails.getPaymmentType()
                    : existingBooking.getPaymmentType());
            existingBooking.setDescription(bookingDetails.getDescription() != null ? bookingDetails.getDescription()
                    : existingBooking.getDescription());
            existingBooking.setNotes(
                    bookingDetails.getNotes() != null ? bookingDetails.getNotes() : existingBooking.getNotes());
            existingBooking.setUpdUser(bookingDetails.getUpdUser());

            // Preserve prices
            existingBooking.setPriceCash(bookingDetails.getPriceCash() != null ? bookingDetails.getPriceCash()
                    : existingBooking.getPriceCash());
            existingBooking.setPriceCard(bookingDetails.getPriceCard() != null ? bookingDetails.getPriceCard()
                    : existingBooking.getPriceCard());
            existingBooking.setPriceElectron(
                    bookingDetails.getPriceElectron() != null ? bookingDetails.getPriceElectron()
                            : existingBooking.getPriceElectron());
            existingBooking.setPriceClick(
                    bookingDetails.getPriceClick() != null ? bookingDetails.getPriceClick()
                            : existingBooking.getPriceClick());
            existingBooking.setClickCheckFile(
                    bookingDetails.getClickCheckFile() != null ? bookingDetails.getClickCheckFile()
                            : existingBooking.getClickCheckFile());
            if (preservePaidTelegramStatus || existingWasPaid) {
                existingBooking.setStatusPayment(1);
            } else {
                // price_electron=0 -> status_payment=1, price_electron>0 -> status_payment=0
                int priceElectronValUpdate = existingBooking.getPriceElectron() != null
                        ? existingBooking.getPriceElectron()
                        : 0;
                existingBooking.setStatusPayment(priceElectronValUpdate <= 0 ? 1 : 0);
            }

            // Populate service items for history logging
            existingBooking.setServiceItems(existingItems);

            Booking savedBooking = bookingRepository.save(existingBooking);

            logHistory(oldState, savedBooking, "UPDATE", bookingDetails.getUpdUser());

            publishBookingChange("BOOKING_UPDATED", savedBooking.getId());
            return createEnhancedBookingResponse(savedBooking);
        }

        // CLONING LOGIC (Fallback if services changed)
        // 1. Soft Delete Existing Booking
        Integer originalOrderNumber = existingBooking.getOrderNumber(); // Capture before nullifying
        existingBooking.setDeleted(1);
        existingBooking.setDescription("Xizmat turi o'zgargani munosabati bilan o'chirildi");
        existingBooking.setOrderNumber(null); // Release unique constraint
        bookingRepository.saveAndFlush(existingBooking);

        // Soft delete existing service items logic
        for (BookingServiceItem item : existingItems) {
            item.setDeleted(1);
            bookingServiceItemRepository.save(item);
        }

        // 2. Create New Booking (Clone)
        Booking newBooking = new Booking();

        // Copy fields from existing booking as base, override with bookingDetails if
        // present
        newBooking.setPatientId(
                bookingDetails.getPatientId() != null ? bookingDetails.getPatientId() : existingBooking.getPatientId());
        newBooking.setDoctorId(
                bookingDetails.getDoctorId() != null ? bookingDetails.getDoctorId() : existingBooking.getDoctorId());
        newBooking.setLowCategoryId(bookingDetails.getLowCategoryId() != null ? bookingDetails.getLowCategoryId()
                : existingBooking.getLowCategoryId());
        newBooking.setTopCategoryId(bookingDetails.getTopCategoryId() != null ? bookingDetails.getTopCategoryId()
                : existingBooking.getTopCategoryId());
        newBooking.setCategoryId(bookingDetails.getCategoryId() != null ? bookingDetails.getCategoryId()
                : existingBooking.getCategoryId());
        newBooking.setBookType(
                bookingDetails.getBookType() != null ? bookingDetails.getBookType() : existingBooking.getBookType());
        newBooking.setDescription(bookingDetails.getDescription() != null ? bookingDetails.getDescription()
                : existingBooking.getDescription());
        newBooking.setNotes(bookingDetails.getNotes() != null ? bookingDetails.getNotes() : existingBooking.getNotes());
        newBooking.setPartnerId(
                bookingDetails.getPartnerId() != null ? bookingDetails.getPartnerId() : existingBooking.getPartnerId());
        if (doctorChanged && existingBooking.getStartTime() != null) {
            newBooking.setStartTime(existingBooking.getStartTime());
        } else {
            newBooking.setStartTime(
                    bookingDetails.getStartTime() != null ? bookingDetails.getStartTime()
                            : existingBooking.getStartTime());
        }
        newBooking.setFinishedTime(bookingDetails.getFinishedTime() != null ? bookingDetails.getFinishedTime()
                : existingBooking.getFinishedTime());

        // Preserve fields that shouldn't change (except queue when doctor changes)
        if (doctorChanged) {
            assignNextOrderNumberForDoctorCurrentDate(newBooking);
        } else {
            newBooking.setOrderNumber(originalOrderNumber);
            newBooking.setOrderDate(existingBooking.getOrderDate());
        }
        newBooking.setInsUser(existingBooking.getInsUser());

        // Update User
        newBooking.setUpdUser(
                bookingDetails.getUpdUser() != null ? bookingDetails.getUpdUser() : existingBooking.getUpdUser());

        // Copy Statuses
        newBooking.setStatus(
                bookingDetails.getStatus() != null ? bookingDetails.getStatus() : existingBooking.getStatus());
        newBooking.setPaymentType(bookingDetails.getPaymentType() != null ? bookingDetails.getPaymentType()
                : existingBooking.getPaymentType());
        newBooking.setPaymmentType(bookingDetails.getPaymmentType() != null ? bookingDetails.getPaymmentType()
                : existingBooking.getPaymmentType());

        // Copy Prices
        newBooking.setPriceCash(
                bookingDetails.getPriceCash() != null ? bookingDetails.getPriceCash() : existingBooking.getPriceCash());
        newBooking.setPriceCard(
                bookingDetails.getPriceCard() != null ? bookingDetails.getPriceCard() : existingBooking.getPriceCard());
        newBooking.setPriceElectron(bookingDetails.getPriceElectron() != null ? bookingDetails.getPriceElectron()
                : existingBooking.getPriceElectron());
        newBooking.setPriceClick(bookingDetails.getPriceClick() != null ? bookingDetails.getPriceClick()
                : existingBooking.getPriceClick());
        newBooking.setClickCheckFile(bookingDetails.getClickCheckFile() != null ? bookingDetails.getClickCheckFile()
                : existingBooking.getClickCheckFile());
        // 3. Handle Service Items
        List<BookingServiceItem> newServiceItemsCloned = new ArrayList<>();
        int calculatedTotal = 0;

        if (bookingDetails.getServiceItems() != null) {
            for (BookingServiceItem itemDTO : bookingDetails.getServiceItems()) {
                BookingServiceItem newItem = new BookingServiceItem();
                newItem.setId(null);
                newItem.setBooking(newBooking);
                newItem.setDoctorId(itemDTO.getDoctorId() != null ? itemDTO.getDoctorId() : newBooking.getDoctorId());
                newItem.setPartnerId(itemDTO.getPartnerId());
                newItem.setTopCategoryId(itemDTO.getTopCategoryId());
                newItem.setCategoryId(itemDTO.getCategoryId());
                newItem.setLowCategoryId(itemDTO.getLowCategoryId());
                newItem.setPrice(itemDTO.getPrice());

                if (doctorChanged && existingBooking.getStartTime() != null) {
                    newItem.setStartTime(existingBooking.getStartTime());
                    newItem.setFinishTime(existingBooking.getFinishedTime());
                } else if (existingBooking.getStatusPayment() != null && existingBooking.getStatusPayment() == 1) {
                    newItem.setStartTime(existingBooking.getStartTime());
                    newItem.setFinishTime(existingBooking.getFinishedTime());
                } else {
                    newItem.setStartTime(itemDTO.getStartTime());
                    newItem.setFinishTime(itemDTO.getFinishTime());
                }

                newItem.setDeleted(itemDTO.getIsDeleted());
                newServiceItemsCloned.add(newItem);

                if (newItem.getIsDeleted() == 0) {
                    calculatedTotal += (newItem.getPrice() != null ? newItem.getPrice() : 0);
                }
            }
        }

        newBooking.setServiceItems(newServiceItemsCloned);

        if (bookingDetails.getServiceItems() != null && !bookingDetails.getServiceItems().isEmpty()) {
            newBooking.setPrice(calculatedTotal);
        } else {
            newBooking.setPrice(
                    bookingDetails.getPrice() != null ? bookingDetails.getPrice() : existingBooking.getPrice());
        }

        if (existingWasPaid) {
            int oldCash = safeInt(existingBooking.getPriceCash());
            int oldCard = safeInt(existingBooking.getPriceCard());
            int oldElectron = safeInt(existingBooking.getPriceElectron());
            int oldClick = safeInt(existingBooking.getPriceClick());
            int oldPaidTotal = oldCash + oldCard + oldElectron + oldClick;
            if (oldPaidTotal == 0) {
                oldPaidTotal = safeInt(existingBooking.getPrice());
                String oldPaymentType = normalizePaymentType(existingBooking.getPaymentType(),
                        existingBooking.getPaymmentType());
                if ("card".equals(oldPaymentType)) {
                    oldCard = oldPaidTotal;
                    oldCash = 0;
                    oldElectron = 0;
                } else if ("payme".equals(oldPaymentType) || "electronic".equals(oldPaymentType)) {
                    oldElectron = oldPaidTotal;
                    oldCash = 0;
                    oldCard = 0;
                    oldClick = 0;
                } else if ("click".equals(oldPaymentType)) {
                    oldClick = oldPaidTotal;
                    oldCash = 0;
                    oldCard = 0;
                    oldElectron = 0;
                } else {
                    oldCash = oldPaidTotal;
                    oldCard = 0;
                    oldElectron = 0;
                    oldClick = 0;
                }
            }

            newBooking.setPriceCash(oldCash);
            newBooking.setPriceCard(oldCard);
            newBooking.setPriceElectron(oldElectron);
            newBooking.setPriceClick(oldClick);

            int newTotal = safeInt(newBooking.getPrice());
            int debtAmount = newTotal - oldPaidTotal;

            if (debtAmount > 0) {
                String selectedPaymentType = normalizePaymentType(bookingDetails.getPaymentType(),
                        bookingDetails.getPaymmentType());
                if ("mixed".equals(selectedPaymentType)) {
                    if (safeInt(bookingDetails.getPriceElectron()) > 0) {
                        selectedPaymentType = "payme";
                    } else if (safeInt(bookingDetails.getPriceClick()) > 0) {
                        selectedPaymentType = "click";
                    } else if (safeInt(bookingDetails.getPriceCard()) > 0) {
                        selectedPaymentType = "card";
                    } else {
                        selectedPaymentType = "cash";
                    }
                }

                if ("payme".equals(selectedPaymentType) || "electronic".equals(selectedPaymentType)) {
                    newBooking.setPriceElectron(safeInt(newBooking.getPriceElectron()) + debtAmount);
                } else if ("click".equals(selectedPaymentType)) {
                    newBooking.setPriceClick(safeInt(newBooking.getPriceClick()) + debtAmount);
                } else if ("card".equals(selectedPaymentType)) {
                    newBooking.setPriceCard(safeInt(newBooking.getPriceCard()) + debtAmount);
                } else {
                    newBooking.setPriceCash(safeInt(newBooking.getPriceCash()) + debtAmount);
                }
            }

            if (debtAmount <= 0) {
                newBooking.setStatusPayment(1);
            } else {
                int priceElectronValNew = safeInt(newBooking.getPriceElectron());
                newBooking.setStatusPayment(priceElectronValNew <= 0 ? 1 : 0);
            }
        } else if (preservePaidTelegramStatus) {
            newBooking.setStatusPayment(1);
        } else {
            int priceElectronValNew = safeInt(newBooking.getPriceElectron());
            newBooking.setStatusPayment(priceElectronValNew <= 0 ? 1 : 0);
        }

        // Save New Booking
        Booking savedNewBooking = bookingRepository.save(newBooking);

        saveBookingServiceItems(savedNewBooking, newServiceItemsCloned);

        // Publish events
        publishBookingChange("BOOKING_DELETED", existingBooking.getId());
        publishBookingChange("BOOKING_UPDATED", savedNewBooking.getId());

        logHistoryForReissue(oldState, savedNewBooking, existingBooking.getId(), bookingDetails.getUpdUser());

        return createEnhancedBookingResponse(savedNewBooking);
    }

    @CacheEvict(value = "timeSlots", allEntries = true)
    /**
     * Activate booking method (e.g. for online bookings when patient arrives)
     * Updates order_number from 999 to sequential number based on start time
     */
    public Map<String, Object> activateBooking(String bookingId) throws Exception {
        Booking booking = bookingRepository.findActiveById(bookingId).orElse(null);
        if (booking == null) {
            throw new Exception("Booking not found");
        }

        // Only update if currently 999 or null
        if (booking.getOrderNumber() == null || booking.getOrderNumber() == 999) {
            LocalDateTime referenceTime = booking.getStartTime();
            if (referenceTime == null) {
                referenceTime = LocalDateTime.now();
            }

            // ESA-FIX: Prevent early activation (more than 30 mins before start time)
            if (referenceTime != null) {
                LocalDateTime now = LocalDateTime.now();
                if (referenceTime.isAfter(now.plusMinutes(30))) {
                    throw new IllegalStateException(
                            "Navbatga turish uchun belgilangan vaqtdan kamida 30 daqiqa oldin kelish mumkin.");
                }
            }

            if (referenceTime != null) {
                OrderDayWindow orderDay = resolveOrderDayWindow(referenceTime);
                java.time.LocalDateTime startOfDay = orderDay.start;

                // Calculate order number based on how many bookings start EARLIER today
                long earlierCount = bookingRepository.countByDoctorIdAndStatusNotAndStartTimeBetween(
                        booking.getDoctorId(), 2, startOfDay, referenceTime);

                booking.setOrderNumber((int) (earlierCount + 1));
                booking.setOrderDate(orderDay.orderDate);

                Booking saved = bookingRepository.save(booking);
                publishBookingChange("BOOKING_UPDATED", saved.getId());
                return createEnhancedBookingResponse(saved);
            }
        }

        return createEnhancedBookingResponse(booking);
    }

    @CacheEvict(value = "timeSlots", allEntries = true)
    public boolean deleteBooking(String id, String deleteComment, User currentUser) {
        Optional<Booking> optionalBooking = bookingRepository.findActiveById(id);
        if (optionalBooking.isPresent()) {
            Booking booking = optionalBooking.get();

            boolean isSuperAdmin = currentUser != null
                    && currentUser.getUserType() != null
                    && "superadmin".equalsIgnoreCase(currentUser.getUserType().trim());

            // Check if booking is paid (statusPayment = 1) — superadmin can delete any
            if (!isSuperAdmin && booking.getStatusPayment() != null && booking.getStatusPayment() == 1) {
                throw new RuntimeException("To'lov to'langan bronlarni o'chirib bo'lmaydi");
            }

            // O'chirish sababi (izoh) description ga yoziladi
            if (deleteComment != null && !deleteComment.trim().isEmpty()) {
                String existing = booking.getDescription() != null ? booking.getDescription().trim() : "";
                String combined = existing.isEmpty() ? deleteComment.trim()
                        : (existing + "\n[O'chirish izohi] " + deleteComment.trim());
                booking.setDescription(combined.length() > 1000 ? combined.substring(0, 1000) : combined);
            }

            if (currentUser != null) {
                booking.setDeletedUser(currentUser.getId());
            }

            booking.setDeleted(1); // Soft delete
            bookingRepository.save(booking);

            // Also soft-delete associated service items
            List<BookingServiceItem> serviceItems = bookingServiceItemRepository.findByBookingId(booking.getId());
            for (BookingServiceItem item : serviceItems) {
                item.setDeleted(1);
                bookingServiceItemRepository.save(item);
            }

            publishBookingChange("BOOKING_DELETED", booking.getId());
            return true;
        }
        return false;
    }

    @CacheEvict(value = "timeSlots", allEntries = true)
    @Transactional
    public boolean restoreBooking(String id, User currentUser) {
        if (id == null || id.trim().isEmpty()) {
            return false;
        }

        Optional<Booking> optionalBooking = bookingRepository.findById(id.trim());
        if (optionalBooking.isEmpty()) {
            return false;
        }

        Booking booking = optionalBooking.get();
        if (booking.getIsDeleted() == 0) {
            return false;
        }

        booking.setDeleted(0);
        booking.setDeletedUser(null);
        if (currentUser != null) {
            booking.setUpdUser(currentUser.getId());
        }
        bookingRepository.save(booking);

        List<BookingServiceItem> serviceItems = bookingServiceItemRepository.findAllByBookingId(booking.getId());
        for (BookingServiceItem item : serviceItems) {
            item.setDeleted(0);
            if (currentUser != null) {
                item.setUpdUser(currentUser.getId());
            }
            bookingServiceItemRepository.save(item);
        }

        publishBookingChange("BOOKING_RESTORED", booking.getId());
        return true;
    }

    /**
     * Update booking payment status to paid and cancel conflicting unpaid bookings
     * Called when payment is successfully completed (PerformTransaction)
     * 
     * @param bookingId The booking ID that was paid
     * @return true if successful, false if booking not found
     */
    @org.springframework.cache.annotation.CacheEvict(value = "timeSlots", allEntries = true)
    @org.springframework.transaction.annotation.Transactional
    public boolean markBookingAsPaidAndCancelConflicts(String bookingId) {
        Optional<Booking> bookingOpt = bookingRepository.findActiveById(bookingId);
        if (bookingOpt.isEmpty()) {
            return false;
        }

        Booking booking = bookingOpt.get();

        // Update booking payment status to paid
        booking.setStatusPayment(1);
        bookingRepository.save(booking);

        // Cancel conflicting unpaid bookings using helper method
        cancelConflictingUnpaidBookings(booking.getDoctorId(), booking.getStartTime(), bookingId);
        publishBookingChange("BOOKING_PAID", booking.getId());

        return true;
    }

    private void publishBookingChange(String type, String bookingId) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("type", type);
        payload.put("bookingId", bookingId);
        payload.put("timestamp", System.currentTimeMillis());

        // Add updated status info
        if (bookingId != null) {
            Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
            if (bookingOpt.isPresent()) {
                Booking b = bookingOpt.get();
                payload.put("status", b.getStatus());
                payload.put("statusPayment", b.getStatusPayment());
            }
        }

        messagingTemplate.convertAndSend("/topic/bookings", payload);
    }

    /**
     * Get available time slots for a doctor on a given date
     * Rules:
     * - Each appointment is 20 minutes + 5 minutes break = 25 minutes total
     * - Lunch break: 13:00-14:00 (no appointments)
     * - Check working hours from DoctorsWH
     * - Check holidays (can be partial day)
     * - Check bookings (start_time to finished_time intervals are blocked)
     * 
     * @param doctorId Doctor's user ID
     * @param date     Date to check availability
     * @param time     Optional time filter (24 hourly format, e.g., "9:30",
     *                 "15:25")
     * @return List of available time slots in 24 hourly format (e.g., "9:00",
     *         "9:25", "15:30")
     */
    public List<String> getAvailableTimeSlots(String doctorId, LocalDate date, String time, Boolean isExtended) {
        return getAvailableTimeSlots(doctorId, date, time, null, null, isExtended);
    }

    private String toDayKey(DayOfWeek dayOfWeek) {
        if (dayOfWeek == null) {
            return null;
        }
        switch (dayOfWeek) {
            case MONDAY:
                return "monday";
            case TUESDAY:
                return "tuesday";
            case WEDNESDAY:
                return "wednesday";
            case THURSDAY:
                return "thursday";
            case FRIDAY:
                return "friday";
            case SATURDAY:
                return "saturday";
            case SUNDAY:
                return "sunday";
            default:
                return null;
        }
    }

    private Set<String> loadEnabledGlobalOnlineDays() {
        List<OnlineWorkingDay> rows = onlineWorkingDayRepository.findAllActiveOrdered();
        if (rows == null || rows.isEmpty()) {
            return new HashSet<>(List.of(
                    "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"));
        }

        Set<String> enabledDays = new HashSet<>();
        for (OnlineWorkingDay row : rows) {
            if (row == null || row.getDayOfWeek() == null) {
                continue;
            }
            if (row.getEnabled() != null && row.getEnabled() > 0) {
                enabledDays.add(row.getDayOfWeek().trim().toLowerCase());
            }
        }
        return enabledDays;
    }

    private Map<String, Set<String>> loadDoctorEnabledOnlineDays(List<String> doctorIds) {
        Map<String, Set<String>> result = new HashMap<>();
        if (doctorIds == null || doctorIds.isEmpty()) {
            return result;
        }

        List<DoctorOnlineWorkingDay> rows = doctorOnlineWorkingDayRepository.findByUserIdIn(doctorIds);
        for (DoctorOnlineWorkingDay row : rows) {
            if (row == null || row.getUserId() == null || row.getDayOfWeek() == null) {
                continue;
            }
            if (row.getEnabled() != null && row.getEnabled() > 0) {
                String userId = row.getUserId().trim();
                String dayKey = row.getDayOfWeek().trim().toLowerCase();
                result.computeIfAbsent(userId, k -> new HashSet<>()).add(dayKey);
            }
        }
        return result;
    }

    private boolean isDoctorOnlineEnabledOnDate(
            String doctorId,
            LocalDate date,
            Set<String> enabledGlobalDays,
            Map<String, Set<String>> doctorEnabledDaysMap) {

        if (doctorId == null || doctorId.trim().isEmpty() || date == null) {
            return false;
        }

        String dayKey = toDayKey(date.getDayOfWeek());
        if (dayKey == null) {
            return false;
        }

        if (enabledGlobalDays == null || !enabledGlobalDays.contains(dayKey)) {
            return false;
        }

        Set<String> doctorDays = doctorEnabledDaysMap != null
                ? doctorEnabledDaysMap.getOrDefault(doctorId.trim(), Collections.emptySet())
                : Collections.emptySet();

        return doctorDays.contains(dayKey);
    }

    /**
     * Returns true when at least one service item for this booking has the same
     * start time as the main booking start time.
     */
    private boolean hasServiceItemAtBookingStart(List<BookingServiceItem> serviceItems, Booking booking) {
        if (serviceItems == null || booking == null || booking.getId() == null || booking.getStartTime() == null) {
            return false;
        }
        for (BookingServiceItem item : serviceItems) {
            if (item == null || item.getBookingId() == null || item.getStartTime() == null) {
                continue;
            }
            if (booking.getId().equals(item.getBookingId()) && booking.getStartTime().equals(item.getStartTime())) {
                return true;
            }
        }
        return false;
    }

    public List<String> getAvailableTimeSlots(String doctorId, LocalDate date, String time, Integer treatTime,
            Integer breakTime, Boolean isExtended) {
        List<String> availableSlots = new ArrayList<>();
        boolean liveBookingMode = Boolean.TRUE.equals(isExtended);

        // 1. Check if doctor has working hours configured
        Optional<DoctorsWH> doctorsWHOpt = doctorsWHRepository.findByUserId(doctorId);
        if (doctorsWHOpt.isEmpty() && !liveBookingMode) {
            return availableSlots; // No working hours configured
        }

        if (!liveBookingMode) {
            // Online booking rules: day must be globally enabled and enabled for this
            // doctor
            Set<String> enabledGlobalDays = loadEnabledGlobalOnlineDays();
            Map<String, Set<String>> doctorEnabledDays = loadDoctorEnabledOnlineDays(List.of(doctorId));
            if (!isDoctorOnlineEnabledOnDate(doctorId, date, enabledGlobalDays, doctorEnabledDays)) {
                return availableSlots;
            }
        }

        DoctorsWH doctorsWH = doctorsWHOpt.orElse(null);

        // 2. Check if the date is a working day
        DayOfWeek dayOfWeek = date.getDayOfWeek();
        boolean isWorkingDay = false;
        LocalTime startTime = null;
        LocalTime endTime = null;

        if (doctorsWH != null) {
            switch (dayOfWeek) {
                case MONDAY:
                    isWorkingDay = doctorsWH.getMonday() != null && doctorsWH.getMonday() > 0;
                    startTime = doctorsWH.getMondayStartTime();
                    endTime = doctorsWH.getMondayEndTime();
                    break;
                case TUESDAY:
                    isWorkingDay = doctorsWH.getTuesday() != null && doctorsWH.getTuesday() > 0;
                    startTime = doctorsWH.getTuesdayStartTime();
                    endTime = doctorsWH.getTuesdayEndTime();
                    break;
                case WEDNESDAY:
                    isWorkingDay = doctorsWH.getWednesday() != null && doctorsWH.getWednesday() > 0;
                    startTime = doctorsWH.getWednesdayStartTime();
                    endTime = doctorsWH.getWednesdayEndTime();
                    break;
                case THURSDAY:
                    isWorkingDay = doctorsWH.getThursday() != null && doctorsWH.getThursday() > 0;
                    startTime = doctorsWH.getThursdayStartTime();
                    endTime = doctorsWH.getThursdayEndTime();
                    break;
                case FRIDAY:
                    isWorkingDay = doctorsWH.getFriday() != null && doctorsWH.getFriday() > 0;
                    startTime = doctorsWH.getFridayStartTime();
                    endTime = doctorsWH.getFridayEndTime();
                    break;
                case SATURDAY:
                    isWorkingDay = doctorsWH.getSaturday() != null && doctorsWH.getSaturday() > 0;
                    startTime = doctorsWH.getSaturdayStartTime();
                    endTime = doctorsWH.getSaturdayEndTime();
                    break;
                case SUNDAY:
                    isWorkingDay = doctorsWH.getSunday() != null && doctorsWH.getSunday() > 0;
                    startTime = doctorsWH.getSundayStartTime();
                    endTime = doctorsWH.getSundayEndTime();
                    break;
            }
        }

        if (liveBookingMode) {
            // Even in live/admin mode, if doctor's WH exists for the selected day,
            // do not return slots before configured work start (or after work end).
            isWorkingDay = true;
            if (startTime == null || endTime == null) {
                startTime = LocalTime.MIN;
                endTime = LocalTime.of(23, 59, 59);
            }
        }

        if (!isWorkingDay || startTime == null || endTime == null) {
            return availableSlots; // Not a working day
        }

        // 3. Check if doctor is on holiday on this date (can be partial day)
        List<Holiday> holidays = holidayService.getHolidaysByUserId(doctorId);
        LocalDateTime dateStart = date.atStartOfDay();
        LocalDateTime dateEnd = date.atTime(23, 59, 59);

        // Check for full day holidays
        if (!liveBookingMode) {
            for (Holiday holiday : holidays) {
                if (holiday.getStartDateTime() != null && holiday.getEndDateTime() != null) {
                    // Check if the entire date is within holiday
                    if (!dateStart.isBefore(holiday.getStartDateTime()) &&
                            !dateEnd.isAfter(holiday.getEndDateTime())) {
                        return availableSlots; // Full day holiday
                    }
                }
            }
        }

        // 4. Get all ACTIVE booking items for this doctor on this date (not just paid)
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime startOfNextDay = date.plusDays(1).atStartOfDay();
        List<BookingServiceItem> allBookings = bookingServiceItemRepository
                .findActiveByDoctorIdAndDate(doctorId, startOfDay, startOfNextDay);

        // Also fetch main Booking records that might not have service items (e.g.,
        // existing online bookings)
        List<Booking> mainBookings = bookingRepository.findActiveByDoctorAndDate(doctorId, startOfDay, startOfNextDay);

        // EXTRA SAFETY: Filter out any deleted items
        allBookings.removeIf(item -> item.getIsDeleted() == 1);
        mainBookings.removeIf(b -> b.getIsDeleted() == 1);

        Map<Long, Integer> durationByLowCategory = new HashMap<>();

        for (Booking b : mainBookings) {
            // Add virtual item when there is no item exactly at booking.startTime.
            // This prevents false "free slot" when item rows exist but their start_time is
            // different/null while main booking start_time is occupied.
            if (b.getId() != null && b.getStartTime() != null && !hasServiceItemAtBookingStart(allBookings, b)) {
                BookingServiceItem virtualItem = new BookingServiceItem();
                virtualItem.setBookingId(b.getId());
                virtualItem.setDoctorId(b.getDoctorId());
                virtualItem.setStartTime(b.getStartTime());
                virtualItem.setTopCategoryId(b.getTopCategoryId());
                virtualItem.setCategoryId(b.getCategoryId());
                virtualItem.setLowCategoryId(b.getLowCategoryId());

                int duration = getDurationMinutesForLowCategory(b.getLowCategoryId(), durationByLowCategory);
                virtualItem.setFinishTime(b.getStartTime().plusMinutes(duration));
                allBookings.add(virtualItem);
            }
        }

        // 5. Check for partial day holidays and adjust working hours
        LocalTime adjustedStartTime = startTime;
        LocalTime adjustedEndTime = endTime;

        if (!liveBookingMode) {
            for (Holiday holiday : holidays) {
                if (holiday.getStartDateTime() != null && holiday.getEndDateTime() != null) {
                    LocalDate holidayStartDate = holiday.getStartDateTime().toLocalDate();
                    LocalDate holidayEndDate = holiday.getEndDateTime().toLocalDate();

                    // If date is within holiday range, check if it's a partial day
                    if (!date.isBefore(holidayStartDate) && !date.isAfter(holidayEndDate)) {
                        LocalTime holidayStartTime = holiday.getStartDateTime().toLocalTime();
                        LocalTime holidayEndTime = holiday.getEndDateTime().toLocalTime();

                        // If holiday starts on this date and is after work start
                        if (date.equals(holidayStartDate) && holidayStartTime.isAfter(startTime)) {
                            adjustedEndTime = holidayStartTime.isBefore(endTime) ? holidayStartTime : endTime;
                        }
                        // If holiday ends on this date and is before work end
                        if (date.equals(holidayEndDate) && holidayEndTime.isBefore(endTime)) {
                            adjustedStartTime = holidayEndTime.isAfter(startTime) ? holidayEndTime : startTime;
                        }
                    }
                }
            }
        }

        // 6. Parse optional time filter
        LocalTime timeFilter = null;
        if (time != null && !time.trim().isEmpty()) {
            try {
                // Parse 24 hourly format (e.g., "9:30", "15:25")
                String[] parts = time.trim().split(":");
                if (parts.length == 2) {
                    int hour = Integer.parseInt(parts[0]);
                    int minute = Integer.parseInt(parts[1]);
                    timeFilter = LocalTime.of(hour, minute);
                }
            } catch (Exception e) {
                // Invalid time format, ignore filter
            }
        }

        // 7. Generate time slots
        int treatTimeVal = (treatTime != null && treatTime > 0) ? treatTime : 20;
        int breakTimeVal = (breakTime != null && breakTime >= 0) ? breakTime : 5;
        int step = treatTimeVal + breakTimeVal;

        // Apply 6-hour extension if requested
        LocalDateTime currentDateTime = date.atTime(adjustedStartTime);
        LocalDateTime endDateTime = date.atTime(adjustedEndTime);
        if (Boolean.TRUE.equals(isExtended)) {
            endDateTime = endDateTime.plusHours(6);
        }

        LocalTime lunchStart = LocalTime.of(13, 0);
        LocalTime lunchEnd = LocalTime.of(14, 0);
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("H:mm"); // 24 hourly format

        while (currentDateTime.isBefore(endDateTime)) {
            LocalTime currentTime = currentDateTime.toLocalTime();
            // Skip slots that have already passed for today
            if (!Boolean.TRUE.equals(isExtended) && date.equals(LocalDate.now())
                    && currentDateTime.toLocalDate().equals(date)
                    && currentTime.isBefore(LocalTime.now())) {
                currentDateTime = currentDateTime.plusMinutes(step);
                continue;
            }

            // Skip lunch break (13:00-14:00) - no appointments during this time
            if (currentDateTime.toLocalDate().equals(date) &&
                    (currentTime.equals(lunchStart) || currentTime.isAfter(lunchStart)) &&
                    currentTime.isBefore(lunchEnd)) {
                currentDateTime = date.atTime(lunchEnd);
                continue;
            }

            // Apply time filter if provided
            if (timeFilter != null) {
                // Check if current time matches the filter (within 25 minute window)
                LocalTime filterStart = timeFilter.minusMinutes(12);
                LocalTime filterEnd = timeFilter.plusMinutes(12);
                if (currentTime.isBefore(filterStart) || currentTime.isAfter(filterEnd)) {
                    currentDateTime = currentDateTime.plusMinutes(step);
                    continue;
                }
            }

            LocalDateTime slotDateTime = currentDateTime;
            LocalDateTime slotEndCalc = slotDateTime.plusMinutes(treatTimeVal);

            // Check if this slot falls into any holiday (partial day holidays)
            boolean isHolidayConflict = false;
            for (Holiday holiday : holidays) {
                if (holiday.getStartDateTime() != null && holiday.getEndDateTime() != null) {
                    LocalDateTime holStart = holiday.getStartDateTime();
                    LocalDateTime holEnd = holiday.getEndDateTime();

                    // Check overlap
                    if ((!slotDateTime.isBefore(holStart) && slotDateTime.isBefore(holEnd)) ||
                            (slotEndCalc.isAfter(holStart) && !slotEndCalc.isAfter(holEnd)) ||
                            (!slotDateTime.isAfter(holStart) && !slotEndCalc.isBefore(holEnd)) ||
                            (!holStart.isAfter(slotDateTime) && !holEnd.isBefore(slotEndCalc))) {
                        isHolidayConflict = true;
                        break;
                    }
                }
            }
            if (isHolidayConflict) {
                currentDateTime = currentDateTime.plusMinutes(step);
                continue;
            }

            // Check if this slot conflicts with any booking
            boolean isBooked = false;

            for (BookingServiceItem booking : allBookings) {
                if (booking.getStartTime() == null) {
                    continue;
                }
                LocalDateTime bookingStart = booking.getStartTime();
                int duration = getDurationMinutesForLowCategory(booking.getLowCategoryId(), durationByLowCategory);
                LocalDateTime derivedEnd = bookingStart.plusMinutes(duration);
                LocalDateTime bookingEnd = booking.getFinishTime() != null
                        && booking.getFinishTime().isAfter(derivedEnd)
                                ? booking.getFinishTime()
                                : derivedEnd;
                LocalDateTime slotEnd = slotDateTime.plusMinutes(treatTimeVal);

                // Check if slot overlaps with booking in any way:
                // 1. Slot starts within booking: slotStart in [bookingStart, bookingEnd)
                // 2. Slot ends within booking: slotEnd in (bookingStart, bookingEnd]
                // 3. Slot completely contains booking
                // 4. Booking completely contains slot
                boolean overlaps = (!slotDateTime.isBefore(bookingStart) && slotDateTime.isBefore(bookingEnd)) ||
                        (slotEnd.isAfter(bookingStart) && !slotEnd.isAfter(bookingEnd)) ||
                        (!slotDateTime.isAfter(bookingStart) && !slotEnd.isBefore(bookingEnd)) ||
                        (!bookingStart.isAfter(slotDateTime) && !bookingEnd.isBefore(slotEnd));
                boolean within5Min = !bookingStart.isAfter(slotDateTime.plusMinutes(5))
                        && !bookingStart.isBefore(slotDateTime.minusMinutes(5));

                if (overlaps || within5Min) {
                    isBooked = true;
                    break;
                }
            }

            if (!isBooked) {
                // Format as 24 hourly format (e.g., "9:00", "9:25", "15:30")
                String formattedTime = currentTime.format(formatter);
                availableSlots.add(formattedTime);
            }

            // Move to next slot
            currentDateTime = currentDateTime.plusMinutes(step);

            // If we're about to enter lunch break, skip it
            currentTime = currentDateTime.toLocalTime();
            if (currentDateTime.toLocalDate().equals(date) && currentTime.isAfter(lunchStart)
                    && currentTime.isBefore(lunchEnd)) {
                currentDateTime = date.atTime(lunchEnd);
            }
        }

        return availableSlots;
    }

    /**
     * Optimized version of getAvailableTimeSlots that accepts pre-loaded data
     * to avoid multiple database queries
     */
    private List<String> getAvailableTimeSlotsOptimized(
            String doctorId, LocalDate date, String time,
            DoctorsWH doctorsWH, List<Holiday> holidays, List<BookingServiceItem> allBookings, Integer treatTime,
            Integer breakTime, Boolean isExtended) {

        List<String> availableSlots = new ArrayList<>();
        boolean liveBookingMode = Boolean.TRUE.equals(isExtended);

        // OPTIMIZATION: Sort bookings by start time for faster lookup
        List<BookingServiceItem> sortedBookings = new ArrayList<>(allBookings);
        sortedBookings.sort((b1, b2) -> {
            if (b1.getStartTime() == null && b2.getStartTime() == null)
                return 0;
            if (b1.getStartTime() == null)
                return 1;
            if (b2.getStartTime() == null)
                return -1;
            return b1.getStartTime().compareTo(b2.getStartTime());
        });

        // 1. Check if doctor has working hours configured
        if (doctorsWH == null && !liveBookingMode) {
            return availableSlots; // No working hours configured
        }

        // 2. Check if the date is a working day
        DayOfWeek dayOfWeek = date.getDayOfWeek();
        boolean isWorkingDay = false;
        LocalTime startTime = null;
        LocalTime endTime = null;

        if (doctorsWH != null) {
            switch (dayOfWeek) {
                case MONDAY:
                    isWorkingDay = doctorsWH.getMonday() != null && doctorsWH.getMonday() > 0;
                    startTime = doctorsWH.getMondayStartTime();
                    endTime = doctorsWH.getMondayEndTime();
                    break;
                case TUESDAY:
                    isWorkingDay = doctorsWH.getTuesday() != null && doctorsWH.getTuesday() > 0;
                    startTime = doctorsWH.getTuesdayStartTime();
                    endTime = doctorsWH.getTuesdayEndTime();
                    break;
                case WEDNESDAY:
                    isWorkingDay = doctorsWH.getWednesday() != null && doctorsWH.getWednesday() > 0;
                    startTime = doctorsWH.getWednesdayStartTime();
                    endTime = doctorsWH.getWednesdayEndTime();
                    break;
                case THURSDAY:
                    isWorkingDay = doctorsWH.getThursday() != null && doctorsWH.getThursday() > 0;
                    startTime = doctorsWH.getThursdayStartTime();
                    endTime = doctorsWH.getThursdayEndTime();
                    break;
                case FRIDAY:
                    isWorkingDay = doctorsWH.getFriday() != null && doctorsWH.getFriday() > 0;
                    startTime = doctorsWH.getFridayStartTime();
                    endTime = doctorsWH.getFridayEndTime();
                    break;
                case SATURDAY:
                    isWorkingDay = doctorsWH.getSaturday() != null && doctorsWH.getSaturday() > 0;
                    startTime = doctorsWH.getSaturdayStartTime();
                    endTime = doctorsWH.getSaturdayEndTime();
                    break;
                case SUNDAY:
                    isWorkingDay = doctorsWH.getSunday() != null && doctorsWH.getSunday() > 0;
                    startTime = doctorsWH.getSundayStartTime();
                    endTime = doctorsWH.getSundayEndTime();
                    break;
            }
        }

        if (liveBookingMode) {
            // Even in live/admin mode, if doctor's WH exists for the selected day,
            // do not return slots before configured work start (or after work end).
            isWorkingDay = true;
            if (startTime == null || endTime == null) {
                startTime = LocalTime.MIN;
                endTime = LocalTime.of(23, 59, 59);
            }
        }

        if (!isWorkingDay || startTime == null || endTime == null) {
            return availableSlots; // Not a working day
        }

        // 3. Check if doctor is on holiday on this date (can be partial day)
        LocalDateTime dateStart = date.atStartOfDay();
        LocalDateTime dateEnd = date.atTime(23, 59, 59);

        // Check for full day holidays
        if (!liveBookingMode) {
            for (Holiday holiday : holidays) {
                if (holiday.getStartDateTime() != null && holiday.getEndDateTime() != null) {
                    // Check if the entire date is within holiday
                    if (!dateStart.isBefore(holiday.getStartDateTime()) &&
                            !dateEnd.isAfter(holiday.getEndDateTime())) {
                        return availableSlots; // Full day holiday
                    }
                }
            }
        }

        // 4. Check for partial day holidays and adjust working hours
        LocalTime adjustedStartTime = startTime;
        LocalTime adjustedEndTime = endTime;

        if (!liveBookingMode) {
            for (Holiday holiday : holidays) {
                if (holiday.getStartDateTime() != null && holiday.getEndDateTime() != null) {
                    LocalDate holidayStartDate = holiday.getStartDateTime().toLocalDate();
                    LocalDate holidayEndDate = holiday.getEndDateTime().toLocalDate();

                    // If date is within holiday range, check if it's a partial day
                    if (!date.isBefore(holidayStartDate) && !date.isAfter(holidayEndDate)) {
                        LocalTime holidayStartTime = holiday.getStartDateTime().toLocalTime();
                        LocalTime holidayEndTime = holiday.getEndDateTime().toLocalTime();

                        // If holiday starts on this date and is after work start
                        if (date.equals(holidayStartDate) && holidayStartTime.isAfter(startTime)) {
                            adjustedEndTime = holidayStartTime.isBefore(endTime) ? holidayStartTime : endTime;
                        }
                        // If holiday ends on this date and is before work end
                        if (date.equals(holidayEndDate) && holidayEndTime.isBefore(endTime)) {
                            adjustedStartTime = holidayEndTime.isAfter(startTime) ? holidayEndTime : startTime;
                        }
                    }
                }
            }
        }

        // 5. Parse optional time filter
        LocalTime timeFilter = null;
        if (time != null && !time.trim().isEmpty()) {
            try {
                // Parse 24 hourly format (e.g., "9:30", "15:25")
                String[] parts = time.trim().split(":");
                if (parts.length == 2) {
                    int hour = Integer.parseInt(parts[0]);
                    int minute = Integer.parseInt(parts[1]);
                    timeFilter = LocalTime.of(hour, minute);
                }
            } catch (Exception e) {
                // Invalid time format, ignore filter
            }
        }

        // 5. Generate time slots
        int treatTimeVal = (treatTime != null && treatTime > 0) ? treatTime : 20;
        int breakTimeVal = (breakTime != null && breakTime >= 0) ? breakTime : 5;
        int step = treatTimeVal + breakTimeVal;

        // Apply 6-hour extension if requested
        LocalDateTime currentDateTime = date.atTime(adjustedStartTime);
        LocalDateTime endDateTime = date.atTime(adjustedEndTime);
        if (Boolean.TRUE.equals(isExtended)) {
            endDateTime = endDateTime.plusHours(6);
        }

        LocalTime lunchStart = LocalTime.of(13, 0);
        LocalTime lunchEnd = LocalTime.of(14, 0);
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("H:mm"); // 24 hourly format
        Map<Long, Integer> durationByLowCategory = new HashMap<>();

        while (currentDateTime.isBefore(endDateTime)) {
            LocalTime currentTime = currentDateTime.toLocalTime();
            // Skip slots that have already passed for today
            // Skip slots that have already passed for today
            // For admins (isExtended=true), we show ALL slots, even past ones.
            if (!Boolean.TRUE.equals(isExtended) && date.equals(LocalDate.now())
                    && currentDateTime.toLocalDate().equals(date)
                    && currentTime.isBefore(LocalTime.now())) {
                currentDateTime = currentDateTime.plusMinutes(step);
                continue;
            }

            // Skip lunch break (13:00-14:00) - no appointments during this time
            if (currentDateTime.toLocalDate().equals(date) &&
                    (currentTime.equals(lunchStart) || currentTime.isAfter(lunchStart)) &&
                    currentTime.isBefore(lunchEnd)) {
                currentDateTime = date.atTime(lunchEnd);
                continue;
            }

            // Apply time filter if provided
            if (timeFilter != null) {
                // Check if current time matches the filter (within 25 minute window)
                LocalTime filterStart = timeFilter.minusMinutes(12);
                LocalTime filterEnd = timeFilter.plusMinutes(12);
                if (currentTime.isBefore(filterStart) || currentTime.isAfter(filterEnd)) {
                    currentDateTime = currentDateTime.plusMinutes(step);
                    continue;
                }
            }

            // Check if this slot conflicts with any booking
            boolean isBooked = false;
            LocalDateTime slotDateTime = currentDateTime;
            LocalDateTime slotEnd = slotDateTime.plusMinutes(treatTimeVal);

            // Check if this slot falls into any holiday (partial day holidays)
            boolean isHolidayConflict = false;
            for (Holiday holiday : holidays) {
                if (holiday.getStartDateTime() != null && holiday.getEndDateTime() != null) {
                    LocalDateTime holStart = holiday.getStartDateTime();
                    LocalDateTime holEnd = holiday.getEndDateTime();

                    // Check overlap
                    if ((!slotDateTime.isBefore(holStart) && slotDateTime.isBefore(holEnd)) ||
                            (slotEnd.isAfter(holStart) && !slotEnd.isAfter(holEnd)) ||
                            (!slotDateTime.isAfter(holStart) && !slotEnd.isBefore(holEnd)) ||
                            (!holStart.isAfter(slotDateTime) && !holEnd.isBefore(slotEnd))) {
                        isHolidayConflict = true;
                        break;
                    }
                }
            }
            if (isHolidayConflict) {
                currentDateTime = currentDateTime.plusMinutes(step);
                continue;
            }

            // OPTIMIZATION: Use sorted bookings for faster lookup with early exit
            for (BookingServiceItem booking : sortedBookings) {
                if (booking.getStartTime() == null) {
                    continue;
                }

                LocalDateTime bookingStart = booking.getStartTime();
                int duration = getDurationMinutesForLowCategory(booking.getLowCategoryId(), durationByLowCategory);
                LocalDateTime derivedEnd = bookingStart.plusMinutes(duration);
                LocalDateTime bookingEnd = booking.getFinishTime() != null
                        && booking.getFinishTime().isAfter(derivedEnd)
                                ? booking.getFinishTime()
                                : derivedEnd;

                // Early exit: if booking starts after slot ends, no need to check further
                // bookings
                // (bookings are sorted by start time, so we can break here)
                if (bookingStart.isAfter(slotEnd)) {
                    break; // All remaining bookings start after this slot, no overlap possible
                }

                // Skip bookings that end before slot starts
                if (bookingEnd.isBefore(slotDateTime)) {
                    continue;
                }

                // Check if slot overlaps with booking (simplified overlap check)
                boolean overlaps = slotDateTime.isBefore(bookingEnd) && slotEnd.isAfter(bookingStart);
                // start_time 5 d dan yaqin: boshqa bronning start_time shu slotdan 5 d ichida
                // bo'lsa band
                boolean within5Min = !bookingStart.isAfter(slotDateTime.plusMinutes(5))
                        && !bookingStart.isBefore(slotDateTime.minusMinutes(5));
                if (overlaps || within5Min) {
                    isBooked = true;
                    break;
                }
            }

            if (!isBooked) {
                String formattedTime = currentTime.format(formatter);
                availableSlots.add(formattedTime);
            }

            // Move to next slot
            currentDateTime = currentDateTime.plusMinutes(step);

            // If we're about to enter lunch break, skip it
            currentTime = currentDateTime.toLocalTime();
            if (currentDateTime.toLocalDate().equals(date) && currentTime.isAfter(lunchStart)
                    && currentTime.isBefore(lunchEnd)) {
                currentDateTime = date.atTime(lunchEnd);
            }
        }

        return availableSlots;
    }

    /**
     * Get available time slots for multiple doctors by categories
     * 
     * @param date          Date to check availability
     * @param time          Optional time filter (24 hourly format)
     * @param topCategoryId Top category ID (optional)
     * @param categoryId    Category ID (optional)
     * @param lowCategoryId Low category ID (optional)
     * @return Map with "dates" list, "times" list, and date keys containing list of
     *         doctors with available times
     */
    @Cacheable(value = "timeSlots", key = "'cat-' + #date + '-' + (#time != null ? #time : '') + '-' + #topCategoryId + '-' + #categoryId + '-' + #lowCategoryId + '-' + #isExtended")
    public Map<String, Object> getAvailableTimeSlotsByCategories(
            LocalDate date, String time, Long topCategoryId, Long categoryId, Long lowCategoryId, Boolean isExtended) {

        Map<String, Object> result = new HashMap<>();
        List<DoctorAvailableTimesResponse> doctorsList = new ArrayList<>();
        Set<String> allTimesSet = new HashSet<>(); // For distinct times

        // Generate dates list: from current date to 5 days ahead
        List<String> dates = new ArrayList<>();
        LocalDate today = LocalDate.now();
        for (int i = 0; i < 5; i++) {
            LocalDate currentDate = today.plusDays(i);
            dates.add(currentDate.toString());
        }
        result.put("dates", dates);

        // Find doctors by categories
        String topCatStr = topCategoryId != null ? String.valueOf(topCategoryId) : null;
        String catStr = categoryId != null ? String.valueOf(categoryId) : null;
        String lowCatStr = lowCategoryId != null ? String.valueOf(lowCategoryId) : null;

        List<String> doctorIds = doctorServicesRepository.findDistinctUserIdsByCategories(
                topCatStr, catStr, lowCatStr);

        // Get available times for each doctor
        for (String doctorId : doctorIds) {
            // Get treatTime and price1 from LowCategory (use first matching lowCategoryId
            // if available)
            Integer treatTime = null;
            Integer price1 = null;
            Integer breakTime = null;
            if (lowCategoryId != null) {
                Optional<LowCategory> lowCategoryOpt = lowCategoryService.getLowCategoryById(lowCategoryId);
                if (lowCategoryOpt.isPresent()) {
                    LowCategory lowCategory = lowCategoryOpt.get();
                    treatTime = lowCategory.getTreatTime();
                    breakTime = lowCategory.getBreakTime();
                    price1 = lowCategory.getPrice1();
                }
            }

            List<String> availableTimes = getAvailableTimeSlots(doctorId, date, time, treatTime, breakTime, isExtended);

            // Add all times to distinct set
            allTimesSet.addAll(availableTimes);

            // Get doctor name
            Optional<User> userOpt = userRepository.findById(doctorId);
            String doctorName = userOpt.map(u -> (u.getFirstname() + " " + u.getLastname()).trim())
                    .orElse("Unknown Doctor");

            // Get doctor speciality
            String doctorSpeciality = "";
            if (userOpt.isPresent()) {
                String specialityId = userOpt.get().getSpeciality();
                if (specialityId != null && !specialityId.trim().isEmpty()) {
                    try {
                        Long specId = Long.parseLong(specialityId.trim());
                        Optional<DoctorType> doctorTypeOpt = doctorTypeService.getDoctorTypeById(specId);
                        if (doctorTypeOpt.isPresent()) {
                            doctorSpeciality = doctorTypeOpt.get().getNameUz();
                        }
                    } catch (NumberFormatException e) {
                        // Invalid speciality ID
                    }
                }
            }

            // Get doctor working hours for this date
            String doctorWorkingHours = "";
            Optional<DoctorsWH> doctorsWHOpt = doctorsWHRepository.findByUserId(doctorId);
            if (doctorsWHOpt.isPresent()) {
                DoctorsWH doctorsWH = doctorsWHOpt.get();
                DayOfWeek dayOfWeek = date.getDayOfWeek();
                LocalTime startTime = null;
                LocalTime endTime = null;

                switch (dayOfWeek) {
                    case MONDAY:
                        startTime = doctorsWH.getMondayStartTime();
                        endTime = doctorsWH.getMondayEndTime();
                        break;
                    case TUESDAY:
                        startTime = doctorsWH.getTuesdayStartTime();
                        endTime = doctorsWH.getTuesdayEndTime();
                        break;
                    case WEDNESDAY:
                        startTime = doctorsWH.getWednesdayStartTime();
                        endTime = doctorsWH.getWednesdayEndTime();
                        break;
                    case THURSDAY:
                        startTime = doctorsWH.getThursdayStartTime();
                        endTime = doctorsWH.getThursdayEndTime();
                        break;
                    case FRIDAY:
                        startTime = doctorsWH.getFridayStartTime();
                        endTime = doctorsWH.getFridayEndTime();
                        break;
                    case SATURDAY:
                        startTime = doctorsWH.getSaturdayStartTime();
                        endTime = doctorsWH.getSaturdayEndTime();
                        break;
                    case SUNDAY:
                        startTime = doctorsWH.getSundayStartTime();
                        endTime = doctorsWH.getSundayEndTime();
                        break;
                }

                if (startTime != null && endTime != null) {
                    DateTimeFormatter formatter = DateTimeFormatter.ofPattern("H:mm");
                    doctorWorkingHours = startTime.format(formatter) + "-" + endTime.format(formatter);
                }
            }

            // Note: We moved the treatTime retrieval up to use it in getAvailableTimeSlots
            // So we don't need to re-fetch it here unless necessary, but existing logic
            // used it here.

            if (!availableTimes.isEmpty()) {
                doctorsList.add(new DoctorAvailableTimesResponse(
                        doctorId, doctorName, availableTimes,
                        doctorSpeciality, doctorWorkingHours, treatTime, price1));
            }
        }

        // Convert distinct times set to sorted list
        List<String> allTimes = new ArrayList<>(allTimesSet);
        allTimes.sort((a, b) -> {
            try {
                String[] partsA = a.split(":");
                String[] partsB = b.split(":");
                int hourA = Integer.parseInt(partsA[0]);
                int minA = partsA.length > 1 ? Integer.parseInt(partsA[1]) : 0;
                int hourB = Integer.parseInt(partsB[0]);
                int minB = partsB.length > 1 ? Integer.parseInt(partsB[1]) : 0;
                int timeA = hourA * 60 + minA;
                int timeB = hourB * 60 + minB;
                return Integer.compare(timeA, timeB);
            } catch (Exception e) {
                return a.compareTo(b);
            }
        });
        result.put("times", allTimes);

        // Format date as string key
        String dateKey = date.toString();
        result.put(dateKey, doctorsList);

        return result;
    }

    /**
     * Get available time slots for a specific doctor with their services
     * 
     * @param doctorId Doctor's user ID
     * @param date     Date to check availability
     * @param time     Optional time filter (24 hourly format)
     * @return Map with dates, times, doctor info, and services by category
     */
    /**
     * Shifokor tanlanganda har doim yangi bo'sh vaqtlar (cache ishlatilmaydi —
     * "band" xato kamayadi).
     */
    public Map<String, Object> getAvailableTimeSlotsByDoctorId(String doctorId, LocalDate date, String time,
            Boolean isExtended) {
        Map<String, Object> result = new HashMap<>();
        boolean liveBookingMode = Boolean.TRUE.equals(isExtended);
        Set<String> enabledGlobalDays = loadEnabledGlobalOnlineDays();
        Map<String, Set<String>> doctorEnabledDays = loadDoctorEnabledOnlineDays(List.of(doctorId));

        // Generate dates list: from current date to 5 working days ahead
        List<String> dates = new ArrayList<>();
        LocalDate today = LocalDate.now();

        if (liveBookingMode) {
            for (int i = 0; i < 5; i++) {
                dates.add(today.plusDays(i).toString());
            }
        } else {
            // Fetch working hours first to determine valid dates
            Optional<DoctorsWH> doctorsWHOptInit = doctorsWHRepository.findByUserId(doctorId);
            int daysFound = 0;
            int daysChecked = 0;
            // Check up to 30 days ahead to find 5 working days (prevent infinite loop)
            while (daysFound < 5 && daysChecked < 30) {
                LocalDate currentDate = today.plusDays(daysChecked);
                boolean isWorkingDay = true; // Default to true if no WH found (fallback)
                boolean isOnlineDay = isDoctorOnlineEnabledOnDate(doctorId, currentDate, enabledGlobalDays,
                        doctorEnabledDays);

                if (doctorsWHOptInit.isPresent()) {
                    DoctorsWH wh = doctorsWHOptInit.get();
                    DayOfWeek dow = currentDate.getDayOfWeek();
                    switch (dow) {
                        case MONDAY:
                            isWorkingDay = wh.getMonday() != null && wh.getMonday() > 0;
                            break;
                        case TUESDAY:
                            isWorkingDay = wh.getTuesday() != null && wh.getTuesday() > 0;
                            break;
                        case WEDNESDAY:
                            isWorkingDay = wh.getWednesday() != null && wh.getWednesday() > 0;
                            break;
                        case THURSDAY:
                            isWorkingDay = wh.getThursday() != null && wh.getThursday() > 0;
                            break;
                        case FRIDAY:
                            isWorkingDay = wh.getFriday() != null && wh.getFriday() > 0;
                            break;
                        case SATURDAY:
                            isWorkingDay = wh.getSaturday() != null && wh.getSaturday() > 0;
                            break;
                        case SUNDAY:
                            isWorkingDay = wh.getSunday() != null && wh.getSunday() > 0;
                            break;
                    }
                }

                if (isWorkingDay && isOnlineDay) {
                    dates.add(currentDate.toString());
                    daysFound++;
                }
                daysChecked++;
            }
        }
        result.put("dates", dates);

        // Get available times
        // Get available times
        List<String> availableTimes = (liveBookingMode
                || isDoctorOnlineEnabledOnDate(doctorId, date, enabledGlobalDays, doctorEnabledDays))
                        ? getAvailableTimeSlots(doctorId, date, time, null, null, isExtended)
                        : new ArrayList<>();
        result.put("times", availableTimes);

        // Get doctor info
        Optional<User> userOpt = userRepository.findById(doctorId);
        if (userOpt.isPresent()) {
            User doctor = userOpt.get();

            // Get doctor speciality
            String doctorSpeciality = "";
            String specialityId = doctor.getSpeciality();
            if (specialityId != null && !specialityId.trim().isEmpty()) {
                try {
                    Long specId = Long.parseLong(specialityId.trim());
                    Optional<DoctorType> doctorTypeOpt = doctorTypeService.getDoctorTypeById(specId);
                    if (doctorTypeOpt.isPresent()) {
                        doctorSpeciality = doctorTypeOpt.get().getNameUz();
                    }
                } catch (NumberFormatException e) {
                    // Invalid speciality ID
                }
            }

            // Get doctor working hours for this date
            String doctorWorkingHours = "";
            Optional<DoctorsWH> doctorsWHOpt = doctorsWHRepository.findByUserId(doctorId);
            if (doctorsWHOpt.isPresent()) {
                DoctorsWH doctorsWH = doctorsWHOpt.get();
                DayOfWeek dayOfWeek = date.getDayOfWeek();
                LocalTime startTime = null;
                LocalTime endTime = null;

                switch (dayOfWeek) {
                    case MONDAY:
                        startTime = doctorsWH.getMondayStartTime();
                        endTime = doctorsWH.getMondayEndTime();
                        break;
                    case TUESDAY:
                        startTime = doctorsWH.getTuesdayStartTime();
                        endTime = doctorsWH.getTuesdayEndTime();
                        break;
                    case WEDNESDAY:
                        startTime = doctorsWH.getWednesdayStartTime();
                        endTime = doctorsWH.getWednesdayEndTime();
                        break;
                    case THURSDAY:
                        startTime = doctorsWH.getThursdayStartTime();
                        endTime = doctorsWH.getThursdayEndTime();
                        break;
                    case FRIDAY:
                        startTime = doctorsWH.getFridayStartTime();
                        endTime = doctorsWH.getFridayEndTime();
                        break;
                    case SATURDAY:
                        startTime = doctorsWH.getSaturdayStartTime();
                        endTime = doctorsWH.getSaturdayEndTime();
                        break;
                    case SUNDAY:
                        startTime = doctorsWH.getSundayStartTime();
                        endTime = doctorsWH.getSundayEndTime();
                        break;
                }

                if (startTime != null && endTime != null) {
                    DateTimeFormatter formatter = DateTimeFormatter.ofPattern("H:mm");
                    doctorWorkingHours = startTime.format(formatter) + "-" + endTime.format(formatter);
                }
            }

            Map<String, Object> doctorInfo = new HashMap<>();
            doctorInfo.put("doctorId", doctorId);
            String doctorName = (doctor.getFirstname() + " " + doctor.getLastname()).trim();
            doctorInfo.put("doctorName", doctorName);
            doctorInfo.put("doctorSpeciality", doctorSpeciality);
            doctorInfo.put("doctorWorkingHours", doctorWorkingHours);
            result.put("doctorInfo", doctorInfo);

            // NEW: Add to date-keyed list for Frontend Compatibility
            List<DoctorAvailableTimesResponse> doctorsList = new ArrayList<>();
            // We pass null for treatTime and price1 as they are service-dependent
            doctorsList.add(new DoctorAvailableTimesResponse(
                    doctorId, doctorName, availableTimes,
                    doctorSpeciality, doctorWorkingHours, null, null));
            result.put(date.toString(), doctorsList);

            // Get doctor services
            List<DoctorServices> doctorServices = doctorServicesRepository.findByUserId(doctorId);

            // Group services by category
            Set<Long> lowCategoryIds = new HashSet<>();
            Set<Long> categoryIds = new HashSet<>();
            Set<Long> topCategoryIds = new HashSet<>();

            for (DoctorServices service : doctorServices) {
                if (service.getLowCategoryId() != null && !service.getLowCategoryId().trim().isEmpty()) {
                    try {
                        lowCategoryIds.add(Long.parseLong(service.getLowCategoryId().trim()));
                    } catch (NumberFormatException e) {
                        // Invalid ID
                    }
                }
                if (service.getCategoryId() != null && !service.getCategoryId().trim().isEmpty()) {
                    try {
                        categoryIds.add(Long.parseLong(service.getCategoryId().trim()));
                    } catch (NumberFormatException e) {
                        // Invalid ID
                    }
                }
                if (service.getTopCategoryId() != null && !service.getTopCategoryId().trim().isEmpty()) {
                    try {
                        topCategoryIds.add(Long.parseLong(service.getTopCategoryId().trim()));
                    } catch (NumberFormatException e) {
                        // Invalid ID
                    }
                }
            }

            // OPTIMIZATION: Load all categories at once to avoid N+1 query problem
            List<LowCategory> allLowCategories = lowCategoryService.getAllLowCategories();
            List<Category> allCategories = categoryService.getAllCategories();
            List<TopCategory> allTopCategories = topCategoryService.getAllTopCategories();

            // Create maps for fast lookup
            Map<Long, LowCategory> lowCategoryMap = new HashMap<>();
            for (LowCategory lowCat : allLowCategories) {
                lowCategoryMap.put(lowCat.getId(), lowCat);
            }

            Map<Long, Category> categoryMap = new HashMap<>();
            for (Category cat : allCategories) {
                categoryMap.put(cat.getId(), cat);
            }

            Map<Long, TopCategory> topCategoryMap = new HashMap<>();
            for (TopCategory topCat : allTopCategories) {
                topCategoryMap.put(topCat.getId(), topCat);
            }

            // Get LowCategories (using pre-loaded data)
            List<Map<String, Object>> lowCategoriesList = new ArrayList<>();
            for (Long lowCatId : lowCategoryIds) {
                LowCategory lowCat = lowCategoryMap.get(lowCatId);
                if (lowCat != null) {
                    Map<String, Object> lowCatMap = new HashMap<>();
                    lowCatMap.put("id", lowCat.getId());
                    lowCatMap.put("nameUz", lowCat.getNameUz());
                    lowCategoriesList.add(lowCatMap);
                }
            }
            result.put("lowCategories", lowCategoriesList);

            // Get Categories (using pre-loaded data)
            List<Map<String, Object>> categoriesList = new ArrayList<>();
            for (Long catId : categoryIds) {
                Category cat = categoryMap.get(catId);
                if (cat != null) {
                    Map<String, Object> catMap = new HashMap<>();
                    catMap.put("id", cat.getId());
                    catMap.put("nameUz", cat.getNameUz());
                    categoriesList.add(catMap);
                }
            }
            result.put("categories", categoriesList);

            // Get TopCategories (using pre-loaded data)
            List<Map<String, Object>> topCategoriesList = new ArrayList<>();
            for (Long topCatId : topCategoryIds) {
                TopCategory topCat = topCategoryMap.get(topCatId);
                if (topCat != null) {
                    Map<String, Object> topCatMap = new HashMap<>();
                    topCatMap.put("id", topCat.getId());
                    topCatMap.put("nameUz", topCat.getNameUz());
                    topCategoriesList.add(topCatMap);
                }
            }
            result.put("topCategories", topCategoriesList);
        }

        return result;
    }

    /**
     * Get available time slots by categories with enhanced response including
     * categories data
     * 
     * @param date          Date to check availability
     * @param time          Optional time filter (24 hourly format)
     * @param topCategoryId Top category ID filter
     * @param categoryId    Category ID filter
     * @param lowCategoryId Low category ID filter
     * @param lang          Language parameter for category names (uz/ru)
     * @return Map with dates, times, doctor info, and categories data
     */
    @Cacheable(value = "timeSlots", key = "'catv2-' + #date + '-' + (#time != null ? #time : '') + '-' + #topCategoryId + '-' + #categoryId + '-' + #lowCategoryId + '-' + #lang + '-' + (#doctorIdFilter != null ? #doctorIdFilter : '') + '-' + #isExtended", condition = "#doctorIdFilter == null || #doctorIdFilter.isEmpty()")
    public Map<String, Object> getAvailableTimeSlotsByCategoriesV2(
            LocalDate date, String time, Long topCategoryId, Long categoryId, Long lowCategoryId, String lang,
            String doctorIdFilter, Boolean isExtended) {

        Map<String, Object> result = new HashMap<>();
        boolean liveBookingMode = Boolean.TRUE.equals(isExtended);
        List<DoctorAvailableTimesResponse> doctorsList = new ArrayList<>();
        Set<String> allTimesSet = new HashSet<>(); // For distinct times
        Set<String> enabledGlobalDays = loadEnabledGlobalOnlineDays();

        // Generate dates list: from current date to 5 days ahead
        // IF doctorIdFilter is provided, use their specific working days
        List<String> dates = new ArrayList<>();
        LocalDate today = LocalDate.now();

        if (doctorIdFilter != null && !doctorIdFilter.trim().isEmpty()) {
            String normalizedDoctorId = doctorIdFilter.trim();
            if (liveBookingMode) {
                for (int i = 0; i < 5; i++) {
                    dates.add(today.plusDays(i).toString());
                }
            } else {
                Map<String, Set<String>> doctorEnabledDays = loadDoctorEnabledOnlineDays(List.of(normalizedDoctorId));
                // Fetch working hours first to determine valid dates for this specific doctor
                Optional<DoctorsWH> doctorsWHOptInit = doctorsWHRepository.findByUserId(normalizedDoctorId);
                int daysFound = 0;
                int daysChecked = 0;
                // Check up to 30 days ahead to find 5 working days (prevent infinite loop)
                while (daysFound < 5 && daysChecked < 30) {
                    LocalDate currentDate = today.plusDays(daysChecked);
                    boolean isWorkingDay = true; // Default to true if no WH found (fallback)
                    boolean isOnlineDay = isDoctorOnlineEnabledOnDate(
                            normalizedDoctorId, currentDate, enabledGlobalDays, doctorEnabledDays);

                    if (doctorsWHOptInit.isPresent()) {
                        DoctorsWH wh = doctorsWHOptInit.get();
                        DayOfWeek dow = currentDate.getDayOfWeek();
                        switch (dow) {
                            case MONDAY:
                                isWorkingDay = wh.getMonday() != null && wh.getMonday() > 0;
                                break;
                            case TUESDAY:
                                isWorkingDay = wh.getTuesday() != null && wh.getTuesday() > 0;
                                break;
                            case WEDNESDAY:
                                isWorkingDay = wh.getWednesday() != null && wh.getWednesday() > 0;
                                break;
                            case THURSDAY:
                                isWorkingDay = wh.getThursday() != null && wh.getThursday() > 0;
                                break;
                            case FRIDAY:
                                isWorkingDay = wh.getFriday() != null && wh.getFriday() > 0;
                                break;
                            case SATURDAY:
                                isWorkingDay = wh.getSaturday() != null && wh.getSaturday() > 0;
                                break;
                            case SUNDAY:
                                isWorkingDay = wh.getSunday() != null && wh.getSunday() > 0;
                                break;
                        }
                    }

                    if (isWorkingDay && isOnlineDay) {
                        dates.add(currentDate.toString());
                        daysFound++;
                    }
                    daysChecked++;
                }
            }
        } else {
            if (liveBookingMode) {
                for (int i = 0; i < 5; i++) {
                    dates.add(today.plusDays(i).toString());
                }
            } else {
                // For category search, show only globally enabled online weekdays.
                int daysFound = 0;
                int daysChecked = 0;
                while (daysFound < 5 && daysChecked < 30) {
                    LocalDate currentDate = today.plusDays(daysChecked);
                    String dayKey = toDayKey(currentDate.getDayOfWeek());
                    if (dayKey != null && enabledGlobalDays.contains(dayKey)) {
                        dates.add(currentDate.toString());
                        daysFound++;
                    }
                    daysChecked++;
                }
            }
        }
        result.put("dates", dates);

        // Find doctors by categories
        String topCatStr = topCategoryId != null ? String.valueOf(topCategoryId) : null;
        String catStr = categoryId != null ? String.valueOf(categoryId) : null;
        String lowCatStr = lowCategoryId != null ? String.valueOf(lowCategoryId) : null;

        long queryStartTime = System.currentTimeMillis();
        List<String> doctorIds = doctorServicesRepository.findDistinctUserIdsByCategories(
                topCatStr, catStr, lowCatStr);

        // Apply doctorIdFilter if provided.
        // Doctor mode must prioritize explicit doctor selection and not discard the
        // doctor
        // when doctor_services mapping is missing/incomplete for a selected low
        // category.
        if (doctorIdFilter != null && !doctorIdFilter.trim().isEmpty()) {
            String targetId = doctorIdFilter.trim();
            System.out.println(
                    "DEBUG: Filtering for doctorId=" + targetId + ". list contains? " + doctorIds.contains(targetId));
            doctorIds = java.util.Collections.singletonList(targetId);
        }

        // Apply online-day restrictions for the requested date:
        // 1) global online day must be enabled
        // 2) doctor must have enabled=1 for that weekday
        if (!liveBookingMode && !doctorIds.isEmpty()) {
            Map<String, Set<String>> doctorEnabledDays = loadDoctorEnabledOnlineDays(doctorIds);
            doctorIds = doctorIds.stream()
                    .filter(id -> isDoctorOnlineEnabledOnDate(id, date, enabledGlobalDays, doctorEnabledDays))
                    .collect(Collectors.toList());
        }
        long queryEndTime = System.currentTimeMillis();

        System.out.println("Found " + doctorIds.size() + " doctors for categories: top=" + topCategoryId + ", cat="
                + categoryId + ", low=" + lowCategoryId + " (query took " + (queryEndTime - queryStartTime) + "ms)");

        // Limit doctor count to prevent timeout (max 20 doctors for better performance)
        if (doctorIds.size() > 20) {
            System.out.println("Limiting doctors from " + doctorIds.size() + " to 20 to prevent timeout");
            doctorIds = doctorIds.subList(0, 20);
        }

        // Early return if no doctors found
        if (doctorIds.isEmpty()) {
            result.put("doctors", new ArrayList<>());
            result.put("times", new ArrayList<>());
            return result;
        }

        // Get treatTime and price1 and breakTime from LowCategory once (outside loop)
        Integer treatTime = null;
        Integer breakTime = null;
        Integer price1 = null;
        if (lowCategoryId != null) {
            Optional<LowCategory> lowCategoryOpt = lowCategoryService.getLowCategoryById(lowCategoryId);
            if (lowCategoryOpt.isPresent()) {
                LowCategory lowCategory = lowCategoryOpt.get();
                treatTime = lowCategory.getTreatTime();
                breakTime = lowCategory.getBreakTime();
                price1 = lowCategory.getPrice1();
            }
        }

        // Batch load all doctors at once
        List<User> allDoctors = new ArrayList<>();
        if (!doctorIds.isEmpty()) {
            allDoctors = userRepository.findAllById(doctorIds);
        }
        Map<String, User> doctorMap = new HashMap<>();
        for (User doctor : allDoctors) {
            doctorMap.put(doctor.getId(), doctor);
        }

        // Batch load all working hours at once
        List<DoctorsWH> allWorkingHours = doctorsWHRepository.findByUserIdIn(doctorIds);
        Map<String, DoctorsWH> workingHoursMap = new HashMap<>();
        for (DoctorsWH wh : allWorkingHours) {
            workingHoursMap.put(wh.getUserId(), wh);
        }

        // OPTIMIZATION: Batch load all doctor types at once to avoid N+1 query problem
        Set<Long> specialityIds = new HashSet<>();
        for (User doctor : allDoctors) {
            String specialityId = doctor.getSpeciality();
            if (specialityId != null && !specialityId.trim().isEmpty()) {
                try {
                    specialityIds.add(Long.parseLong(specialityId.trim()));
                } catch (NumberFormatException e) {
                    // Skip invalid
                }
            }
        }
        // Load all doctor types at once
        List<DoctorType> allDoctorTypes = doctorTypeService.getAllDoctorTypes();
        Map<Long, DoctorType> doctorTypeMap = new HashMap<>();
        for (DoctorType doctorType : allDoctorTypes) {
            doctorTypeMap.put(doctorType.getId(), doctorType);
        }

        // Batch load all holidays for all doctors
        List<Holiday> allHolidays = holidayRepository.findByUserIdIn(doctorIds);
        Map<String, List<Holiday>> holidaysMap = new HashMap<>();
        for (Holiday holiday : allHolidays) {
            String userId = holiday.getUserId();
            if (userId != null) {
                holidaysMap.computeIfAbsent(userId, k -> new ArrayList<>()).add(holiday);
            }
        }

        // Batch load all paid booking items for all doctors on this date
        List<BookingServiceItem> allBookings = new ArrayList<>();
        if (!doctorIds.isEmpty()) {
            LocalDateTime startOfDay = date.atStartOfDay();
            LocalDateTime startOfNextDay = date.plusDays(1).atStartOfDay();
            try {
                allBookings = bookingServiceItemRepository.findPaidByDoctorIdInAndDate(doctorIds, startOfDay,
                        startOfNextDay);

                // Also fetch main Booking records that might not have service items
                List<Booking> mainBookings = bookingRepository.findByDoctorIdInAndDate(doctorIds, startOfDay,
                        startOfNextDay);

                // EXTRA SAFETY: Filter out any deleted items
                allBookings.removeIf(item -> item.getIsDeleted() == 1);
                mainBookings.removeIf(b -> b.getIsDeleted() == 1);

                // Filter only paid and active bookings and merge if items are missing
                Map<Long, Integer> durationByLowCategory = new HashMap<>();

                for (Booking b : mainBookings) {
                    if (b.getId() != null
                            && b.getStartTime() != null
                            && b.getStatusPayment() != null
                            && b.getStatusPayment() == 1
                            && !hasServiceItemAtBookingStart(allBookings, b)) {
                        BookingServiceItem virtualItem = new BookingServiceItem();
                        virtualItem.setBookingId(b.getId());
                        virtualItem.setDoctorId(b.getDoctorId());
                        virtualItem.setStartTime(b.getStartTime());
                        virtualItem.setTopCategoryId(b.getTopCategoryId());
                        virtualItem.setCategoryId(b.getCategoryId());
                        virtualItem.setLowCategoryId(b.getLowCategoryId());

                        int duration = getDurationMinutesForLowCategory(b.getLowCategoryId(), durationByLowCategory);
                        virtualItem.setFinishTime(b.getStartTime().plusMinutes(duration));
                        allBookings.add(virtualItem);
                    }
                }
            } catch (Exception e) {
                System.err.println("Error loading booking items: " + e.getMessage());
                allBookings = new ArrayList<>();
            }
        }
        Map<String, List<BookingServiceItem>> bookingsMap = new HashMap<>();
        for (BookingServiceItem booking : allBookings) {
            String doctorId = booking.getDoctorId();
            if (doctorId != null) {
                bookingsMap.computeIfAbsent(doctorId, k -> new ArrayList<>()).add(booking);
            }
        }

        DayOfWeek dayOfWeek = date.getDayOfWeek();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("H:mm");

        // Get available times for each doctor (using batch-loaded data)
        // Limit processing time by processing only first 20 doctors
        int maxDoctorsToProcess = Math.min(doctorIds.size(), 20);
        System.out.println("Processing " + maxDoctorsToProcess + " doctors for date: " + date);

        long processingStartTime = System.currentTimeMillis();
        for (int i = 0; i < maxDoctorsToProcess; i++) {
            String doctorId = doctorIds.get(i);
            try {
                // Use optimized version with pre-loaded data
                // Get bookings for this specific doctor (already filtered by date)
                List<BookingServiceItem> doctorBookings = bookingsMap.getOrDefault(doctorId, new ArrayList<>());

                long doctorStartTime = System.currentTimeMillis();
                List<String> availableTimes = getAvailableTimeSlotsOptimized(
                        doctorId, date, time,
                        workingHoursMap.get(doctorId),
                        holidaysMap.getOrDefault(doctorId, new ArrayList<>()),
                        doctorBookings, treatTime, breakTime, isExtended);
                long doctorEndTime = System.currentTimeMillis();

                if (doctorEndTime - doctorStartTime > 1000) {
                    System.out.println("Warning: Doctor " + doctorId + " processing took "
                            + (doctorEndTime - doctorStartTime) + "ms");
                }

                // Add all times to distinct set
                allTimesSet.addAll(availableTimes);

                // Get doctor name from map
                User doctor = doctorMap.get(doctorId);
                String doctorName = doctor != null
                        ? (doctor.getFirstname() + " " + doctor.getLastname()).trim()
                        : "Unknown Doctor";

                // Get doctor speciality from map
                String doctorSpeciality = "";
                if (doctor != null) {
                    String specialityId = doctor.getSpeciality();
                    if (specialityId != null && !specialityId.trim().isEmpty()) {
                        try {
                            Long specId = Long.parseLong(specialityId.trim());
                            DoctorType doctorType = doctorTypeMap.get(specId);
                            if (doctorType != null) {
                                doctorSpeciality = doctorType.getNameUz();
                            }
                        } catch (NumberFormatException e) {
                            // Invalid speciality ID
                        }
                    }
                }

                // Get doctor working hours for this date from map
                String doctorWorkingHours = "";
                DoctorsWH doctorsWH = workingHoursMap.get(doctorId);
                if (doctorsWH != null) {
                    LocalTime workStartTime = null;
                    LocalTime workEndTime = null;

                    switch (dayOfWeek) {
                        case MONDAY:
                            workStartTime = doctorsWH.getMondayStartTime();
                            workEndTime = doctorsWH.getMondayEndTime();
                            break;
                        case TUESDAY:
                            workStartTime = doctorsWH.getTuesdayStartTime();
                            workEndTime = doctorsWH.getTuesdayEndTime();
                            break;
                        case WEDNESDAY:
                            workStartTime = doctorsWH.getWednesdayStartTime();
                            workEndTime = doctorsWH.getWednesdayEndTime();
                            break;
                        case THURSDAY:
                            workStartTime = doctorsWH.getThursdayStartTime();
                            workEndTime = doctorsWH.getThursdayEndTime();
                            break;
                        case FRIDAY:
                            workStartTime = doctorsWH.getFridayStartTime();
                            workEndTime = doctorsWH.getFridayEndTime();
                            break;
                        case SATURDAY:
                            workStartTime = doctorsWH.getSaturdayStartTime();
                            workEndTime = doctorsWH.getSaturdayEndTime();
                            break;
                        case SUNDAY:
                            workStartTime = doctorsWH.getSundayStartTime();
                            workEndTime = doctorsWH.getSundayEndTime();
                            break;
                    }

                    if (workStartTime != null && workEndTime != null) {
                        doctorWorkingHours = workStartTime.format(formatter) + "-" + workEndTime.format(formatter);
                    }
                }

                if (!availableTimes.isEmpty()) {
                    doctorsList.add(new DoctorAvailableTimesResponse(
                            doctorId, doctorName, availableTimes,
                            doctorSpeciality, doctorWorkingHours, treatTime, price1));
                }
            } catch (Exception e) {
                // Log error but continue with other doctors
                System.err.println("Error processing doctor " + doctorId + ": " + e.getMessage());
                e.printStackTrace();
            }
        }

        long processingEndTime = System.currentTimeMillis();
        System.out.println("Total time to process " + maxDoctorsToProcess + " doctors: "
                + (processingEndTime - processingStartTime) + "ms");

        // Convert distinct times set to sorted list
        List<String> allTimes = new ArrayList<>(allTimesSet);
        allTimes.sort((a, b) -> {
            try {
                String[] partsA = a.split(":");
                String[] partsB = b.split(":");
                int hourA = Integer.parseInt(partsA[0]);
                int minA = partsA.length > 1 ? Integer.parseInt(partsA[1]) : 0;
                int hourB = Integer.parseInt(partsB[0]);
                int minB = partsB.length > 1 ? Integer.parseInt(partsB[1]) : 0;
                int timeA = hourA * 60 + minA;
                int timeB = hourB * 60 + minB;
                return Integer.compare(timeA, timeB);
            } catch (Exception e) {
                return a.compareTo(b);
            }
        });
        result.put("times", allTimes);

        // Format date as string key
        String dateKey = date.toString();
        result.put(dateKey, doctorsList);

        // Add categories data
        addCategoriesData(result, lang);

        return result;
    }

    /**
     * Add categories, topCategories, and lowCategories data to the result
     * 
     * @param result The result map to add categories data to
     * @param lang   Language parameter (uz/ru)
     */
    private void addCategoriesData(Map<String, Object> result, String lang) {
        // Set default language if not provided
        if (lang == null || lang.trim().isEmpty()) {
            lang = "uz";
        }

        // Get all LowCategory records to extract distinct categories
        List<LowCategory> allLowCategories = lowCategoryService.getAllLowCategories();

        // Collect distinct categories and topCategories
        Set<Long> categoryIds = new HashSet<>();
        Set<Long> topCategoryIds = new HashSet<>();
        List<Map<String, Object>> lowCategoriesList = new ArrayList<>();

        for (LowCategory lowCategory : allLowCategories) {
            // Add to lowCategories list
            Map<String, Object> lowCatMap = new HashMap<>();
            lowCatMap.put("id", lowCategory.getId());
            if ("ru".equals(lang)) {
                lowCatMap.put("nameRu", lowCategory.getNameRu());
            } else {
                lowCatMap.put("nameUz", lowCategory.getNameUz());
            }
            // Add price and time information
            lowCatMap.put("price1", lowCategory.getPrice1());
            lowCatMap.put("price2", lowCategory.getPrice2());
            lowCatMap.put("treatTime", lowCategory.getTreatTime());
            lowCatMap.put("breakTime", lowCategory.getBreakTime());
            lowCategoriesList.add(lowCatMap);

            // Collect category and topCategory IDs
            if (lowCategory.getCategoryId() != null) {
                try {
                    Long catId = Long.parseLong(lowCategory.getCategoryId());
                    categoryIds.add(catId);
                } catch (NumberFormatException e) {
                    // Skip invalid category ID
                }
            }

            if (lowCategory.getTopCategoryId() != null) {
                try {
                    Long topCatId = Long.parseLong(lowCategory.getTopCategoryId());
                    topCategoryIds.add(topCatId);
                } catch (NumberFormatException e) {
                    // Skip invalid topCategory ID
                }
            }
        }

        // Get distinct categories
        List<Map<String, Object>> categoriesList = new ArrayList<>();
        for (Long catId : categoryIds) {
            Optional<Category> categoryOpt = categoryService.getCategoryById(catId);
            if (categoryOpt.isPresent()) {
                Category category = categoryOpt.get();
                Map<String, Object> catMap = new HashMap<>();
                catMap.put("id", category.getId());
                if ("ru".equals(lang)) {
                    catMap.put("nameRu", category.getNameRu());
                } else {
                    catMap.put("nameUz", category.getNameUz());
                }
                categoriesList.add(catMap);
            }
        }

        // Get distinct topCategories
        List<Map<String, Object>> topCategoriesList = new ArrayList<>();
        for (Long topCatId : topCategoryIds) {
            Optional<TopCategory> topCategoryOpt = topCategoryService.getTopCategoryById(topCatId);
            if (topCategoryOpt.isPresent()) {
                TopCategory topCategory = topCategoryOpt.get();
                Map<String, Object> topCatMap = new HashMap<>();
                topCatMap.put("id", topCategory.getId());
                if ("ru".equals(lang)) {
                    topCatMap.put("nameRu", topCategory.getNameRu());
                } else {
                    topCatMap.put("nameUz", topCategory.getNameUz());
                }
                topCategoriesList.add(topCatMap);
            }
        }

        result.put("categories", categoriesList);
        result.put("topCategories", topCategoriesList);
        result.put("lowCategories", lowCategoriesList);
    }

    /**
     * Get distinct categories for booking when no category filters are provided
     * 
     * @param lang Language parameter for category names (uz/ru)
     * @return Map with dates and 3 separate category objects (topCategories,
     *         categories, lowCategories)
     */
    public Map<String, Object> getDistinctCategoriesForBooking(String lang) {
        Map<String, Object> result = new HashMap<>();

        // Set default language if not provided
        if (lang == null || lang.trim().isEmpty()) {
            lang = "uz";
        }

        // Generate dates list: from current date to 5 days ahead
        List<String> dates = new ArrayList<>();
        LocalDate today = LocalDate.now();
        for (int i = 0; i < 5; i++) {
            LocalDate currentDate = today.plusDays(i);
            dates.add(currentDate.toString());
        }
        result.put("dates", dates);

        // Get all LowCategory records to extract distinct categories
        // Limit to prevent timeout if there are too many categories
        List<LowCategory> allLowCategories = lowCategoryService.getAllLowCategories();
        // Safety limit: if more than 1000 categories, take only first 1000
        if (allLowCategories.size() > 1000) {
            allLowCategories = allLowCategories.subList(0, 1000);
        }

        // Collect distinct topCategories
        Set<Long> topCategoryIds = new HashSet<>();
        List<Map<String, Object>> topCategoriesList = new ArrayList<>();

        // Collect distinct categories
        Set<Long> categoryIds = new HashSet<>();
        List<Map<String, Object>> categoriesList = new ArrayList<>();

        // Collect lowCategories
        List<Map<String, Object>> lowCategoriesList = new ArrayList<>();

        for (LowCategory lowCategory : allLowCategories) {
            // Add to lowCategories list
            Map<String, Object> lowCatMap = new HashMap<>();
            lowCatMap.put("id", lowCategory.getId());
            if ("ru".equals(lang)) {
                lowCatMap.put("nameRu", lowCategory.getNameRu());
            } else {
                lowCatMap.put("nameUz", lowCategory.getNameUz());
            }
            // Add price and time information
            lowCatMap.put("price1", lowCategory.getPrice1());
            lowCatMap.put("price2", lowCategory.getPrice2());
            lowCatMap.put("treatTime", lowCategory.getTreatTime());
            lowCatMap.put("breakTime", lowCategory.getBreakTime());
            lowCategoriesList.add(lowCatMap);

            // Collect category and topCategory IDs
            if (lowCategory.getCategoryId() != null) {
                try {
                    Long catId = Long.parseLong(lowCategory.getCategoryId());
                    categoryIds.add(catId);
                } catch (NumberFormatException e) {
                    // Skip invalid category ID
                }
            }

            if (lowCategory.getTopCategoryId() != null) {
                try {
                    Long topCatId = Long.parseLong(lowCategory.getTopCategoryId());
                    topCategoryIds.add(topCatId);
                } catch (NumberFormatException e) {
                    // Skip invalid topCategory ID
                }
            }
        }

        // OPTIMIZATION: Load all categories and topCategories at once to avoid N+1
        // query problem
        List<Category> allCategories = categoryService.getAllCategories();
        List<TopCategory> allTopCategories = topCategoryService.getAllTopCategories();

        // Create maps for fast lookup
        Map<Long, Category> categoryMap = new HashMap<>();
        for (Category cat : allCategories) {
            categoryMap.put(cat.getId(), cat);
        }

        Map<Long, TopCategory> topCategoryMap = new HashMap<>();
        for (TopCategory topCat : allTopCategories) {
            topCategoryMap.put(topCat.getId(), topCat);
        }

        // Get distinct categories with their names (using pre-loaded data)
        for (Long catId : categoryIds) {
            Category category = categoryMap.get(catId);
            if (category != null) {
                Map<String, Object> catMap = new HashMap<>();
                catMap.put("id", category.getId());
                if ("ru".equals(lang)) {
                    catMap.put("nameRu", category.getNameRu());
                } else {
                    catMap.put("nameUz", category.getNameUz());
                }
                categoriesList.add(catMap);
            }
        }

        // Get distinct topCategories with their names (using pre-loaded data)
        for (Long topCatId : topCategoryIds) {
            TopCategory topCategory = topCategoryMap.get(topCatId);
            if (topCategory != null) {
                Map<String, Object> topCatMap = new HashMap<>();
                topCatMap.put("id", topCategory.getId());
                if ("ru".equals(lang)) {
                    topCatMap.put("nameRu", topCategory.getNameRu());
                } else {
                    topCatMap.put("nameUz", topCategory.getNameUz());
                }
                topCategoriesList.add(topCatMap);
            }
        }

        // Add the 3 category objects to result
        result.put("topCategories", topCategoriesList);
        result.put("categories", categoriesList);
        result.put("lowCategories", lowCategoriesList);

        return result;
    }

    /**
     * Fix price distribution for today's bookings (one-time fix)
     * payment_type=payme -> priceElectron
     * payment_type=card -> priceCard
     * payment_type=cash -> priceCash
     */
    @Transactional
    public String fixPriceDistributionForToday() {
        LocalDate today = LocalDate.now();
        List<Booking> bookings = bookingRepository.findAllActive().stream()
                .filter(b -> {
                    if (b.getInsTime() == null)
                        return false; // Use insTime (created date) or startTime? User said "bugun"
                    // Usually "bugungi sana" refers to the booking date (startTime).
                    // Let's check both or stick to startTime as it defines the "day" of the
                    // booking.
                    // Actually, if we want to fix specific date 2026-02-05 (today), let's use
                    // startTime.
                    if (b.getStartTime() == null)
                        return false;
                    return b.getStartTime().toLocalDate().equals(today);
                })
                .collect(Collectors.toList());

        int count = 0;
        for (Booking booking : bookings) {
            boolean updated = false;
            String paymentType = booking.getPaymentType();
            Integer total = booking.getPrice();

            if (total == null || total == 0)
                continue;

            if ("payme".equalsIgnoreCase(paymentType) || "electronic".equalsIgnoreCase(paymentType)) {
                if (booking.getPriceElectron() == null || booking.getPriceElectron() == 0) {
                    booking.setPriceElectron(total);
                    booking.setPriceCash(0);
                    booking.setPriceCard(0);
                    booking.setPriceClick(0);
                    updated = true;
                }
            } else if ("click".equalsIgnoreCase(paymentType)) {
                if (booking.getPriceClick() == null || booking.getPriceClick() == 0) {
                    booking.setPriceClick(total);
                    booking.setPriceCash(0);
                    booking.setPriceCard(0);
                    booking.setPriceElectron(0);
                    updated = true;
                }
            } else if ("card".equalsIgnoreCase(paymentType)) {
                if (booking.getPriceCard() == null || booking.getPriceCard() == 0) {
                    booking.setPriceCard(total);
                    booking.setPriceCash(0);
                    booking.setPriceElectron(0);
                    booking.setPriceClick(0);
                    updated = true;
                }
            } else if ("cash".equalsIgnoreCase(paymentType)) {
                if (booking.getPriceCash() == null || booking.getPriceCash() == 0) {
                    booking.setPriceCash(total);
                    booking.setPriceCard(0);
                    booking.setPriceElectron(0);
                    booking.setPriceClick(0);
                    updated = true;
                }
            }

            if (updated) {
                bookingRepository.save(booking);
                count++;
            }
        }
        return "Fixed " + count + " bookings for date: " + today;
    }

    public String uploadClickCheckFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Fayl yuborilmadi");
        }
        if (file.getSize() > MAX_CHECK_FILE_SIZE) {
            throw new RuntimeException("Fayl hajmi 5MB dan oshmasligi kerak");
        }

        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "";
        String lower = originalName.toLowerCase();
        String extension;
        if (lower.endsWith(".jpg")) {
            extension = ".jpg";
        } else if (lower.endsWith(".jpeg")) {
            extension = ".jpeg";
        } else if (lower.endsWith(".png")) {
            extension = ".png";
        } else {
            throw new RuntimeException("Faqat .jpg, .jpeg, .png fayllarga ruxsat beriladi");
        }

        try {
            byte[] bytes = file.getBytes();
            MessageDigest md = MessageDigest.getInstance("MD5");
            byte[] hash = md.digest(bytes);
            StringBuilder sb = new StringBuilder();
            for (byte b : hash) {
                sb.append(String.format("%02x", b));
            }
            String fileName = sb.toString() + extension;

            Path uploadPath = Paths.get(CHECK_UPLOAD_DIR);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            Path filePath = uploadPath.resolve(fileName);
            if (!Files.exists(filePath)) {
                file.transferTo(filePath);
            }
            return fileName;
        } catch (Exception e) {
            throw new RuntimeException("Faylni saqlashda xatolik: " + e.getMessage());
        }
    }

    private void updatePatientInfo(Booking booking) {
        if (booking.getPatientId() == null)
            return;

        userRepository.findById(booking.getPatientId()).ifPresent(patient -> {
            boolean changed = false;

            // Name update
            if (booking.getPatientName() != null && !booking.getPatientName().trim().isEmpty()) {
                Map<String, String> nameParts = parseUzbekName(booking.getPatientName());
                String f = nameParts.getOrDefault("firstname", "");
                String l = nameParts.getOrDefault("lastname", "");
                String m = nameParts.getOrDefault("middlename", "");

                if (!f.isEmpty() && !f.equals(patient.getFirstname())) {
                    patient.setFirstname(f);
                    changed = true;
                }
                if (!l.isEmpty() && !l.equals(patient.getLastname())) {
                    patient.setLastname(l);
                    changed = true;
                }
                if (!m.isEmpty() && !m.equals(patient.getMiddlename())) {
                    patient.setMiddlename(m);
                    changed = true;
                }
            }

            // Phone update
            if (booking.getPatientPhone() != null && !booking.getPatientPhone().isEmpty()
                    && !booking.getPatientPhone().equals(patient.getPhone())) {
                patient.setPhone(booking.getPatientPhone());
                changed = true;
            }

            // Birth Date update
            if (booking.getPatientBirthDate() != null && !booking.getPatientBirthDate().trim().isEmpty()) {
                String newDate = uz.education.util.DateUtils.normalizeDate(booking.getPatientBirthDate());
                if (newDate != null && !newDate.equals(patient.getBirthDate())) {
                    patient.setBirthDate(newDate);
                    changed = true;
                }
            }

            // Gender update
            if (booking.getPatientGender() != null && !booking.getPatientGender().isEmpty()
                    && !booking.getPatientGender().equals(patient.getGender())) {
                patient.setGender(booking.getPatientGender());
                changed = true;
            }

            if (changed) {
                userRepository.save(patient);
            }
        });
    }

    public List<BookingHistoryDto> getHistoryByBookingId(String bookingId) {
        List<BookingHistory> historyList = bookingHistoryRepository.findAllByBookingIdOrderByCreatedAtDesc(bookingId);

        // Collect all user IDs
        Set<String> userIds = historyList.stream()
                .map(BookingHistory::getCreatedBy)
                .filter(id -> id != null && !id.isEmpty())
                .collect(Collectors.toSet());

        // Fetch users
        Map<String, String> userNames = new HashMap<>();
        if (!userIds.isEmpty()) {
            // First try to fetch by ID (assuming they are UUIDs)
            List<User> usersById = userRepository.findAllById(userIds);
            for (User user : usersById) {
                String fullName = (user.getFirstname() != null ? user.getFirstname() : "") + " " +
                        (user.getLastname() != null ? user.getLastname() : "");
                userNames.put(user.getId(), fullName.trim());
            }

            // Identify which IDs were not found (potentially they are logins)
            Set<String> notFoundIds = new HashSet<>(userIds);
            notFoundIds.removeAll(userNames.keySet());

            if (!notFoundIds.isEmpty()) {
                List<User> usersByLogin = userRepository.findByLoginIn(notFoundIds);
                for (User user : usersByLogin) {
                    String fullName = (user.getFirstname() != null ? user.getFirstname() : "") + " " +
                            (user.getLastname() != null ? user.getLastname() : "");
                    // Map the login (which was the 'id' in history) to the full name
                    userNames.put(user.getLogin(), fullName.trim());
                }
            }
        }

        // Map to DTO
        return historyList.stream().map(h ->

        {
            String fullName = userNames.getOrDefault(h.getCreatedBy(), h.getCreatedBy());
            return BookingHistoryDto.builder()
                    .id(h.getId())
                    .bookingId(h.getBookingId())
                    .actionType(h.getActionType())
                    .oldValue(h.getOldValue())
                    .newValue(h.getNewValue())
                    .description(h.getDescription())
                    .createdAt(h.getCreatedAt())
                    .createdBy(h.getCreatedBy())
                    .userFullName(fullName)
                    .partnerId(h.getPartnerId())
                    .build();
        }).collect(Collectors.toList());
    }

    private List<String> getServiceItemDescriptions(List<BookingServiceItem> items) {
        if (items == null || items.isEmpty()) {
            return new ArrayList<>();
        }

        // Filter out deleted items
        List<BookingServiceItem> activeItems = items.stream()
                .filter(item -> item != null && item.getIsDeleted() == 0)
                .collect(Collectors.toList());

        if (activeItems.isEmpty()) {
            return new ArrayList<>();
        }

        List<Long> lowCategoryIds = activeItems.stream()
                .map(BookingServiceItem::getLowCategoryId)
                .filter(id -> id != null)
                .collect(Collectors.toList());

        Map<Long, String> categoryNames = new HashMap<>();
        if (!lowCategoryIds.isEmpty()) {
            List<LowCategory> lowCategories = lowCategoryRepository.findAllById(lowCategoryIds);
            for (LowCategory lc : lowCategories) {
                categoryNames.put(lc.getId(), lc.getNameUz());
            }
        }

        List<String> result = new ArrayList<>();
        for (BookingServiceItem item : activeItems) {
            String name = categoryNames.getOrDefault(item.getLowCategoryId(), "Nomalum xizmat");
            Integer price = item.getPrice() != null ? item.getPrice() : 0;
            result.add(name + ", narxi: " + price);
        }
        return result;
    }

    private void detectChanges(Map<String, Object> oldState, Booking newBooking, List<String> changes,
            List<String> oldValues, List<String> newValues) {
        if (newBooking == null || oldState == null)
            return;

        // 0. Service Items (Check FIRST so we can skip "Narx" if they changed)
        @SuppressWarnings("unchecked")
        List<String> oldServiceDescs = (List<String>) oldState.get("serviceDescs");
        List<String> newServiceDescs = getServiceItemDescriptions(newBooking.getServiceItems());
        boolean servicesChanged = false;
        if (oldServiceDescs == null)
            oldServiceDescs = new ArrayList<>();

        List<String> added = new ArrayList<>(newServiceDescs);
        added.removeAll(oldServiceDescs);
        List<String> removed = new ArrayList<>(oldServiceDescs);
        removed.removeAll(newServiceDescs);

        if (!added.isEmpty() || !removed.isEmpty()) {
            servicesChanged = true;
            changes.add("Xizmatlar");

            // Old Value: Show full previous state for context
            oldValues.add(!oldServiceDescs.isEmpty() ? String.join("; ", oldServiceDescs) : "yo'q");

            // New Value: Show Delta (what changed)
            List<String> delta = new ArrayList<>();
            for (String r : removed)
                delta.add("- " + r);
            for (String a : added)
                delta.add("+ " + a);
            newValues.add(String.join("; ", delta));
        }

        // 1. Doctor
        String oldDoctorId = (String) oldState.get("doctorId");
        if (newBooking.getDoctorId() != null && !newBooking.getDoctorId().equals(oldDoctorId)) {
            changes.add("Shifokor");
            oldValues.add(oldDoctorId);
            newValues.add(newBooking.getDoctorId());
        }

        // 2. Time
        LocalDateTime oldStartTime = (LocalDateTime) oldState.get("startTime");
        if (newBooking.getStartTime() != null && !newBooking.getStartTime().equals(oldStartTime)) {
            changes.add("Vaqt");
            oldValues.add(
                    oldStartTime != null ? oldStartTime.format(DateTimeFormatter.ofPattern("dd.MM HH:mm")) : "yo'q");
            newValues.add(newBooking.getStartTime().format(DateTimeFormatter.ofPattern("dd.MM HH:mm")));
        }

        // 3. Status
        Integer oldStatus = (Integer) oldState.get("status");
        if (newBooking.getStatus() != null && !newBooking.getStatus().equals(oldStatus)) {
            changes.add("Status");
            oldValues.add(String.valueOf(oldStatus));
            newValues.add(String.valueOf(newBooking.getStatus()));
        }

        // 4. Payment Status
        Integer oldStatusPayment = (Integer) oldState.get("statusPayment");
        if (newBooking.getStatusPayment() != null && !newBooking.getStatusPayment().equals(oldStatusPayment)) {
            changes.add("To'lov statusi");
            oldValues.add(oldStatusPayment == 1 ? "To'langan" : "To'lanmagan");
            newValues.add(newBooking.getStatusPayment() == 1 ? "To'langan" : "To'lanmagan");
        }

        // 5. Description
        String oldDescription = (String) oldState.get("description");
        boolean descChanged = (newBooking.getDescription() == null && oldDescription != null) ||
                (newBooking.getDescription() != null && !newBooking.getDescription().equals(oldDescription));
        if (descChanged) {
            changes.add("Izoh");
            oldValues.add(oldDescription);
            newValues.add(newBooking.getDescription());
        }

        // 6. Notes
        String oldNotes = (String) oldState.get("notes");
        boolean notesChanged = (newBooking.getNotes() == null && oldNotes != null) ||
                (newBooking.getNotes() != null && !newBooking.getNotes().equals(oldNotes));
        if (notesChanged) {
            changes.add("Xodim izohi");
            oldValues.add(oldNotes);
            newValues.add(newBooking.getNotes());
        }

        // 7. Partner
        String oldPartnerId = (String) oldState.get("partnerId");
        if (newBooking.getPartnerId() != null && !newBooking.getPartnerId().equals(oldPartnerId)) {
            changes.add("Hamkor");
            oldValues.add(oldPartnerId != null ? oldPartnerId : "yo'q");
            newValues.add(newBooking.getPartnerId());
        }

        // 8. Payment Type / Details
        String oldPaymentType = (String) oldState.get("paymentType");
        String newPaymentType = newBooking.getPaymentType();
        if (newPaymentType != null && !newPaymentType.equals(oldPaymentType)) {
            changes.add("To'lov turi");
            oldValues.add(oldPaymentType);
            newValues.add(newPaymentType);
        }

        // Prices
        if (!servicesChanged) {
            Integer oldPrice = (Integer) oldState.get("price");
            if (newBooking.getPrice() != null && !newBooking.getPrice().equals(oldPrice)) {
                changes.add("Narx");
                oldValues.add(String.valueOf(oldPrice));
                newValues.add(String.valueOf(newBooking.getPrice()));
            }
        }

        // 9. Patient Info (Name, Phone, Birth, Gender)
        if (newBooking.getPatientId() != null) {
            userRepository.findById(newBooking.getPatientId()).ifPresent(patient -> {
                // Name
                String oldFirstname = (String) oldState.get("patientFirstname");
                String oldLastname = (String) oldState.get("patientLastname");
                String oldMiddlename = (String) oldState.get("patientMiddlename");

                String newFirstname = patient.getFirstname() != null ? patient.getFirstname() : "";
                String newLastname = patient.getLastname() != null ? patient.getLastname() : "";
                String newMiddlename = patient.getMiddlename() != null ? patient.getMiddlename() : "";

                if (!newFirstname.equals(oldFirstname) || !newLastname.equals(oldLastname)
                        || !newMiddlename.equals(oldMiddlename)) {
                    changes.add("Bemor FIO");
                    oldValues.add(oldLastname + " " + oldFirstname + " " + oldMiddlename);
                    newValues.add(newLastname + " " + newFirstname + " " + newMiddlename);
                }

                // Phone
                String oldPhone = (String) oldState.get("patientPhone");
                String newPhone = patient.getPhone() != null ? patient.getPhone() : "";
                if (!newPhone.equals(oldPhone)) {
                    changes.add("Telefon");
                    oldValues.add(oldPhone);
                    newValues.add(newPhone);
                }

                // Birth Date
                String oldBirth = (String) oldState.get("patientBirthDate");
                String newBirth = patient.getBirthDate() != null ? patient.getBirthDate() : "";
                if (!newBirth.equals(oldBirth)) {
                    changes.add("Tug'ilgan sana");
                    oldValues.add(oldBirth);
                    newValues.add(newBirth);
                }

                // Gender
                String oldGender = (String) oldState.get("patientGender");
                String newGender = patient.getGender() != null ? patient.getGender() : "";
                if (!newGender.equals(oldGender)) {
                    changes.add("Jinsi");
                    oldValues.add(oldGender);
                    newValues.add(newGender);
                }
            });
        }
    }

    private void logHistory(Map<String, Object> oldState, Booking newBooking, String actionType, String modifiedBy) {
        List<String> changes = new ArrayList<>();
        List<String> oldValues = new ArrayList<>();
        List<String> newValues = new ArrayList<>();

        detectChanges(oldState, newBooking, changes, oldValues, newValues);

        if (changes.isEmpty()) {
            if ("UPDATE".equals(actionType))
                return;
            // For other types (like DELETE), log the action itself
            bookingHistoryRepository.save(BookingHistory.builder()
                    .bookingId(newBooking.getId())
                    .actionType(actionType)
                    .description(actionType)
                    .createdBy(modifiedBy)
                    .partnerId(newBooking.getPartnerId())
                    .build());
            return;
        }

        for (int i = 0; i < changes.size(); i++) {
            bookingHistoryRepository.save(BookingHistory.builder()
                    .bookingId(newBooking.getId())
                    .actionType(actionType)
                    .description(changes.get(i))
                    .oldValue(oldValues.get(i))
                    .newValue(newValues.get(i))
                    .createdBy(modifiedBy)
                    .partnerId(newBooking.getPartnerId())
                    .build());
        }
    }

    private void logHistoryForReissue(Map<String, Object> oldState, Booking newBooking, String oldBookingId,
            String modifiedBy) {
        List<String> changes = new ArrayList<>();
        List<String> oldValues = new ArrayList<>();
        List<String> newValues = new ArrayList<>();

        detectChanges(oldState, newBooking, changes, oldValues, newValues);

        if (changes.isEmpty()) {
            bookingHistoryRepository.save(BookingHistory.builder()
                    .bookingId(newBooking.getId())
                    .actionType("REISSUE")
                    .description("Qayta yaratildi (o'zgarishsiz)")
                    .createdBy(modifiedBy)
                    .partnerId(newBooking.getPartnerId())
                    .build());
            return;
        }

        for (int i = 0; i < changes.size(); i++) {
            bookingHistoryRepository.save(BookingHistory.builder()
                    .bookingId(newBooking.getId())
                    .actionType("REISSUE")
                    .description(changes.get(i))
                    .oldValue(oldValues.get(i))
                    .newValue(newValues.get(i))
                    .createdBy(modifiedBy)
                    .partnerId(newBooking.getPartnerId())
                    .build());
        }
    }

    @Transactional
    public Map<String, Object> changePatient(String bookingId, ChangeBookingPatientRequest request) {
        Booking booking = bookingRepository.findById(bookingId).orElse(null);
        if (booking == null)
            return null;

        User patient;

        String targetPatientId = request.getPatientId();
        System.out.println("DEBUG changePatient: incoming request -> " +
                "patientId=" + request.getPatientId() +
                ", firstname=" + request.getFirstname() +
                ", lastname=" + request.getLastname() +
                ", middlename=" + request.getMiddlename());

        if ((targetPatientId == null || targetPatientId.trim().isEmpty()) && booking.getPatientId() != null) {
            targetPatientId = booking.getPatientId();
            System.out.println("DEBUG changePatient: using booking's patientId=" + targetPatientId);
        }

        if (targetPatientId != null && !targetPatientId.trim().isEmpty()) {
            // Use existing patient
            patient = userRepository.findById(targetPatientId)
                    .orElseThrow(() -> new RuntimeException("Bemor topilmadi"));
            boolean updated = false;

            if (request.getFirstname() != null && !request.getFirstname().equals(patient.getFirstname())) {
                patient.setFirstname(request.getFirstname());
                updated = true;
            }
            if (request.getLastname() != null && !request.getLastname().equals(patient.getLastname())) {
                patient.setLastname(request.getLastname());
                updated = true;
            }
            if (request.getMiddlename() != null && !request.getMiddlename().equals(patient.getMiddlename())) {
                patient.setMiddlename(request.getMiddlename());
                updated = true;
            }
            if (request.getPhone() != null && !request.getPhone().equals(patient.getPhone())) {
                patient.setPhone(request.getPhone());
                updated = true;
            }
            if (request.getGender() != null && !request.getGender().isEmpty()
                    && !request.getGender().equals(patient.getGender())) {
                patient.setGender(request.getGender());
                updated = true;
            }
            if (request.getBirthDate() != null && !request.getBirthDate().isEmpty()
                    && !request.getBirthDate().equals(patient.getBirthDate())) {
                patient.setBirthDate(request.getBirthDate());
                updated = true;
            }

            System.out.println("DEBUG changePatient: updated=" + updated + " final patient state -> " +
                    "firstname=" + patient.getFirstname() +
                    ", lastname=" + patient.getLastname() +
                    ", middlename=" + patient.getMiddlename());

            if (updated) {
                patient = userRepository.save(patient);
            }
        } else {
            // Create new patient
            String login = request.getPhone() != null && !request.getPhone().isEmpty() ? request.getPhone()
                    : "user_" + System.currentTimeMillis();

            // Generate basic unique login if phone is already taken
            if (userRepository.findByLogin(login).isPresent()) {
                login = login + "_" + System.currentTimeMillis();
            }

            patient = User.builder()
                    .firstname(request.getFirstname() != null ? request.getFirstname() : "")
                    .lastname(request.getLastname() != null ? request.getLastname() : "")
                    .middlename(request.getMiddlename() != null ? request.getMiddlename() : "")
                    .phone(request.getPhone() != null ? request.getPhone() : "")
                    .gender(request.getGender() != null ? request.getGender() : "")
                    .birthDate(request.getBirthDate() != null ? request.getBirthDate() : "")
                    .userType("patient")
                    .login(login)
                    .password("$2a$10$wTfVn9R.B/P6dIqzUvO0d.E5uAHzbUoM8AOVVpW6B2V6P5wQZ0v4O") // Default '123456'
                                                                                              // encoded
                    .build();
            patient = userRepository.save(patient);
        }

        booking.setPatient(patient);
        booking.setPatientId(patient.getId());
        Booking savedBooking = bookingRepository.save(booking);

        return getEnhancedBookingById(savedBooking.getId());
    }
}
