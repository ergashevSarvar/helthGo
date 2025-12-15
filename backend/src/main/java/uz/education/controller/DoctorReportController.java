package uz.education.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.CrossOrigin;
import uz.education.entity.DoctorReport;
import uz.education.dto.ApiResponse;
import uz.education.services.DoctorReportService;

import java.util.List;
import java.util.Optional;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@RestController
@RequestMapping("/api/doctor-report")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
public class DoctorReportController {

    private final DoctorReportService doctorReportService;

    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<DoctorReport>>> getAllDoctorReports() {
        try {
            List<DoctorReport> reports = doctorReportService.getAllDoctorReports();
            return ResponseEntity.ok(ApiResponse.success(reports, "Doctor reportlar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, "Doctor reportlarni olishda xatolik: " + e.getMessage()));
        }
    }

    @GetMapping("/paginated")
    public ResponseEntity<ApiResponse<Page<DoctorReport>>> getAllDoctorReportsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        try {
            Page<DoctorReport> reports = doctorReportService.getAllDoctorReports(page, size, sortBy, sortDir);
            return ResponseEntity.ok(ApiResponse.success(reports, "Doctor reportlar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, "Doctor reportlarni olishda xatolik: " + e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<DoctorReport>> getDoctorReportById(@PathVariable Long id) {
        try {
            Optional<DoctorReport> report = doctorReportService.getDoctorReportById(id);
            if (report.isPresent()) {
                return ResponseEntity.ok(ApiResponse.success(report.get(), "Doctor report muvaffaqiyatli olindi"));
            } else {
                return ResponseEntity.ok(ApiResponse.error(404, "Doctor report topilmadi"));
            }
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, "Doctor reportni olishda xatolik: " + e.getMessage()));
        }
    }

    @GetMapping("/by-doctor/{doctorId}")
    public ResponseEntity<ApiResponse<List<DoctorReport>>> getDoctorReportsByDoctorId(
            @PathVariable String doctorId,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        try {
            List<DoctorReport> reports;
            
            if (startDate != null && endDate != null) {
                LocalDateTime start = LocalDateTime.parse(startDate + "T00:00:00");
                LocalDateTime end = LocalDateTime.parse(endDate + "T23:59:59");
                reports = doctorReportService.getDoctorReportsByDoctorIdAndDateRange(doctorId, start, end);
            } else {
                // Default: last 10 days
                LocalDateTime end = LocalDateTime.now();
                LocalDateTime start = end.minusDays(10);
                reports = doctorReportService.getDoctorReportsByDoctorIdAndDateRange(doctorId, start, end);
            }
            
            return ResponseEntity.ok(ApiResponse.success(reports, "Doctor hisobotlar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, "Doctor hisobotlarni olishda xatolik: " + e.getMessage()));
        }
    }

    @GetMapping("/by-doctor/{doctorId}/paginated")
    public ResponseEntity<ApiResponse<Page<DoctorReport>>> getDoctorReportsByDoctorIdPaginated(
            @PathVariable String doctorId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        try {
            Page<DoctorReport> reports = doctorReportService.getDoctorReportsByDoctorId(doctorId, page, size, sortBy, sortDir);
            return ResponseEntity.ok(ApiResponse.success(reports, "Doctor reportlar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, "Doctor reportlarni olishda xatolik: " + e.getMessage()));
        }
    }

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<DoctorReport>> createDoctorReport(@RequestBody DoctorReport doctorReport) {
        try {
            if (doctorReport.getDoctorId() == null || doctorReport.getDoctorId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(400, "Doctor ID majburiy"));
            }
            if (doctorReport.getSumma() == null || doctorReport.getSumma() <= 0) {
                return ResponseEntity.ok(ApiResponse.error(400, "Summa majburiy va musbat bo'lishi kerak"));
            }
            if (doctorReport.getPaidType() == null || doctorReport.getPaidType().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(400, "To'lov turi majburiy"));
            }
            if (!doctorReport.getPaidType().equals("naqd") && !doctorReport.getPaidType().equals("electron")) {
                return ResponseEntity.ok(ApiResponse.error(400, "To'lov turi 'naqd' yoki 'electron' bo'lishi kerak"));
            }

            DoctorReport savedReport = doctorReportService.saveDoctorReport(doctorReport);
            return ResponseEntity.ok(ApiResponse.success(savedReport, "Doctor report muvaffaqiyatli yaratildi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, "Doctor report yaratishda xatolik: " + e.getMessage()));
        }
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<ApiResponse<DoctorReport>> updateDoctorReport(@PathVariable Long id, @RequestBody DoctorReport doctorReport) {
        try {
            if (doctorReport.getDoctorId() == null || doctorReport.getDoctorId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(400, "Doctor ID majburiy"));
            }
            if (doctorReport.getSumma() == null || doctorReport.getSumma() <= 0) {
                return ResponseEntity.ok(ApiResponse.error(400, "Summa majburiy va musbat bo'lishi kerak"));
            }
            if (doctorReport.getPaidType() == null || doctorReport.getPaidType().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(400, "To'lov turi majburiy"));
            }
            if (!doctorReport.getPaidType().equals("naqd") && !doctorReport.getPaidType().equals("electron")) {
                return ResponseEntity.ok(ApiResponse.error(400, "To'lov turi 'naqd' yoki 'electron' bo'lishi kerak"));
            }

            DoctorReport updatedReport = doctorReportService.updateDoctorReport(id, doctorReport);
            if (updatedReport != null) {
                return ResponseEntity.ok(ApiResponse.success(updatedReport, "Doctor report muvaffaqiyatli yangilandi"));
            } else {
                return ResponseEntity.ok(ApiResponse.error(404, "Doctor report topilmadi"));
            }
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, "Doctor reportni yangilashda xatolik: " + e.getMessage()));
        }
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<ApiResponse<String>> deleteDoctorReport(@PathVariable Long id) {
        try {
            boolean deleted = doctorReportService.deleteDoctorReport(id);
            if (deleted) {
                return ResponseEntity.ok(ApiResponse.success("Doctor report muvaffaqiyatli o'chirildi"));
            } else {
                return ResponseEntity.ok(ApiResponse.error(404, "Doctor report topilmadi"));
            }
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, "Doctor reportni o'chirishda xatolik: " + e.getMessage()));
        }
    }

    @GetMapping("/statistics/{doctorId}")
    public ResponseEntity<ApiResponse<java.util.Map<String, Double>>> getDoctorStatistics(@PathVariable String doctorId) {
        try {
            Double totalSumma = doctorReportService.getTotalSummaByDoctorId(doctorId);
            Double naqdSumma = doctorReportService.getTotalSummaByDoctorIdAndPaidType(doctorId, "naqd");
            Double electronSumma = doctorReportService.getTotalSummaByDoctorIdAndPaidType(doctorId, "electron");

            java.util.Map<String, Double> statistics = new java.util.HashMap<>();
            statistics.put("totalSumma", totalSumma);
            statistics.put("naqdSumma", naqdSumma);
            statistics.put("electronSumma", electronSumma);

            return ResponseEntity.ok(ApiResponse.success(statistics, "Statistika muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, "Statistikani olishda xatolik: " + e.getMessage()));
        }
    }
}