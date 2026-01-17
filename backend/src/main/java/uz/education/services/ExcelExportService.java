package uz.education.services;

import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import uz.education.entity.Booking;
import uz.education.entity.MedicalReport;
import uz.education.entity.Transaction;
import uz.education.entity.User;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ExcelExportService {

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    public byte[] exportFinancialRevenueReport(Map<String, Object> report) throws IOException {
        Workbook workbook = new XSSFWorkbook();
        Sheet sheet = workbook.createSheet("Financial Revenue Report");

        // Create header style
        CellStyle headerStyle = createHeaderStyle(workbook);

        int rowNum = 0;

        // Title
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("Financial Revenue Report");
        titleCell.setCellStyle(headerStyle);

        // Period
        Map<String, Object> period = (Map<String, Object>) report.get("period");
        Row periodRow = sheet.createRow(rowNum++);
        periodRow.createCell(0).setCellValue("Period: " + period.get("startDate") + " to " + period.get("endDate"));

        rowNum++; // Empty row

        // Summary
        Row summaryHeader = sheet.createRow(rowNum++);
        summaryHeader.createCell(0).setCellValue("Summary");
        summaryHeader.getCell(0).setCellStyle(headerStyle);

        Row totalRevenueRow = sheet.createRow(rowNum++);
        totalRevenueRow.createCell(0).setCellValue("Total Revenue");
        totalRevenueRow.createCell(1).setCellValue(((Number) report.get("totalRevenue")).longValue());

        Row cashRevenueRow = sheet.createRow(rowNum++);
        cashRevenueRow.createCell(0).setCellValue("Cash Revenue");
        cashRevenueRow.createCell(1).setCellValue(((Number) report.get("cashRevenue")).longValue());

        Row cardRevenueRow = sheet.createRow(rowNum++);
        cardRevenueRow.createCell(0).setCellValue("Card Revenue");
        cardRevenueRow.createCell(1).setCellValue(((Number) report.get("cardRevenue")).longValue());

        Row paymeRevenueRow = sheet.createRow(rowNum++);
        paymeRevenueRow.createCell(0).setCellValue("Payme Revenue");
        paymeRevenueRow.createCell(1).setCellValue(((Number) report.get("paymeRevenue")).longValue());

        rowNum++; // Empty row

        // Revenue by Doctor
        Row doctorHeader = sheet.createRow(rowNum++);
        doctorHeader.createCell(0).setCellValue("Revenue by Doctor");
        doctorHeader.getCell(0).setCellStyle(headerStyle);

        Row doctorSubHeader = sheet.createRow(rowNum++);
        doctorSubHeader.createCell(0).setCellValue("Doctor Name");
        doctorSubHeader.createCell(1).setCellValue("Revenue");
        doctorSubHeader.getCell(0).setCellStyle(headerStyle);
        doctorSubHeader.getCell(1).setCellStyle(headerStyle);

        @SuppressWarnings("unchecked")
        Map<String, Long> revenueByDoctor = (Map<String, Long>) report.get("revenueByDoctor");
        for (Map.Entry<String, Long> entry : revenueByDoctor.entrySet()) {
            Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue(entry.getKey());
            row.createCell(1).setCellValue(entry.getValue());
        }

        // Auto-size columns
        for (int i = 0; i < 2; i++) {
            sheet.autoSizeColumn(i);
        }

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        workbook.write(outputStream);
        workbook.close();

        return outputStream.toByteArray();
    }

    public byte[] exportBookingStatisticsReport(Map<String, Object> report) throws IOException {
        Workbook workbook = new XSSFWorkbook();
        Sheet sheet = workbook.createSheet("Booking Statistics");

        CellStyle headerStyle = createHeaderStyle(workbook);

        int rowNum = 0;

        // Title
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("Booking Statistics Report");
        titleCell.setCellStyle(headerStyle);

        // Period
        Map<String, Object> period = (Map<String, Object>) report.get("period");
        Row periodRow = sheet.createRow(rowNum++);
        periodRow.createCell(0).setCellValue("Period: " + period.get("startDate") + " to " + period.get("endDate"));

        rowNum++; // Empty row

        // Statistics
        Row statsHeader = sheet.createRow(rowNum++);
        statsHeader.createCell(0).setCellValue("Statistics");
        statsHeader.getCell(0).setCellStyle(headerStyle);

        String[] statsLabels = {"Total Bookings", "Completed Bookings", "Cancelled Bookings",
                               "Pending Bookings", "Arrived Bookings", "Average Queue Length"};
        String[] statsKeys = {"totalBookings", "completedBookings", "cancelledBookings",
                             "pendingBookings", "arrivedBookings", "averageQueueLength"};

        for (int i = 0; i < statsLabels.length; i++) {
            Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue(statsLabels[i]);
            Object value = report.get(statsKeys[i]);
            if (value instanceof Number) {
                row.createCell(1).setCellValue(((Number) value).doubleValue());
            } else {
                row.createCell(1).setCellValue(value.toString());
            }
        }

        rowNum++; // Empty row

        // Bookings by Day
        Row dayHeader = sheet.createRow(rowNum++);
        dayHeader.createCell(0).setCellValue("Bookings by Day of Week");
        dayHeader.getCell(0).setCellStyle(headerStyle);

        Row daySubHeader = sheet.createRow(rowNum++);
        daySubHeader.createCell(0).setCellValue("Day");
        daySubHeader.createCell(1).setCellValue("Count");
        daySubHeader.getCell(0).setCellStyle(headerStyle);
        daySubHeader.getCell(1).setCellStyle(headerStyle);

        @SuppressWarnings("unchecked")
        Map<String, Long> bookingsByDay = (Map<String, Long>) report.get("bookingsByDay");
        for (Map.Entry<String, Long> entry : bookingsByDay.entrySet()) {
            Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue(entry.getKey());
            row.createCell(1).setCellValue(entry.getValue());
        }

        // Auto-size columns
        for (int i = 0; i < 2; i++) {
            sheet.autoSizeColumn(i);
        }

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        workbook.write(outputStream);
        workbook.close();

        return outputStream.toByteArray();
    }

    public byte[] exportDoctorPerformanceReport(Map<String, Object> report) throws IOException {
        Workbook workbook = new XSSFWorkbook();
        Sheet sheet = workbook.createSheet("Doctor Performance");

        CellStyle headerStyle = createHeaderStyle(workbook);

        int rowNum = 0;

        // Title
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("Doctor Performance Report");
        titleCell.setCellStyle(headerStyle);

        // Period
        Map<String, Object> period = (Map<String, Object>) report.get("period");
        Row periodRow = sheet.createRow(rowNum++);
        periodRow.createCell(0).setCellValue("Period: " + period.get("startDate") + " to " + period.get("endDate"));

        rowNum++; // Empty row

        // Header
        Row dataHeader = sheet.createRow(rowNum++);
        dataHeader.createCell(0).setCellValue("Doctor Name");
        dataHeader.createCell(1).setCellValue("Booking Count");
        dataHeader.createCell(2).setCellValue("Revenue");
        dataHeader.createCell(3).setCellValue("Holidays");
        dataHeader.createCell(4).setCellValue("Working Days/Week");
        for (int i = 0; i < 5; i++) {
            dataHeader.getCell(i).setCellStyle(headerStyle);
        }

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> doctorPerformance = (List<Map<String, Object>>) report.get("doctorPerformance");
        for (Map<String, Object> performance : doctorPerformance) {
            Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue((String) performance.get("doctorName"));
            row.createCell(1).setCellValue(((Number) performance.get("bookingCount")).intValue());
            row.createCell(2).setCellValue(((Number) performance.get("revenue")).longValue());
            row.createCell(3).setCellValue(((Number) performance.get("holidays")).longValue());
            Object workingDays = performance.get("workingDaysPerWeek");
            if (workingDays != null) {
                row.createCell(4).setCellValue(((Number) workingDays).intValue());
            } else {
                row.createCell(4).setCellValue("N/A");
            }
        }

        // Auto-size columns
        for (int i = 0; i < 5; i++) {
            sheet.autoSizeColumn(i);
        }

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        workbook.write(outputStream);
        workbook.close();

        return outputStream.toByteArray();
    }

    public byte[] exportPatientDemographicsReport(Map<String, Object> report) throws IOException {
        Workbook workbook = new XSSFWorkbook();
        Sheet sheet = workbook.createSheet("Patient Demographics");

        CellStyle headerStyle = createHeaderStyle(workbook);

        int rowNum = 0;

        // Title
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("Patient Demographics Report");
        titleCell.setCellStyle(headerStyle);

        // Period
        Map<String, Object> period = (Map<String, Object>) report.get("period");
        Row periodRow = sheet.createRow(rowNum++);
        periodRow.createCell(0).setCellValue("Period: " + period.get("startDate") + " to " + period.get("endDate"));

        rowNum++; // Empty row

        // Summary
        Row summaryHeader = sheet.createRow(rowNum++);
        summaryHeader.createCell(0).setCellValue("Summary");
        summaryHeader.getCell(0).setCellStyle(headerStyle);

        String[] summaryLabels = {"Total Patients", "New Patients", "Returning Patients"};
        String[] summaryKeys = {"totalPatients", "newPatients", "returningPatients"};

        for (int i = 0; i < summaryLabels.length; i++) {
            Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue(summaryLabels[i]);
            row.createCell(1).setCellValue(((Number) report.get(summaryKeys[i])).longValue());
        }

        rowNum++; // Empty row

        // Gender Distribution
        Row genderHeader = sheet.createRow(rowNum++);
        genderHeader.createCell(0).setCellValue("Patients by Gender");
        genderHeader.getCell(0).setCellStyle(headerStyle);

        @SuppressWarnings("unchecked")
        Map<String, Long> patientsByGender = (Map<String, Long>) report.get("patientsByGender");
        for (Map.Entry<String, Long> entry : patientsByGender.entrySet()) {
            Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue(entry.getKey());
            row.createCell(1).setCellValue(entry.getValue());
        }

        rowNum++; // Empty row

        // Age Distribution
        Row ageHeader = sheet.createRow(rowNum++);
        ageHeader.createCell(0).setCellValue("Patients by Age Group");
        ageHeader.getCell(0).setCellStyle(headerStyle);

        @SuppressWarnings("unchecked")
        Map<String, Long> patientsByAge = (Map<String, Long>) report.get("patientsByAge");
        for (Map.Entry<String, Long> entry : patientsByAge.entrySet()) {
            Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue(entry.getKey());
            row.createCell(1).setCellValue(entry.getValue());
        }

        // Auto-size columns
        for (int i = 0; i < 2; i++) {
            sheet.autoSizeColumn(i);
        }

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        workbook.write(outputStream);
        workbook.close();

        return outputStream.toByteArray();
    }

    public byte[] exportClinicKPIDashboard(Map<String, Object> dashboard) throws IOException {
        Workbook workbook = new XSSFWorkbook();
        Sheet sheet = workbook.createSheet("Clinic KPI Dashboard");

        CellStyle headerStyle = createHeaderStyle(workbook);

        int rowNum = 0;

        // Title
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("Clinic KPI Dashboard");
        titleCell.setCellStyle(headerStyle);

        // Period
        Map<String, Object> period = (Map<String, Object>) dashboard.get("period");
        Row periodRow = sheet.createRow(rowNum++);
        periodRow.createCell(0).setCellValue("Period: " + period.get("startDate") + " to " + period.get("endDate"));

        rowNum++; // Empty row

        // Key Metrics
        Row metricsHeader = sheet.createRow(rowNum++);
        metricsHeader.createCell(0).setCellValue("Key Metrics");
        metricsHeader.getCell(0).setCellStyle(headerStyle);

        String[] metricsLabels = {"Total Bookings", "Total Patients", "Total Doctors", "Total Revenue"};
        String[] metricsKeys = {"totalBookings", "totalPatients", "totalDoctors", "totalRevenue"};

        for (int i = 0; i < metricsLabels.length; i++) {
            Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue(metricsLabels[i]);
            Object value = dashboard.get(metricsKeys[i]);
            if (value instanceof Number) {
                row.createCell(1).setCellValue(((Number) value).longValue());
            } else {
                row.createCell(1).setCellValue(value.toString());
            }
        }

        rowNum++; // Empty row

        // Medical Reports Completion Rate
        Row completionRow = sheet.createRow(rowNum++);
        completionRow.createCell(0).setCellValue("Medical Reports Completion Rate (%)");
        completionRow.createCell(1).setCellValue(((Number) dashboard.get("medicalReportsCompletionRate")).doubleValue());

        // Auto-size columns
        for (int i = 0; i < 2; i++) {
            sheet.autoSizeColumn(i);
        }

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        workbook.write(outputStream);
        workbook.close();

        return outputStream.toByteArray();
    }

    public byte[] exportMedicalReportsReport(Map<String, Object> report) throws IOException {
        Workbook workbook = new XSSFWorkbook();
        Sheet sheet = workbook.createSheet("Medical Reports");
        Sheet diagnosisSheet = workbook.createSheet("Diagnosis Types");
        Sheet doctorSheet = workbook.createSheet("Reports by Doctor");

        CellStyle headerStyle = createHeaderStyle(workbook);

        int rowNum = 0;

        // Main Medical Reports Sheet
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("Medical Reports Analysis");
        titleCell.setCellStyle(headerStyle);

        Map<String, Object> period = (Map<String, Object>) report.get("period");
        Row periodRow = sheet.createRow(rowNum++);
        periodRow.createCell(0).setCellValue("Period: " + period.get("startDate") + " to " + period.get("endDate"));

        rowNum++;

        // Summary
        Row summaryHeader = sheet.createRow(rowNum++);
        summaryHeader.createCell(0).setCellValue("Summary");
        summaryHeader.getCell(0).setCellStyle(headerStyle);

        sheet.createRow(rowNum++).createCell(0).setCellValue("Total Medical Reports: " + report.get("totalMedicalReports"));
        sheet.createRow(rowNum++).createCell(0).setCellValue("Completed Reports: " + report.get("completedReports"));
        sheet.createRow(rowNum++).createCell(0).setCellValue("Pending Reports: " + report.get("pendingReports"));

        // Diagnosis Types Sheet
        rowNum = 0;
        Row diagTitleRow = diagnosisSheet.createRow(rowNum++);
        Cell diagTitleCell = diagTitleRow.createCell(0);
        diagTitleCell.setCellValue("Diagnosis Types");
        diagTitleCell.setCellStyle(headerStyle);

        Row diagHeader = diagnosisSheet.createRow(rowNum++);
        diagHeader.createCell(0).setCellValue("Diagnosis");
        diagHeader.createCell(1).setCellValue("Count");
        diagHeader.getCell(0).setCellStyle(headerStyle);
        diagHeader.getCell(1).setCellStyle(headerStyle);

        @SuppressWarnings("unchecked")
        Map<String, Long> diagnosisTypes = (Map<String, Long>) report.get("diagnosisTypes");
        for (Map.Entry<String, Long> entry : diagnosisTypes.entrySet()) {
            Row row = diagnosisSheet.createRow(rowNum++);
            row.createCell(0).setCellValue(entry.getKey());
            row.createCell(1).setCellValue(entry.getValue());
        }

        // Reports by Doctor Sheet
        rowNum = 0;
        Row doctorTitleRow = doctorSheet.createRow(rowNum++);
        Cell doctorTitleCell = doctorTitleRow.createCell(0);
        doctorTitleCell.setCellValue("Reports by Doctor");
        doctorTitleCell.setCellStyle(headerStyle);

        Row doctorHeader = doctorSheet.createRow(rowNum++);
        doctorHeader.createCell(0).setCellValue("Doctor");
        doctorHeader.createCell(1).setCellValue("Reports Count");
        doctorHeader.getCell(0).setCellStyle(headerStyle);
        doctorHeader.getCell(1).setCellStyle(headerStyle);

        @SuppressWarnings("unchecked")
        Map<String, Long> reportsByDoctor = (Map<String, Long>) report.get("reportsByDoctor");
        for (Map.Entry<String, Long> entry : reportsByDoctor.entrySet()) {
            Row row = doctorSheet.createRow(rowNum++);
            row.createCell(0).setCellValue(entry.getKey());
            row.createCell(1).setCellValue(entry.getValue());
        }

        // Auto-size columns for all sheets
        for (int i = 0; i < 2; i++) {
            sheet.autoSizeColumn(i);
            diagnosisSheet.autoSizeColumn(i);
            doctorSheet.autoSizeColumn(i);
        }

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        workbook.write(outputStream);
        workbook.close();

        return outputStream.toByteArray();
    }

    public byte[] exportPaymentTransactionReport(Map<String, Object> report) throws IOException {
        Workbook workbook = new XSSFWorkbook();
        Sheet sheet = workbook.createSheet("Payment Transactions");
        Sheet methodsSheet = workbook.createSheet("Payment Methods");

        CellStyle headerStyle = createHeaderStyle(workbook);

        int rowNum = 0;

        // Main Payment Transactions Sheet
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("Payment and Transaction Report");
        titleCell.setCellStyle(headerStyle);

        Map<String, Object> period = (Map<String, Object>) report.get("period");
        Row periodRow = sheet.createRow(rowNum++);
        periodRow.createCell(0).setCellValue("Period: " + period.get("startDate") + " to " + period.get("endDate"));

        rowNum++;

        // Summary
        Row summaryHeader = sheet.createRow(rowNum++);
        summaryHeader.createCell(0).setCellValue("Summary");
        summaryHeader.getCell(0).setCellStyle(headerStyle);

        sheet.createRow(rowNum++).createCell(0).setCellValue("Total Transactions: " + report.get("totalTransactions"));
        sheet.createRow(rowNum++).createCell(0).setCellValue("Successful Payments: " + report.get("successfulPayments"));
        sheet.createRow(rowNum++).createCell(0).setCellValue("Failed Payments: " + report.get("failedPayments"));
        sheet.createRow(rowNum++).createCell(0).setCellValue("Refunded Payments: " + report.get("refundedPayments"));
        sheet.createRow(rowNum++).createCell(0).setCellValue("Total Transaction Amount: " + report.get("totalTransactionAmount") + " UZS");

        // Payment Methods Sheet
        rowNum = 0;
        Row methodsTitleRow = methodsSheet.createRow(rowNum++);
        Cell methodsTitleCell = methodsTitleRow.createCell(0);
        methodsTitleCell.setCellValue("Payment Methods");
        methodsTitleCell.setCellStyle(headerStyle);

        Row methodsHeader = methodsSheet.createRow(rowNum++);
        methodsHeader.createCell(0).setCellValue("Payment Method");
        methodsHeader.createCell(1).setCellValue("Count");
        methodsHeader.getCell(0).setCellStyle(headerStyle);
        methodsHeader.getCell(1).setCellStyle(headerStyle);

        @SuppressWarnings("unchecked")
        Map<String, Long> paymentMethods = (Map<String, Long>) report.get("paymentMethods");
        for (Map.Entry<String, Long> entry : paymentMethods.entrySet()) {
            Row row = methodsSheet.createRow(rowNum++);
            row.createCell(0).setCellValue(entry.getKey());
            row.createCell(1).setCellValue(entry.getValue());
        }

        // Auto-size columns
        for (int i = 0; i < 2; i++) {
            sheet.autoSizeColumn(i);
            methodsSheet.autoSizeColumn(i);
        }

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        workbook.write(outputStream);
        workbook.close();

        return outputStream.toByteArray();
    }

    public byte[] exportHolidayWorkingHoursReport(Map<String, Object> report) throws IOException {
        Workbook workbook = new XSSFWorkbook();
        Sheet sheet = workbook.createSheet("Holiday Working Hours");
        Sheet summarySheet = workbook.createSheet("Working Hours Summary");

        CellStyle headerStyle = createHeaderStyle(workbook);

        int rowNum = 0;

        // Main Holiday Working Hours Sheet
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("Holiday and Working Hours Report");
        titleCell.setCellStyle(headerStyle);

        Map<String, Object> period = (Map<String, Object>) report.get("period");
        Row periodRow = sheet.createRow(rowNum++);
        periodRow.createCell(0).setCellValue("Period: " + period.get("startDate") + " to " + period.get("endDate"));

        rowNum++;

        // Summary
        Row summaryHeader = sheet.createRow(rowNum++);
        summaryHeader.createCell(0).setCellValue("Summary");
        summaryHeader.getCell(0).setCellStyle(headerStyle);

        sheet.createRow(rowNum++).createCell(0).setCellValue("Total Holidays: " + report.get("totalHolidays"));

        // Holidays by Type
        Row typeHeader = sheet.createRow(rowNum++);
        typeHeader.createCell(0).setCellValue("Holidays by Type");
        typeHeader.getCell(0).setCellStyle(headerStyle);

        Row typeSubHeader = sheet.createRow(rowNum++);
        typeSubHeader.createCell(0).setCellValue("Type");
        typeSubHeader.createCell(1).setCellValue("Count");
        typeSubHeader.getCell(0).setCellStyle(headerStyle);
        typeSubHeader.getCell(1).setCellStyle(headerStyle);

        @SuppressWarnings("unchecked")
        Map<Integer, Long> holidaysByType = (Map<Integer, Long>) report.get("holidaysByType");
        for (Map.Entry<Integer, Long> entry : holidaysByType.entrySet()) {
            Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue("Type " + entry.getKey());
            row.createCell(1).setCellValue(entry.getValue());
        }

        // Working Hours Summary Sheet
        rowNum = 0;
        Row summaryTitleRow = summarySheet.createRow(rowNum++);
        Cell summaryTitleCell = summaryTitleRow.createCell(0);
        summaryTitleCell.setCellValue("Working Hours Summary");
        summaryTitleCell.setCellStyle(headerStyle);

        Row summaryHeaderRow = summarySheet.createRow(rowNum++);
        summaryHeaderRow.createCell(0).setCellValue("Doctor Name");
        summaryHeaderRow.createCell(1).setCellValue("Working Days/Week");
        summaryHeaderRow.createCell(2).setCellValue("Working Hours/Week");
        summaryHeaderRow.getCell(0).setCellStyle(headerStyle);
        summaryHeaderRow.getCell(1).setCellStyle(headerStyle);
        summaryHeaderRow.getCell(2).setCellStyle(headerStyle);

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> workingHoursSummary = (List<Map<String, Object>>) report.get("workingHoursSummary");
        for (Map<String, Object> summary : workingHoursSummary) {
            Row row = summarySheet.createRow(rowNum++);
            row.createCell(0).setCellValue((String) summary.get("doctorName"));
            row.createCell(1).setCellValue(((Number) summary.get("workingDaysPerWeek")).intValue());
            row.createCell(2).setCellValue(((Number) summary.get("workingHoursPerWeek")).intValue());
        }

        // Auto-size columns
        for (int i = 0; i < 3; i++) {
            sheet.autoSizeColumn(i);
            summarySheet.autoSizeColumn(i);
        }

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        workbook.write(outputStream);
        workbook.close();

        return outputStream.toByteArray();
    }

    private CellStyle createHeaderStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 12);
        style.setFont(font);
        style.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        return style;
    }
}
