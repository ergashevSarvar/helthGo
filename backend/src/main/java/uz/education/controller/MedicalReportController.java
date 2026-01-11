package uz.education.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.MedicalReportRequest;
import uz.education.dto.ResponseDTO;
import uz.education.services.MedicalReportService;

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
    public ResponseEntity<ResponseDTO> createOrUpdate(@RequestBody MedicalReportRequest request) {
        ResponseDTO response = medicalReportService.createOrUpdate(request);
        return ResponseEntity.ok(response);
    }

    /**
     * ID bo'yicha xulosa olish
     * GET /api/medical-report/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<ResponseDTO> getById(@PathVariable String id) {
        ResponseDTO response = medicalReportService.getById(id);
        return ResponseEntity.ok(response);
    }

    /**
     * Booking ID bo'yicha xulosa olish
     * GET /api/medical-report/by-booking/{bookingId}
     */
    @GetMapping("/by-booking/{bookingId}")
    public ResponseEntity<ResponseDTO> getByBookingId(@PathVariable String bookingId) {
        ResponseDTO response = medicalReportService.getByBookingId(bookingId);
        return ResponseEntity.ok(response);
    }

    /**
     * Doctor ID bo'yicha barcha xulosa olish
     * GET /api/medical-report/by-doctor/{doctorId}
     */
    @GetMapping("/by-doctor/{doctorId}")
    public ResponseEntity<ResponseDTO> getByDoctorId(@PathVariable String doctorId) {
        ResponseDTO response = medicalReportService.getByDoctorId(doctorId);
        return ResponseEntity.ok(response);
    }

    /**
     * Patient ID bo'yicha barcha xulosa olish
     * GET /api/medical-report/by-patient/{patientId}
     */
    @GetMapping("/by-patient/{patientId}")
    public ResponseEntity<ResponseDTO> getByPatientId(@PathVariable String patientId) {
        ResponseDTO response = medicalReportService.getByPatientId(patientId);
        return ResponseEntity.ok(response);
    }

    /**
     * Public access - QR kod orqali xulosa olish (autentifikatsiyasiz)
     * GET /api/medical-report/public/{id}
     */
    @GetMapping("/public/{id}")
    public ResponseEntity<ResponseDTO> getPublicById(@PathVariable String id) {
        ResponseDTO response = medicalReportService.getPublicById(id);
        return ResponseEntity.ok(response);
    }

    /**
     * Xulosa ni o'chirish (soft delete)
     * DELETE /api/medical-report/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ResponseDTO> delete(@PathVariable String id) {
        ResponseDTO response = medicalReportService.delete(id);
        return ResponseEntity.ok(response);
    }
}

