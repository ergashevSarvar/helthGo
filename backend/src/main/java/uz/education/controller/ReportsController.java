package uz.education.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.ApiResponse;
import uz.education.services.ExcelExportService;
import uz.education.services.PdfExportService;
import uz.education.services.ReportsService;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
@RequiredArgsConstructor
public class ReportsController {

    private final ReportsService reportsService;
    private final ExcelExportService excelExportService;
    private final PdfExportService pdfExportService;

    // 1. Financial Revenue Report
    @GetMapping("/financial-revenue")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getFinancialRevenueReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getFinancialRevenueReport(startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(report, "Financial revenue report generated successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Error generating financial revenue report: " + e.getMessage()));
        }
    }

    // 2. Booking and Queue Statistics
    @GetMapping("/booking-statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getBookingStatisticsReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getBookingStatisticsReport(startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(report, "Booking statistics report generated successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Error generating booking statistics report: " + e.getMessage()));
        }
    }

    // 3. Doctor Performance Report
    @GetMapping("/doctor-performance")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDoctorPerformanceReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getDoctorPerformanceReport(startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(report, "Doctor performance report generated successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Error generating doctor performance report: " + e.getMessage()));
        }
    }

    // 4. Patient Demographics Report
    @GetMapping("/patient-demographics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPatientDemographicsReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getPatientDemographicsReport(startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(report, "Patient demographics report generated successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Error generating patient demographics report: " + e.getMessage()));
        }
    }

    // 5. Medical Reports and Diagnosis
    @GetMapping("/medical-reports")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMedicalReportsReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getMedicalReportsReport(startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(report, "Medical reports analysis generated successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Error generating medical reports analysis: " + e.getMessage()));
        }
    }

    // 6. Payment and Transaction Report
    @GetMapping("/payment-transactions")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPaymentTransactionReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getPaymentTransactionReport(startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(report, "Payment and transaction report generated successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Error generating payment and transaction report: " + e.getMessage()));
        }
    }

    // 7. Holiday and Working Hours Report
    @GetMapping("/holiday-working-hours")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getHolidayWorkingHoursReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getHolidayWorkingHoursReport(startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(report, "Holiday and working hours report generated successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Error generating holiday and working hours report: " + e.getMessage()));
        }
    }

    // 8. Clinic KPI Dashboard
    @GetMapping("/clinic-kpi")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getClinicKPIDashboard(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> dashboard = reportsService.getClinicKPIDashboard(startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(dashboard, "Clinic KPI dashboard generated successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Error generating clinic KPI dashboard: " + e.getMessage()));
        }
    }

    // Excel Export Endpoints

    @GetMapping("/financial-revenue/export/excel")
    public ResponseEntity<byte[]> exportFinancialRevenueReportExcel(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getFinancialRevenueReport(startDate, endDate);
            byte[] excelData = excelExportService.exportFinancialRevenueReport(report);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "financial_revenue_report.xlsx");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(excelData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/booking-statistics/export/excel")
    public ResponseEntity<byte[]> exportBookingStatisticsReportExcel(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getBookingStatisticsReport(startDate, endDate);
            byte[] excelData = excelExportService.exportBookingStatisticsReport(report);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "booking_statistics_report.xlsx");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(excelData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/doctor-performance/export/excel")
    public ResponseEntity<byte[]> exportDoctorPerformanceReportExcel(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getDoctorPerformanceReport(startDate, endDate);
            byte[] excelData = excelExportService.exportDoctorPerformanceReport(report);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "doctor_performance_report.xlsx");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(excelData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/patient-demographics/export/excel")
    public ResponseEntity<byte[]> exportPatientDemographicsReportExcel(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getPatientDemographicsReport(startDate, endDate);
            byte[] excelData = excelExportService.exportPatientDemographicsReport(report);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "patient_demographics_report.xlsx");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(excelData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/clinic-kpi/export/excel")
    public ResponseEntity<byte[]> exportClinicKPIDashboardExcel(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> dashboard = reportsService.getClinicKPIDashboard(startDate, endDate);
            byte[] excelData = excelExportService.exportClinicKPIDashboard(dashboard);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "clinic_kpi_dashboard.xlsx");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(excelData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // PDF Export Endpoints

    @GetMapping("/financial-revenue/export/pdf")
    public ResponseEntity<byte[]> exportFinancialRevenueReportPdf(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getFinancialRevenueReport(startDate, endDate);
            byte[] pdfData = pdfExportService.exportFinancialRevenueReport(report);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "financial_revenue_report.pdf");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/booking-statistics/export/pdf")
    public ResponseEntity<byte[]> exportBookingStatisticsReportPdf(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getBookingStatisticsReport(startDate, endDate);
            byte[] pdfData = pdfExportService.exportBookingStatisticsReport(report);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "booking_statistics_report.pdf");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/doctor-performance/export/pdf")
    public ResponseEntity<byte[]> exportDoctorPerformanceReportPdf(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getDoctorPerformanceReport(startDate, endDate);
            byte[] pdfData = pdfExportService.exportDoctorPerformanceReport(report);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "doctor_performance_report.pdf");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/patient-demographics/export/pdf")
    public ResponseEntity<byte[]> exportPatientDemographicsReportPdf(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getPatientDemographicsReport(startDate, endDate);
            byte[] pdfData = pdfExportService.exportPatientDemographicsReport(report);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "patient_demographics_report.pdf");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/clinic-kpi/export/pdf")
    public ResponseEntity<byte[]> exportClinicKPIDashboardPdf(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> dashboard = reportsService.getClinicKPIDashboard(startDate, endDate);
            byte[] pdfData = pdfExportService.exportClinicKPIDashboard(dashboard);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "clinic_kpi_dashboard.pdf");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Medical Reports Export Endpoints

    @GetMapping("/medical-reports/export/excel")
    public ResponseEntity<byte[]> exportMedicalReportsReportExcel(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getMedicalReportsReport(startDate, endDate);
            byte[] excelData = excelExportService.exportMedicalReportsReport(report);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "medical_reports_report.xlsx");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(excelData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/medical-reports/export/pdf")
    public ResponseEntity<byte[]> exportMedicalReportsReportPdf(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getMedicalReportsReport(startDate, endDate);
            byte[] pdfData = pdfExportService.exportMedicalReportsReport(report);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "medical_reports_report.pdf");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Payment Transactions Export Endpoints

    @GetMapping("/payment-transactions/export/excel")
    public ResponseEntity<byte[]> exportPaymentTransactionReportExcel(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getPaymentTransactionReport(startDate, endDate);
            byte[] excelData = excelExportService.exportPaymentTransactionReport(report);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "payment_transaction_report.xlsx");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(excelData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/payment-transactions/export/pdf")
    public ResponseEntity<byte[]> exportPaymentTransactionReportPdf(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getPaymentTransactionReport(startDate, endDate);
            byte[] pdfData = pdfExportService.exportPaymentTransactionReport(report);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "payment_transaction_report.pdf");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Holiday Working Hours Export Endpoints

    @GetMapping("/holiday-working-hours/export/excel")
    public ResponseEntity<byte[]> exportHolidayWorkingHoursReportExcel(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getHolidayWorkingHoursReport(startDate, endDate);
            byte[] excelData = excelExportService.exportHolidayWorkingHoursReport(report);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "holiday_working_hours_report.xlsx");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(excelData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/holiday-working-hours/export/pdf")
    public ResponseEntity<byte[]> exportHolidayWorkingHoursReportPdf(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            Map<String, Object> report = reportsService.getHolidayWorkingHoursReport(startDate, endDate);
            byte[] pdfData = pdfExportService.exportHolidayWorkingHoursReport(report);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "holiday_working_hours_report.pdf");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
