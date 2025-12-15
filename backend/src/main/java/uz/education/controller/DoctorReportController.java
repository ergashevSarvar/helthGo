package uz.education.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.entity.DoctorReport;
import uz.education.response.ApiResponse;
import uz.education.services.DoctorReportService;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/doctor-report")
@RequiredArgsConstructor
public class DoctorReportController {

    private final DoctorReportService doctorReportService;

    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<DoctorReport>>> getAllDoctorReports() {
        try {
            List<DoctorReport> reports = doctorReportService.getAllDoctorReports();
            return ResponseEntity.ok(ApiResponse.success(reports));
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
            return ResponseEntity.ok(ApiResponse.success(reports));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, "Doctor reportlarni olishda xatolik: " + e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<DoctorReport>> getDoctorReportById(@PathVariable Long id) {
        try {
            Optional<DoctorReport> report = doctorReportService.getDoctorReportById(id);
            if (report.isPresent()) {
                return ResponseEntity.ok(ApiResponse.success(report.get()));
            } else {
                return ResponseEntity.ok(ApiResponse.error(404, "Doctor report topilmadi"));
            }
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, "Doctor reportni olishda xatolik: " + e.getMessage()));
        }
    }

    @GetMapping("/by-doctor/{doctorId}")
    public ResponseEntity<ApiResponse<List<DoctorReport>>> getDoctorReportsByDoctorId(@PathVariable String doctorId) {
        try {
            List<DoctorReport> reports = doctorReportService.getDoctorReportsByDoctorId(doctorId);
            return ResponseEntity.ok(ApiResponse.success(reports));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, "Doctor reportlarni olishda xatolik: " + e.getMessage()));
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
            return ResponseEntity.ok(ApiResponse.success(reports));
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
            return ResponseEntity.ok(ApiResponse.success(savedReport));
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
                return ResponseEntity.ok(ApiResponse.success(updatedReport));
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
    public ResponseEntity<ApiResponse<Object>> getDoctorStatistics(@PathVariable String doctorId) {
        try {
            Double totalSumma = doctorReportService.getTotalSummaByDoctorId(doctorId);
            Double naqdSumma = doctorReportService.getTotalSummaByDoctorIdAndPaidType(doctorId, "naqd");
            Double electronSumma = doctorReportService.getTotalSummaByDoctorIdAndPaidType(doctorId, "electron");

            Object statistics = new Object() {
                public final Double totalSumma = totalSumma;
                public final Double naqdSumma = naqdSumma;
                public final Double electronSumma = electronSumma;
            };

            return ResponseEntity.ok(ApiResponse.success(statistics));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, "Statistikani olishda xatolik: " + e.getMessage()));
        }
    }
}