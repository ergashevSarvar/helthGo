package uz.education.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMethod;
import uz.education.entity.DoctorReport;
import uz.education.dto.ApiResponse;
import uz.education.dto.DoctorReportRequest;
import uz.education.services.DoctorReportService;

import java.util.List;
import java.util.Optional;
import java.util.Date;
import java.util.Calendar;
import java.text.SimpleDateFormat;
import java.text.ParseException;

@RestController
@RequestMapping("/api/doctor-report")
@RequiredArgsConstructor
@CrossOrigin(origins = {"*"}, allowCredentials = "false")
public class DoctorReportController {

    private final DoctorReportService doctorReportService;

    @GetMapping("/test")
    public ResponseEntity<String> testEndpoint() {
        System.out.println("=== Test Endpoint Called ===");
        return ResponseEntity.ok("Doctor Report Controller is working!");
    }
    
    @PostMapping("/test-post")
    public ResponseEntity<String> testPostEndpoint(@RequestBody(required = false) Object body) {
        System.out.println("=== Test POST Endpoint Called ===");
        System.out.println("Request body: " + body);
        return ResponseEntity.ok("Doctor Report POST Controller is working!");
    }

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

    @PostMapping("/by-doctor")
    public ResponseEntity<ApiResponse<List<DoctorReport>>> getDoctorReportsByDoctorId(
            @RequestBody DoctorReportRequest request) {
        
        System.out.println("=== DoctorReport API Call ===");
        System.out.println("Doctor ID: " + request.getDoctorId());
        System.out.println("Start Date: " + request.getStartDate());
        System.out.println("End Date: " + request.getEndDate());
        
        String doctorId = request.getDoctorId();
        String startDate = request.getStartDate();
        String endDate = request.getEndDate();
        try {
            System.out.println("=== Processing Request ===");
            List<DoctorReport> reports;
            SimpleDateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd");
            
            if (startDate != null && endDate != null) {
                System.out.println("Using provided dates");
                try {
                    Date start = dateFormat.parse(startDate);
                    System.out.println("Parsed start date: " + start);
                    
                    // End date should be end of day (23:59:59)
                    Date end = dateFormat.parse(endDate);
                    Calendar calendar = Calendar.getInstance();
                    calendar.setTime(end);
                    calendar.set(Calendar.HOUR_OF_DAY, 23);
                    calendar.set(Calendar.MINUTE, 59);
                    calendar.set(Calendar.SECOND, 59);
                    calendar.set(Calendar.MILLISECOND, 999);
                    end = calendar.getTime();
                    System.out.println("Parsed end date: " + end);
                    
                    System.out.println("Calling service with date range");
                    reports = doctorReportService.getDoctorReportsByDoctorIdAndDateRange(doctorId, start, end);
                    System.out.println("Service returned " + reports.size() + " reports");
                } catch (ParseException pe) {
                    System.err.println("Date parse error: " + pe.getMessage());
                    return ResponseEntity.ok(ApiResponse.error(400, "Noto'g'ri sana formati: " + pe.getMessage()));
                }
            } else {
                System.out.println("Using default date range (last 10 days)");
                // Default: last 10 days
                Calendar calendar = Calendar.getInstance();
                Date end = calendar.getTime(); // Today
                calendar.add(Calendar.DAY_OF_MONTH, -10);
                Date start = calendar.getTime(); // 10 days ago
                System.out.println("Default start date: " + start);
                System.out.println("Default end date: " + end);
                
                System.out.println("Calling service with default date range");
                reports = doctorReportService.getDoctorReportsByDoctorIdAndDateRange(doctorId, start, end);
                System.out.println("Service returned " + reports.size() + " reports");
            }
            
            System.out.println("=== Request Successful ===");
            return ResponseEntity.ok(ApiResponse.success(reports, "Doctor hisobotlar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            System.err.println("=== ERROR in DoctorReportController ===");
            System.err.println("Error message: " + e.getMessage());
            System.err.println("Error class: " + e.getClass().getName());
            e.printStackTrace();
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