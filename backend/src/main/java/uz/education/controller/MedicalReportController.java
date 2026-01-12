package uz.education.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.MedicalReportRequest;
import uz.education.dto.ApiResponse;
import uz.education.entity.MedicalReport;
import uz.education.services.MedicalReportService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/medical-report")
@CrossOrigin(origins = "*")
public class MedicalReportController {

    @Autowired
    private MedicalReportService medicalReportService;

    /**
     * Yangi xulosa yaratish yoki mavjudini yangilash
     * POST /api/medical-report/save
     */
    @PostMapping("/save")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createOrUpdate(@RequestBody MedicalReportRequest request) {
        ApiResponse<Map<String, Object>> response = medicalReportService.createOrUpdate(request);
        return ResponseEntity.ok(response);
    }

    /**
     * ID bo'yicha xulosa olish
     * GET /api/medical-report/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MedicalReport>> getById(@PathVariable("id") String id) {
        ApiResponse<MedicalReport> response = medicalReportService.getById(id);
        return ResponseEntity.ok(response);
    }

    /**
     * Booking ID bo'yicha xulosa olish
     * GET /api/medical-report/by-booking/{bookingId}
     */
    @GetMapping("/by-booking/{bookingId}")
    public ResponseEntity<ApiResponse<MedicalReport>> getByBookingId(@PathVariable("bookingId") String bookingId) {
        ApiResponse<MedicalReport> response = medicalReportService.getByBookingId(bookingId);
        return ResponseEntity.ok(response);
    }

    /**
     * Doctor ID bo'yicha barcha xulosa olish
     * GET /api/medical-report/by-doctor/{doctorId}
     */
    @GetMapping("/by-doctor/{doctorId}")
    public ResponseEntity<ApiResponse<List<MedicalReport>>> getByDoctorId(@PathVariable("doctorId") String doctorId) {
        ApiResponse<List<MedicalReport>> response = medicalReportService.getByDoctorId(doctorId);
        return ResponseEntity.ok(response);
    }

    /**
     * Patient ID bo'yicha barcha xulosa olish
     * GET /api/medical-report/by-patient/{patientId}
     */
    @GetMapping("/by-patient/{patientId}")
    public ResponseEntity<ApiResponse<List<MedicalReport>>> getByPatientId(@PathVariable("patientId") String patientId) {
        ApiResponse<List<MedicalReport>> response = medicalReportService.getByPatientId(patientId);
        return ResponseEntity.ok(response);
    }

    /**
     * Public access - QR kod orqali xulosa olish (autentifikatsiyasiz)
     * GET /api/medical-report/public/{id}
     */
    @GetMapping("/public/{id}")
    public ResponseEntity<ApiResponse<MedicalReport>> getPublicById(@PathVariable("id") String id) {
        ApiResponse<MedicalReport> response = medicalReportService.getPublicById(id);
        return ResponseEntity.ok(response);
    }

    /**
     * Public access - QR kod URL uchun maxsus endpoint
     * GET /api/medical-report/byId/{id}
     */
    @GetMapping("/byId/{id}")
    public ResponseEntity<ApiResponse<MedicalReport>> getByIdPublic(@PathVariable("id") String id) {
        ApiResponse<MedicalReport> response = medicalReportService.getPublicById(id);
        return ResponseEntity.ok(response);
    }

    /**
     * Xulosa ni o'chirish (soft delete)
     * DELETE /api/medical-report/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable("id") String id) {
        ApiResponse<Void> response = medicalReportService.delete(id);
        return ResponseEntity.ok(response);
    }
}

