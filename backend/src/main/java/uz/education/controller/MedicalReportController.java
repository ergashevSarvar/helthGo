package uz.education.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.MedicalReportRequest;
import uz.education.dto.ApiResponse;
import uz.education.entity.MedicalReport;
import uz.education.services.MedicalReportService;

import java.util.HashMap;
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

    /**
     * PDF format da xulosa olish (QR kod uchun - public access)
     * GET /api/medical-report/pdf/{id}
     */
    @GetMapping("/pdf/{id}")
    public ResponseEntity<Map<String, Object>> getPdfData(@PathVariable("id") String id) {
        try {
            System.out.println("=== PDF DATA REQUEST ===");
            System.out.println("Medical Report ID: " + id);
            
            ApiResponse<MedicalReport> response = medicalReportService.getPublicById(id);
            
            if (response.getResultCode() == 0 && response.getData() != null) {
                MedicalReport report = response.getData();
                
                // PDF uchun barcha ma'lumotlarni tayyorlash
                Map<String, Object> pdfData = new HashMap<>();
                pdfData.put("id", report.getId());
                pdfData.put("patientId", report.getPatientId());
                pdfData.put("doctorId", report.getDoctorId());
                pdfData.put("bookingId", report.getBookingId());
                pdfData.put("complaints", report.getComplaints());
                pdfData.put("anamnesisMorbi", report.getAnamnesisMorbi());
                pdfData.put("anamnesisVitae", report.getAnamnesisVitae());
                pdfData.put("statusPraesensObjectivus", report.getStatusPraesensObjectivus());
                pdfData.put("statusLocalis", report.getStatusLocalis());
                pdfData.put("examination", report.getExamination());
                pdfData.put("diagnosis", report.getDiagnosis());
                pdfData.put("recommendation", report.getRecommendation());
                pdfData.put("isCompleted", report.getIsCompleted());
                pdfData.put("createdAt", report.getInsTime());
                
                System.out.println("PDF data prepared successfully");
                return ResponseEntity.ok(pdfData);
            } else {
                System.out.println("Medical report not found or not completed");
                Map<String, Object> errorData = new HashMap<>();
                errorData.put("error", "Xulosa topilmadi yoki hali yakunlanmagan");
                return ResponseEntity.status(404).body(errorData);
            }
        } catch (Exception e) {
            System.err.println("=== ERROR IN PDF DATA ===");
            System.err.println("Error: " + e.getMessage());
            e.printStackTrace();
            Map<String, Object> errorData = new HashMap<>();
            errorData.put("error", "Xatolik yuz berdi: " + e.getMessage());
            return ResponseEntity.status(500).body(errorData);
        }
    }
}

