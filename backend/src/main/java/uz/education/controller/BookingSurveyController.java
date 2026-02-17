package uz.education.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uz.education.dto.ApiResponse;
import uz.education.services.BookingSurveyService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/booking-survey")
@CrossOrigin(origins = { "http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz",
        "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz",
        "http://www.mctac.uz" }, allowCredentials = "true")
public class BookingSurveyController {

    @Autowired
    private BookingSurveyService bookingSurveyService;

    @org.springframework.web.bind.annotation.PostMapping("/reply")
    public ResponseEntity<ApiResponse<String>> replyToSurvey(
            @org.springframework.web.bind.annotation.RequestBody java.util.Map<String, String> payload) {
        try {
            String bookingId = payload.get("bookingId");
            String text = payload.get("text");

            bookingSurveyService.sendReplyToPatient(bookingId, text);

            return ResponseEntity.ok(ApiResponse.success("Javob muvaffaqiyatli yuborildi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Xatolik: " + e.getMessage()));
        }
    }

    @GetMapping("/getAcceptedComments")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAcceptedComments(
            @org.springframework.web.bind.annotation.RequestParam(required = false) Long start,
            @org.springframework.web.bind.annotation.RequestParam(required = false) Long end,
            @org.springframework.web.bind.annotation.RequestParam(required = false) String doctorId) {
        try {
            java.util.Date startDate = (start != null) ? new java.util.Date(start) : null;
            java.util.Date endDate = (end != null) ? new java.util.Date(end) : null;

            // If doctorId is empty string, treat as null
            if (doctorId != null && doctorId.trim().isEmpty()) {
                doctorId = null;
            }

            Map<String, Object> data = bookingSurveyService.getSurveyPageData(startDate, endDate, doctorId);
            return ResponseEntity.ok(ApiResponse.success(data, "So'rovnoma ma'lumotlari muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity.ok(
                    ApiResponse.error(1, "So'rovnoma ma'lumotlarini olishda xatolik: " + e.getMessage()));
        }
    }
}
