package uz.education.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import uz.education.dto.ApiResponse;
import uz.education.dto.BookingRequest;
import uz.education.dto.ChangeBookingPatientRequest;
import uz.education.entity.Booking;
import uz.education.entity.BookingHistory;
import uz.education.services.BookingService;

import uz.education.entity.User;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/booking")
@CrossOrigin(origins = { "http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz",
        "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz",
        "http://www.mctac.uz" }, allowCredentials = "true")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    private Boolean sanitizeExtendedFlag(Boolean isExtended) {
        if (!Boolean.TRUE.equals(isExtended)) {
            return false;
        }
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof User) {
            User user = (User) authentication.getPrincipal();
            String type = user.getUserType();
            if (type != null) {
                String normalizedType = type.trim().toLowerCase();
                if (normalizedType.equals("admin") || normalizedType.equals("superadmin")
                        || normalizedType.contains("admin")) { // Flexible check
                    return true;
                }
            }
        }
        return false;
    }

    private boolean isOrderNumberDuplicateError(Throwable error) {
        Throwable current = error;
        while (current != null) {
            String msg = current.getMessage();
            if (msg != null) {
                String lower = msg.toLowerCase();
                if (lower.contains("order_number_already_exists")
                        || lower.contains("ukbd3wjryyq8dfo5vs2x6ppp5j3")
                        || (lower.contains("duplicate key value")
                                && lower.contains("doctor_id")
                                && lower.contains("order_date")
                                && lower.contains("order_number"))) {
                    return true;
                }
            }
            current = current.getCause();
        }
        return false;
    }

    @PostMapping("/save")
    public ResponseEntity<ApiResponse<Map<String, Object>>> saveBooking(@RequestBody Booking booking) {
        try {
            if (booking.getPatientId() == null || booking.getPatientId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(60, "Bemor ID kiritilishi shart"));
            }
            if (booking.getDoctorId() == null || booking.getDoctorId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(61, "Shifokor ID kiritilishi shart"));
            }
            if (booking.getLowCategoryId() == null) {
                return ResponseEntity.ok(ApiResponse.error(62, "Quyi kategoriya ID kiritilishi shart"));
            }
            // topCategoryId va categoryId endi ixtiyoriy - faqat quyi kategoriya
            // kiritilishi shart

            // Check for duplicate booking for new bookings only
            if (booking.getId() == null || booking.getId().trim().isEmpty()) {
                if (booking.getStartTime() != null) {
                    boolean hasDuplicate = bookingService.hasDuplicateBooking(booking.getPatientId(),
                            booking.getStartTime());
                    if (hasDuplicate) {
                        return ResponseEntity.ok(ApiResponse.error(67,
                                "Bu vaqtga allaqachon buyurtmangiz mavjud. Iltimos, boshqa vaqtni tanlang"));
                    }
                }
            }

            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            User currentUser = null;
            if (authentication != null && authentication.getPrincipal() instanceof User) {
                currentUser = (User) authentication.getPrincipal();
                // System.out.println("BookingController: Identified current user: " +
                // currentUser.getId() + " (" + currentUser.getLogin() + ")");
            } else {
                // System.out.println("BookingController: NO authenticated user found in
                // SecurityContext!");
            }

            Map<String, Object> savedBooking;
            if (booking.getId() != null && !booking.getId().trim().isEmpty()) {
                // Update existing booking
                if (currentUser != null) {
                    booking.setUpdUser(currentUser.getId());
                }
                savedBooking = bookingService.updateBooking(booking.getId(), booking);
                if (savedBooking != null) {
                    return ResponseEntity.ok(ApiResponse.success(savedBooking, "Booking muvaffaqiyatli yangilandi"));
                }
                return ResponseEntity.ok(ApiResponse.error(65, "Booking topilmadi"));
            } else {
                // Create new booking
                if (currentUser != null) {
                    booking.setInsUser(currentUser.getId());
                    booking.setUpdUser(currentUser.getId());
                } else {
                    // System.out.println("Warning: saveBooking (create) - No authenticated user
                    // found in context");
                }
                savedBooking = bookingService.saveBooking(booking);
                return ResponseEntity.ok(ApiResponse.success(savedBooking, "Booking muvaffaqiyatli yaratildi"));
            }
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(66, "Booking saqlashda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/upload-check")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadClickCheck(
            @RequestParam("file") MultipartFile file) {
        try {
            String fileName = bookingService.uploadClickCheckFile(file);
            return ResponseEntity.ok(ApiResponse.success(Map.of("fileName", fileName), "Fayl muvaffaqiyatli yuklandi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(66, e.getMessage()));
        }
    }

    @PostMapping("/activate")
    public ResponseEntity<ApiResponse<Map<String, Object>>> activateBooking(@RequestBody Map<String, String> request) {
        try {
            String bookingId = request.get("id");
            if (bookingId == null || bookingId.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(60, "Bron ID topilmadi"));
            }
            Map<String, Object> result = bookingService.activateBooking(bookingId);
            return ResponseEntity.ok(ApiResponse.success(result, "Bron aktivlashtirildi va navbat raqami berildi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(66, "Aktivlashtirishda xatolik: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}/change-patient")
    public ResponseEntity<ApiResponse<Map<String, Object>>> changePatient(
            @PathVariable String id,
            @RequestBody ChangeBookingPatientRequest request) {
        try {
            if (id == null || id.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(60, "Bron ID topilmadi"));
            }
            Map<String, Object> result = bookingService.changePatient(id, request);
            if (result != null) {
                return ResponseEntity.ok(ApiResponse.success(result, "Navbat bemori muvaffaqiyatli o'zgartirildi"));
            }
            return ResponseEntity.ok(ApiResponse.error(62, "Bron topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(66, "Bemorni o'zgartirishda xatolik: " + e.getMessage()));
        }
    }

    @PostMapping("/updateOrderNumber")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateOrderNumber(
            @RequestBody Map<String, Object> request) {
        try {
            String bookingId = (String) request.get("id");
            Integer orderNumber = null;
            if (request.get("orderNumber") != null) {
                try {
                    orderNumber = Integer.parseInt(request.get("orderNumber").toString());
                } catch (NumberFormatException e) {
                    return ResponseEntity.ok(ApiResponse.error(63, "Navbat raqami noto'g'ri formatda"));
                }
            }

            if (bookingId == null || bookingId.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(60, "Bron ID topilmadi"));
            }
            if (orderNumber == null) {
                return ResponseEntity.ok(ApiResponse.error(61, "Navbat raqami kiritilishi shart"));
            }

            Map<String, Object> result = bookingService.updateOrderNumber(bookingId, orderNumber);
            if (result != null) {
                return ResponseEntity.ok(ApiResponse.success(result, "Navbat raqami yangilandi"));
            }
            return ResponseEntity.ok(ApiResponse.error(62, "Bron topilmadi"));
        } catch (IllegalStateException e) {
            if (isOrderNumberDuplicateError(e)) {
                return ResponseEntity.ok(
                        ApiResponse.error(68, "Ushbu shifokor uchun bu tartib raqam allaqachon band qilingan"));
            }
            return ResponseEntity.ok(ApiResponse.error(66, "Navbat raqami yangilashda xatolik: " + e.getMessage()));
        } catch (Exception e) {
            if (isOrderNumberDuplicateError(e)) {
                return ResponseEntity.ok(
                        ApiResponse.error(68, "Ushbu shifokor uchun bu tartib raqam allaqachon band qilingan"));
            }
            return ResponseEntity.ok(ApiResponse.error(66, "Navbat raqami yangilashda xatolik: " + e.getMessage()));
        }
    }

    /**
     * Print bosilganda: start_time bo'yicha navbat joyi hisoblanib, joriy bookingga
     * bo'sh tartib raqam beriladi.
     */
    @PostMapping("/assignOrderNumberForPrint")
    public ResponseEntity<ApiResponse<Map<String, Object>>> assignOrderNumberForPrint(
            @RequestBody Map<String, String> request) {
        try {
            String bookingId = request != null ? request.get("id") : null;
            if (bookingId == null || bookingId.trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(70, "Booking ID kiritilishi shart"));
            }
            Map<String, Object> result = bookingService.assignOrderNumberForPrint(bookingId.trim());
            if (result != null) {
                return ResponseEntity.ok(ApiResponse.success(result, "Tartib raqam berildi"));
            }
            return ResponseEntity.ok(ApiResponse.error(71, "Bron topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(66, "Yangilashda xatolik: " + e.getMessage()));
        }
    }

    @PostMapping("/getRaw")
    public ResponseEntity<ApiResponse<List<Booking>>> getRawBookings(
            @RequestBody(required = false) BookingRequest request) {
        try {
            if (request == null || request.getDateFrom() == null || request.getDateTo() == null) {
                return ResponseEntity.ok(ApiResponse.error(60, "Sana oralig'i (dateFrom, dateTo) kiritilishi shart"));
            }

            // Fetch raw entities (including deleted)
            java.util.Date start = java.sql.Timestamp.valueOf(request.getDateFrom().atStartOfDay());
            java.util.Date end = java.sql.Timestamp.valueOf(request.getDateTo().atTime(23, 59, 59));

            List<Booking> rawBookings = bookingService.getRawBookingsByDateRange(start, end);

            return ResponseEntity.ok(ApiResponse.success(rawBookings, "Raw data muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(67, "Raw data olishda xatolik: " + e.getMessage()));
        }
    }

    @PostMapping("/getAll")
    public ResponseEntity<ApiResponse<?>> getAllBookings(@RequestBody(required = false) BookingRequest request) {
        try {
            List<?> bookings;

            // If dateFrom and dateTo are provided, use new filter method
            // (filters by startTime in 03:00 -> next day 03:00 window)
            if (request != null && request.getDateFrom() != null && request.getDateTo() != null) {
                bookings = bookingService.getAllBookingsWithFilters(
                        request.getDoctorId(),
                        request.getStatus(),
                        request.getStatuses(),
                        request.getStatusPayment(),
                        request.getDateFrom(),
                        request.getDateTo(),
                        request.getSearchText(),
                        request.getTopCategoryId(),
                        request.getCategoryId(),
                        request.getLowCategoryId(),
                        request.getPartnerId(),
                        request.getPatientId(),
                        request.getIsDeleted());
            }
            // If startDate and endDate are provided, use old method (filters by
            // startTime/finishedTime)
            else if (request != null && request.getStartDate() != null && request.getEndDate() != null) {
                System.out.println("DEBUG: getAllBookings (startDate/endDate) isDeleted=" + request.getIsDeleted());
                List<Booking> bookingList = bookingService.getAllBookingsByDateRange(request.getStartDate(),
                        request.getEndDate(), request.getIsDeleted());
                bookings = bookingList.stream()
                        .map(booking -> bookingService.createEnhancedBookingResponse(booking))
                        .collect(java.util.stream.Collectors.toList());
            }
            // If only filters are provided (without dates), filter by those
            else if (request != null && (request.getDoctorId() != null || request.getStatus() != null ||
                    (request.getStatuses() != null && !request.getStatuses().isEmpty()) ||
                    request.getStatusPayment() != null
                    || (request.getSearchText() != null && !request.getSearchText().trim().isEmpty()) ||
                    request.getTopCategoryId() != null || request.getCategoryId() != null
                    || request.getLowCategoryId() != null ||
                    request.getPartnerId() != null || request.getPatientId() != null
                    || request.getIsDeleted() != null)) {
                bookings = bookingService.getAllBookingsWithFilters(
                        request.getDoctorId(),
                        request.getStatus(),
                        request.getStatuses(),
                        request.getStatusPayment(),
                        null, // dateFrom
                        null, // dateTo
                        request.getSearchText(),
                        request.getTopCategoryId(),
                        request.getCategoryId(),
                        request.getLowCategoryId(),
                        request.getPartnerId(),
                        request.getPatientId(),
                        request.getIsDeleted());
            }
            // Otherwise, get all bookings
            else {
                List<Booking> bookingList = bookingService.getAllBookings();
                bookings = bookingList.stream()
                        .map(booking -> bookingService.createEnhancedBookingResponse(booking))
                        .collect(java.util.stream.Collectors.toList());
            }
            return ResponseEntity.ok(ApiResponse.success(bookings, "Booking'lar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity
                    .ok(ApiResponse.error(67, "Booking'larni olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/broadcast-qr")
    public ResponseEntity<ApiResponse<Void>> broadcastQR(@RequestBody Map<String, String> request) {
        try {
            String bookingId = request.get("bookingId");
            String qrUrl = request.get("qrUrl");

            if (bookingId == null || bookingId.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(71, "Booking ID is required"));
            }
            bookingService.broadcastQRCode(bookingId, qrUrl);
            return ResponseEntity.ok(ApiResponse.success(null, "QR Code broadcasted successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(72, "Error broadcasting QR: " + e.getMessage()));
        }
    }

    @PostMapping("/getAllByDoctorId")
    public ResponseEntity<ApiResponse<List<Booking>>> getAllByDoctorId(@RequestBody BookingRequest request) {
        try {
            if (request.getDoctorId() == null || request.getDoctorId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(68, "Shifokor ID kiritilishi shart"));
            }
            // System.out.println("DEBUG: getAllByDoctorId isDeleted=" +
            // request.getIsDeleted() + " for doctor="
            // + request.getDoctorId());
            List<Booking> bookings = bookingService.getBookingsByDoctorId(request.getDoctorId(),
                    request.getDateFrom(), request.getDateTo(), request.getIsDeleted());
            return ResponseEntity.ok(ApiResponse.success(bookings, "Shifokor booking'lari muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity
                    .ok(ApiResponse.error(69, "Shifokor booking'larini olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/getAllByDoctorIdEnhanced")
    public ResponseEntity<ApiResponse<?>> getAllByDoctorIdEnhanced(@RequestBody BookingRequest request) {
        try {
            if (request.getDoctorId() == null || request.getDoctorId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(68, "Shifokor ID kiritilishi shart"));
            }

            java.util.List<java.util.Map<String, Object>> bookings = bookingService
                    .getEnhancedBookingsByDoctorId(request.getDoctorId(), request.getDateFrom(), request.getDateTo());
            return ResponseEntity.ok(ApiResponse.success(bookings, "Shifokor bemorlari muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity
                    .ok(ApiResponse.error(69, "Shifokor bemorlarini olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/getAllByPatientId")
    public ResponseEntity<ApiResponse<?>> getAllByPatientId(@RequestBody BookingRequest request) {
        try {
            if (request.getPatientId() == null || request.getPatientId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(81, "Bemor ID kiritilishi shart"));
            }
            java.util.List<java.util.Map<String, Object>> bookings = bookingService
                    .getEnhancedBookingsByPatientId(request.getPatientId());
            return ResponseEntity.ok(ApiResponse.success(bookings, "Bemor booking'lari muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity
                    .ok(ApiResponse.error(82, "Bemor booking'larini olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/getById")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getById(@RequestBody BookingRequest request) {
        try {
            if (request.getId() == null || request.getId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(70, "Booking ID kiritilishi shart"));
            }
            // Trim booking ID to handle any whitespace issues
            String bookingId = request.getId().trim();
            Map<String, Object> booking = bookingService.getEnhancedBookingById(bookingId);
            if (booking != null) {
                return ResponseEntity.ok(ApiResponse.success(booking, "Booking muvaffaqiyatli olindi"));
            }
            return ResponseEntity.ok(ApiResponse.error(71, "Booking topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(72, "Booking olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    /**
     * Chek (qabul) uchun barcha ma'lumotlar: bemor fish, tug'ilgan kun, qabul vaqt,
     * shifokor fish, registrator va boshqalar.
     */
    @PostMapping("/getCheckData")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCheckData(@RequestBody BookingRequest request) {
        try {
            if (request.getId() == null || request.getId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(70, "Booking ID kiritilishi shart"));
            }
            String bookingId = request.getId().trim();
            Map<String, Object> checkData = bookingService.getCheckData(bookingId);
            if (checkData != null) {
                return ResponseEntity.ok(ApiResponse.success(checkData, "Chek ma'lumotlari muvaffaqiyatli olindi"));
            }
            return ResponseEntity.ok(ApiResponse.error(71, "Booking topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(72, "Chek ma'lumotlarini olishda xatolik: " + e.getMessage()));
        }
    }

    @GetMapping("/patientHistory")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPatientHistory(@RequestParam String patientId) {
        try {
            if (patientId == null || patientId.trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(80, "Bemor ID kiritilishi shart"));
            }
            Map<String, Object> data = bookingService.getPatientHistory(patientId.trim());
            return ResponseEntity.ok(ApiResponse.success(data, "Bemor tarixi olindi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(81, "Bemor tarixini olishda xatolik: " + e.getMessage()));
        }
    }

    @PostMapping("/markAsUsed")
    public ResponseEntity<ApiResponse<Map<String, Object>>> markAsUsed(@RequestBody BookingRequest request) {
        try {
            if (request.getId() == null || request.getId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(83, "Booking ID kiritilishi shart"));
            }
            // Trim booking ID to handle any whitespace issues
            String bookingId = request.getId().trim();
            Map<String, Object> booking = bookingService.markBookingAsUsed(bookingId);
            if (booking != null) {
                return ResponseEntity.ok(ApiResponse.success(booking, "Booking muvaffaqiyatli olindi"));
            }
            return ResponseEntity.ok(ApiResponse.error(84, "Ushbu buyurtma tizimda topilmadi"));
        } catch (IllegalStateException e) {
            String errorMessage = e.getMessage();
            if ("PAYMENT_NOT_PAID".equals(errorMessage)) {
                return ResponseEntity.ok(ApiResponse.error(86, "Buyurtmaga to'lov qilinmagan"));
            } else if ("ALREADY_COMPLETED".equals(errorMessage)) {
                return ResponseEntity.ok(ApiResponse.error(87, "Ushbu Buyurtma yakunlangan"));
            } else if ("ALREADY_CANCELLED".equals(errorMessage)) {
                return ResponseEntity.ok(ApiResponse.error(88, "Ushbu buyurtma bekor qilingan"));
            } else if ("ALREADY_USED".equals(errorMessage)) {
                return ResponseEntity
                        .ok(ApiResponse.error(89, "Ushbu buyurtma allaqachon yetib kelganligi belgilangan"));
            }
            return ResponseEntity.ok(ApiResponse.error(85, "Booking olishda xatolik yuz berdi: " + errorMessage));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(85, "Booking olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/toggleArrivalStatus")
    public ResponseEntity<ApiResponse<Map<String, Object>>> toggleArrivalStatus(@RequestBody BookingRequest request) {
        try {
            if (request.getId() == null || request.getId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(90, "Booking ID kiritilishi shart"));
            }
            String bookingId = request.getId().trim();
            Map<String, Object> booking = bookingService.toggleBookingArrivalStatus(bookingId);
            if (booking != null) {
                return ResponseEntity.ok(ApiResponse.success(booking, "Booking status muvaffaqiyatli yangilandi"));
            }
            return ResponseEntity.ok(ApiResponse.error(91, "Ushbu buyurtma tizimda topilmadi"));
        } catch (IllegalStateException e) {
            String errorMessage = e.getMessage();
            if ("PAYMENT_NOT_PAID".equals(errorMessage)) {
                return ResponseEntity.ok(ApiResponse.error(86, "Buyurtmaga to'lov qilinmagan"));
            } else if ("INVALID_STATUS_FOR_TOGGLE".equals(errorMessage)) {
                return ResponseEntity.ok(ApiResponse.error(92, "Ushbu holat uchun status o'zgartirib bo'lmaydi"));
            }
            return ResponseEntity.ok(ApiResponse.error(93, "Status o'zgartirishda xatolik yuz berdi: " + errorMessage));
        } catch (Exception e) {
            return ResponseEntity
                    .ok(ApiResponse.error(93, "Status o'zgartirishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/finishTreatment")
    public ResponseEntity<ApiResponse<Map<String, Object>>> finishTreatment(@RequestBody BookingRequest request) {
        try {
            if (request.getId() == null || request.getId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(94, "Booking ID kiritilishi shart"));
            }
            String bookingId = request.getId().trim();
            Map<String, Object> booking = bookingService.finishBookingTreatment(bookingId);
            if (booking != null) {
                return ResponseEntity.ok(ApiResponse.success(booking, "Treatment finished successfully"));
            }
            return ResponseEntity.ok(ApiResponse.error(95, "Booking not found or not in arrived status"));
        } catch (IllegalStateException e) {
            return ResponseEntity.ok(ApiResponse.error(96, "Error finishing treatment: " + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity
                    .ok(ApiResponse.error(97, "Error finishing treatment: " + e.getMessage()));
        }
    }

    @PostMapping("/getAvailableTimeSlots")
    public ResponseEntity<ApiResponse<?>> getAvailableTimeSlots(@RequestBody BookingRequest request) {
        try {
            // Scenario 1: userId alone
            if (request.getDoctorId() != null && !request.getDoctorId().trim().isEmpty()) {
                if (request.getDate() == null) {
                    return ResponseEntity.ok(ApiResponse.error(74, "Sana kiritilishi shart"));
                }

                // Validate date: should not be in the past
                java.time.LocalDate today = java.time.LocalDate.now();
                if (request.getDate().isBefore(today)) {
                    return ResponseEntity.ok(
                            ApiResponse.error(80, "Bugungi sanadan olindingi sana boyicha navbat olish mumkin emas"));
                }

                java.util.Map<String, Object> result = bookingService.getAvailableTimeSlotsByDoctorId(
                        request.getDoctorId(),
                        request.getDate(),
                        request.getTime(),
                        sanitizeExtendedFlag(request.getIsExtended()));

                return ResponseEntity.ok(ApiResponse.success(
                        result,
                        "Shifokor bosh vaqtlari muvaffaqiyatli olindi"));
            }

            // Scenario 2: date + categories (topCat, cat, lowCat)
            if (request.getDate() == null) {
                return ResponseEntity.ok(ApiResponse.error(74, "Sana kiritilishi shart"));
            }

            // Validate date: should not be in the past
            java.time.LocalDate today = java.time.LocalDate.now();
            if (request.getDate().isBefore(today)) {
                return ResponseEntity
                        .ok(ApiResponse.error(80, "Bugungi sanadan olindingi sana boyicha navbat olish mumkin emas"));
            }

            if (request.getTopCategoryId() == null && request.getCategoryId() == null
                    && request.getLowCategoryId() == null) {
                return ResponseEntity.ok(
                        ApiResponse.error(76, "Kamida bitta kategoriya (topCat, cat yoki lowCat) kiritilishi shart"));
            }

            java.util.Map<String, Object> result = bookingService.getAvailableTimeSlotsByCategories(
                    request.getDate(),
                    request.getTime(),
                    request.getTopCategoryId(),
                    request.getCategoryId(),
                    request.getLowCategoryId(),
                    sanitizeExtendedFlag(request.getIsExtended()));

            return ResponseEntity.ok(ApiResponse.success(
                    result,
                    "Shifokorlar bosh vaqtlari muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity
                    .ok(ApiResponse.error(75, "Bosh vaqtlarni olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/getAvailableTimeSlotsV2")
    public ResponseEntity<ApiResponse<?>> getAvailableTimeSlotsV2(@RequestBody BookingRequest request) {
        try {
            // Scenario 1: doctorId provided WITHOUT categories - use existing logic
            // If categories are also provided, use category-based search instead
            boolean hasCategories = request.getTopCategoryId() != null ||
                    request.getCategoryId() != null ||
                    request.getLowCategoryId() != null;

            if (request.getDoctorId() != null && !request.getDoctorId().trim().isEmpty() && !hasCategories) {
                if (request.getDate() == null) {
                    return ResponseEntity.ok(ApiResponse.error(74, "Sana kiritilishi shart"));
                }

                // Validate date: should not be in the past (allow today's date)
                java.time.LocalDate today = java.time.LocalDate.now();
                if (request.getDate() != null && request.getDate().isBefore(today)) {
                    return ResponseEntity.ok(
                            ApiResponse.error(80, "Bugungi sanadan olindingi sana boyicha navbat olish mumkin emas"));
                }

                java.util.Map<String, Object> result = bookingService.getAvailableTimeSlotsByDoctorId(
                        request.getDoctorId(),
                        request.getDate(),
                        request.getTime(),
                        sanitizeExtendedFlag(request.getIsExtended()));

                return ResponseEntity.ok(ApiResponse.success(
                        result,
                        "Shifokor bosh vaqtlari muvaffaqiyatli olindi"));
            }

            // Scenario 2: categories provided or no filters - return enhanced response with
            // categories
            if (request.getDate() == null) {
                return ResponseEntity.ok(ApiResponse.error(74, "Sana kiritilishi shart"));
            }

            // Validate date: should not be in the past (allow today's date)
            java.time.LocalDate today = java.time.LocalDate.now();
            if (request.getDate() != null && request.getDate().isBefore(today)) {
                return ResponseEntity
                        .ok(ApiResponse.error(80, "Bugungi sanadan olindingi sana boyicha navbat olish mumkin emas"));
            }

            // Check if no category IDs are provided - return distinct categories
            if (request.getTopCategoryId() == null && request.getCategoryId() == null
                    && request.getLowCategoryId() == null) {
                try {
                    java.util.Map<String, Object> result = bookingService
                            .getDistinctCategoriesForBooking(request.getLang());

                    return ResponseEntity.ok(ApiResponse.success(
                            result,
                            "Kategoriyalar muvaffaqiyatli olindi"));
                } catch (Exception e) {
                    System.err.println("Error in getDistinctCategoriesForBooking: " + e.getMessage());
                    e.printStackTrace();
                    return ResponseEntity
                            .ok(ApiResponse.error(75, "Kategoriyalarni olishda xatolik yuz berdi: " + e.getMessage()));
                }
            }

            // Categories provided - use existing logic
            try {
                java.util.Map<String, Object> result = bookingService.getAvailableTimeSlotsByCategoriesV2(
                        request.getDate(),
                        request.getTime(),
                        request.getTopCategoryId(),
                        request.getCategoryId(),
                        request.getLowCategoryId(),
                        request.getLang(),
                        request.getDoctorId(),
                        sanitizeExtendedFlag(request.getIsExtended()));

                return ResponseEntity.ok(ApiResponse.success(
                        result,
                        "Shifokorlar bosh vaqtlari muvaffaqiyatli olindi"));
            } catch (Exception e) {
                System.err.println("Error in getAvailableTimeSlotsByCategoriesV2: " + e.getMessage());
                e.printStackTrace();
                return ResponseEntity
                        .ok(ApiResponse.error(75, "Bosh vaqtlarni olishda xatolik yuz berdi: " + e.getMessage()));
            }
        } catch (Exception e) {
            System.err.println("Error in getAvailableTimeSlotsV2: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity
                    .ok(ApiResponse.error(75, "Bosh vaqtlarni olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/delete")
    public ResponseEntity<ApiResponse<String>> deleteBooking(@RequestBody BookingRequest request) {
        try {
            if (request.getId() == null || request.getId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(77, "Booking ID kiritilishi shart"));
            }
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            User currentUser = null;
            if (authentication != null && authentication.getPrincipal() instanceof User) {
                currentUser = (User) authentication.getPrincipal();
            }
            boolean deleted = bookingService.deleteBooking(request.getId(), request.getDescription(), currentUser);
            if (deleted) {
                return ResponseEntity.ok(ApiResponse.success("Booking muvaffaqiyatli o'chirildi"));
            } else {
                return ResponseEntity.ok(ApiResponse.error(78, "Booking topilmadi yoki allaqachon o'chirilgan"));
            }
        } catch (RuntimeException e) {
            // Handle business rule violations (like paid bookings cannot be deleted)
            return ResponseEntity.ok(ApiResponse.error(80, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(79, "Booking o'chirishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/restore")
    public ResponseEntity<ApiResponse<String>> restoreBooking(@RequestBody BookingRequest request) {
        try {
            if (request.getId() == null || request.getId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(83, "Booking ID kiritilishi shart"));
            }
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            User currentUser = null;
            if (authentication != null && authentication.getPrincipal() instanceof User) {
                currentUser = (User) authentication.getPrincipal();
            }
            boolean restored = bookingService.restoreBooking(request.getId(), currentUser);
            if (restored) {
                return ResponseEntity.ok(ApiResponse.success("Booking muvaffaqiyatli tiklandi"));
            } else {
                return ResponseEntity.ok(ApiResponse.error(84, "Booking topilmadi yoki allaqachon tiklangan"));
            }
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(85, "Booking tiklashda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @GetMapping("/fix-prices")
    public ResponseEntity<ApiResponse<String>> fixPrices() {
        try {
            String result = bookingService.fixPriceDistributionForToday();
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, "Xatolik: " + e.getMessage()));
        }
    }

    @GetMapping("/payme-status/{bookingId}")
    public ResponseEntity<ApiResponse<Map<String, String>>> checkPaymeStatus(@PathVariable String bookingId) {
        String status = bookingService.checkPaymeStatus(bookingId);
        return ResponseEntity.ok(ApiResponse.success(Map.of("status", status), "Status checked"));
    }

    /**
     * Reschedule booking to another doctor and time. Saves history to
     * BOOKING_RESCHEDULE_HISTORY.
     * Body: { "bookingId": "...", "newDoctorId": "...", "newStartTime":
     * "2026-02-05T09:00" } (ISO local)
     */
    @PostMapping("/reschedule")
    public ResponseEntity<ApiResponse<Map<String, Object>>> reschedule(@RequestBody Map<String, Object> request) {
        try {
            String bookingId = request != null ? (String) request.get("bookingId") : null;
            String newDoctorId = request != null ? (String) request.get("newDoctorId") : null;
            Object newStartTimeObj = request != null ? request.get("newStartTime") : null;
            if (bookingId == null || bookingId.trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(90, "bookingId kiritilishi shart"));
            }
            if (newDoctorId == null || newDoctorId.trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(91, "newDoctorId kiritilishi shart"));
            }
            if (newStartTimeObj == null) {
                return ResponseEntity.ok(ApiResponse.error(92, "newStartTime kiritilishi shart"));
            }
            LocalDateTime newStartTime;
            if (newStartTimeObj instanceof String) {
                String str = (String) newStartTimeObj;
                try {
                    newStartTime = LocalDateTime.parse(str.replace("Z", "").replace(" ", "T"),
                            DateTimeFormatter.ISO_LOCAL_DATE_TIME);
                } catch (Exception e) {
                    return ResponseEntity.ok(ApiResponse.error(93, "newStartTime noto'g'ri format (ISO local kerak)"));
                }
            } else {
                return ResponseEntity.ok(ApiResponse.error(93, "newStartTime matn bo'lishi kerak"));
            }
            Map<String, Object> result = bookingService.reschedule(bookingId.trim(), newDoctorId.trim(), newStartTime);
            if (result == null) {
                return ResponseEntity.ok(ApiResponse.error(94, "Bron topilmadi yoki o'chirilgan"));
            }
            return ResponseEntity.ok(ApiResponse.success(result, "Bron boshqa vaqtga ko'chirildi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(95, "Bron ko'chirishda xatolik: " + e.getMessage()));
        }
    }

    @GetMapping("/history/{id}")
    public ResponseEntity<ApiResponse<List<uz.education.dto.BookingHistoryDto>>> getHistory(@PathVariable String id) {
        List<uz.education.dto.BookingHistoryDto> history = bookingService.getHistoryByBookingId(id);
        return ResponseEntity.ok(ApiResponse.success(history, "History fetched successfully"));
    }

    @GetMapping("/getFutureCounts")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getFutureCounts() {
        try {
            Map<String, Long> counts = bookingService.getFutureBookingCounts();
            return ResponseEntity.ok(ApiResponse.success(counts, "Booking counts fetched successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(73, "Error fetching booking counts: " + e.getMessage()));
        }
    }
}
