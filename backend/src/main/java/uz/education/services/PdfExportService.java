package uz.education.services;

import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.*;
import com.itextpdf.layout.properties.HorizontalAlignment;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PdfExportService {

    public byte[] exportFinancialRevenueReport(Map<String, Object> report) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        PdfWriter writer = new PdfWriter(outputStream);
        PdfDocument pdfDoc = new PdfDocument(writer);
        Document document = new Document(pdfDoc);

        // Title
        Paragraph title = new Paragraph("Financial Revenue Report")
                .setFontSize(20)
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20);
        document.add(title);

        // Period
        Map<String, Object> period = (Map<String, Object>) report.get("period");
        Paragraph periodPara = new Paragraph("Period: " + period.get("startDate") + " to " + period.get("endDate"))
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20);
        document.add(periodPara);

        // Summary Table
        float[] columnWidths = {200, 150};
        Table table = new Table(UnitValue.createPercentArray(columnWidths));
        table.setWidth(UnitValue.createPercentValue(100));

        // Header
        table.addHeaderCell(new Cell().add(new Paragraph("Metric")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        table.addHeaderCell(new Cell().add(new Paragraph("Value")).setBackgroundColor(ColorConstants.LIGHT_GRAY));

        // Data
        addTableRow(table, "Total Revenue", report.get("totalRevenue").toString() + " UZS");
        addTableRow(table, "Cash Revenue", report.get("cashRevenue").toString() + " UZS");
        addTableRow(table, "Card Revenue", report.get("cardRevenue").toString() + " UZS");
        addTableRow(table, "Payme Revenue", report.get("paymeRevenue").toString() + " UZS");

        document.add(table);
        document.add(new AreaBreak());

        // Revenue by Doctor
        Paragraph doctorTitle = new Paragraph("Revenue by Doctor")
                .setFontSize(16)
                .setMarginBottom(10);
        document.add(doctorTitle);

        Table doctorTable = new Table(UnitValue.createPercentArray(columnWidths));
        doctorTable.setWidth(UnitValue.createPercentValue(100));

        doctorTable.addHeaderCell(new Cell().add(new Paragraph("Doctor")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        doctorTable.addHeaderCell(new Cell().add(new Paragraph("Revenue")).setBackgroundColor(ColorConstants.LIGHT_GRAY));

        @SuppressWarnings("unchecked")
        Map<String, Long> revenueByDoctor = (Map<String, Long>) report.get("revenueByDoctor");
        for (Map.Entry<String, Long> entry : revenueByDoctor.entrySet()) {
            addTableRow(doctorTable, entry.getKey(), entry.getValue().toString() + " UZS");
        }

        document.add(doctorTable);

        document.close();
        return outputStream.toByteArray();
    }

    public byte[] exportBookingStatisticsReport(Map<String, Object> report) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        PdfWriter writer = new PdfWriter(outputStream);
        PdfDocument pdfDoc = new PdfDocument(writer);
        Document document = new Document(pdfDoc);

        // Title
        Paragraph title = new Paragraph("Booking Statistics Report")
                .setFontSize(20)
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20);
        document.add(title);

        // Period
        Map<String, Object> period = (Map<String, Object>) report.get("period");
        Paragraph periodPara = new Paragraph("Period: " + period.get("startDate") + " to " + period.get("endDate"))
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20);
        document.add(periodPara);

        // Statistics Table
        float[] columnWidths = {250, 150};
        Table table = new Table(UnitValue.createPercentArray(columnWidths));
        table.setWidth(UnitValue.createPercentValue(100));

        table.addHeaderCell(new Cell().add(new Paragraph("Statistic")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        table.addHeaderCell(new Cell().add(new Paragraph("Value")).setBackgroundColor(ColorConstants.LIGHT_GRAY));

        addTableRow(table, "Total Bookings", report.get("totalBookings").toString());
        addTableRow(table, "Completed Bookings", report.get("completedBookings").toString());
        addTableRow(table, "Cancelled Bookings", report.get("cancelledBookings").toString());
        addTableRow(table, "Pending Bookings", report.get("pendingBookings").toString());
        addTableRow(table, "Arrived Bookings", report.get("arrivedBookings").toString());
        addTableRow(table, "Average Queue Length", String.format("%.2f", report.get("averageQueueLength")));

        document.add(table);
        document.add(new AreaBreak());

        // Bookings by Day
        Paragraph dayTitle = new Paragraph("Bookings by Day of Week")
                .setFontSize(16)
                .setMarginBottom(10);
        document.add(dayTitle);

        Table dayTable = new Table(UnitValue.createPercentArray(columnWidths));
        dayTable.setWidth(UnitValue.createPercentValue(100));

        dayTable.addHeaderCell(new Cell().add(new Paragraph("Day")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        dayTable.addHeaderCell(new Cell().add(new Paragraph("Count")).setBackgroundColor(ColorConstants.LIGHT_GRAY));

        @SuppressWarnings("unchecked")
        Map<String, Long> bookingsByDay = (Map<String, Long>) report.get("bookingsByDay");
        for (Map.Entry<String, Long> entry : bookingsByDay.entrySet()) {
            addTableRow(dayTable, entry.getKey(), entry.getValue().toString());
        }

        document.add(dayTable);

        document.close();
        return outputStream.toByteArray();
    }

    public byte[] exportDoctorPerformanceReport(Map<String, Object> report) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        PdfWriter writer = new PdfWriter(outputStream);
        PdfDocument pdfDoc = new PdfDocument(writer);
        Document document = new Document(pdfDoc);

        // Title
        Paragraph title = new Paragraph("Doctor Performance Report")
                .setFontSize(20)
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20);
        document.add(title);

        // Period
        Map<String, Object> period = (Map<String, Object>) report.get("period");
        Paragraph periodPara = new Paragraph("Period: " + period.get("startDate") + " to " + period.get("endDate"))
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20);
        document.add(periodPara);

        // Performance Table
        float[] columnWidths = {150, 80, 100, 80, 100};
        Table table = new Table(UnitValue.createPercentArray(columnWidths));
        table.setWidth(UnitValue.createPercentValue(100));

        table.addHeaderCell(new Cell().add(new Paragraph("Doctor")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        table.addHeaderCell(new Cell().add(new Paragraph("Bookings")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        table.addHeaderCell(new Cell().add(new Paragraph("Revenue")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        table.addHeaderCell(new Cell().add(new Paragraph("Holidays")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        table.addHeaderCell(new Cell().add(new Paragraph("Working Days")).setBackgroundColor(ColorConstants.LIGHT_GRAY));

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> doctorPerformance = (List<Map<String, Object>>) report.get("doctorPerformance");
        for (Map<String, Object> performance : doctorPerformance) {
            table.addCell(new Cell().add(new Paragraph((String) performance.get("doctorName"))));
            table.addCell(new Cell().add(new Paragraph(performance.get("bookingCount").toString())));
            table.addCell(new Cell().add(new Paragraph(performance.get("revenue").toString() + " UZS")));
            table.addCell(new Cell().add(new Paragraph(performance.get("holidays").toString())));
            Object workingDays = performance.get("workingDaysPerWeek");
            table.addCell(new Cell().add(new Paragraph(workingDays != null ? workingDays.toString() : "N/A")));
        }

        document.add(table);

        document.close();
        return outputStream.toByteArray();
    }

    public byte[] exportPatientDemographicsReport(Map<String, Object> report) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        PdfWriter writer = new PdfWriter(outputStream);
        PdfDocument pdfDoc = new PdfDocument(writer);
        Document document = new Document(pdfDoc);

        // Title
        Paragraph title = new Paragraph("Patient Demographics Report")
                .setFontSize(20)
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20);
        document.add(title);

        // Period
        Map<String, Object> period = (Map<String, Object>) report.get("period");
        Paragraph periodPara = new Paragraph("Period: " + period.get("startDate") + " to " + period.get("endDate"))
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20);
        document.add(periodPara);

        // Summary Table
        float[] columnWidths = {200, 150};
        Table table = new Table(UnitValue.createPercentArray(columnWidths));
        table.setWidth(UnitValue.createPercentValue(100));

        table.addHeaderCell(new Cell().add(new Paragraph("Summary")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        table.addHeaderCell(new Cell().add(new Paragraph("Count")).setBackgroundColor(ColorConstants.LIGHT_GRAY));

        addTableRow(table, "Total Patients", report.get("totalPatients").toString());
        addTableRow(table, "New Patients", report.get("newPatients").toString());
        addTableRow(table, "Returning Patients", report.get("returningPatients").toString());

        document.add(table);
        document.add(new AreaBreak());

        // Gender Distribution
        Paragraph genderTitle = new Paragraph("Patients by Gender")
                .setFontSize(16)
                .setMarginBottom(10);
        document.add(genderTitle);

        Table genderTable = new Table(UnitValue.createPercentArray(columnWidths));
        genderTable.setWidth(UnitValue.createPercentValue(100));

        genderTable.addHeaderCell(new Cell().add(new Paragraph("Gender")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        genderTable.addHeaderCell(new Cell().add(new Paragraph("Count")).setBackgroundColor(ColorConstants.LIGHT_GRAY));

        @SuppressWarnings("unchecked")
        Map<String, Long> patientsByGender = (Map<String, Long>) report.get("patientsByGender");
        for (Map.Entry<String, Long> entry : patientsByGender.entrySet()) {
            addTableRow(genderTable, entry.getKey(), entry.getValue().toString());
        }

        document.add(genderTable);
        document.add(new AreaBreak());

        // Age Distribution
        Paragraph ageTitle = new Paragraph("Patients by Age Group")
                .setFontSize(16)
                .setMarginBottom(10);
        document.add(ageTitle);

        Table ageTable = new Table(UnitValue.createPercentArray(columnWidths));
        ageTable.setWidth(UnitValue.createPercentValue(100));

        ageTable.addHeaderCell(new Cell().add(new Paragraph("Age Group")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        ageTable.addHeaderCell(new Cell().add(new Paragraph("Count")).setBackgroundColor(ColorConstants.LIGHT_GRAY));

        @SuppressWarnings("unchecked")
        Map<String, Long> patientsByAge = (Map<String, Long>) report.get("patientsByAge");
        for (Map.Entry<String, Long> entry : patientsByAge.entrySet()) {
            addTableRow(ageTable, entry.getKey(), entry.getValue().toString());
        }

        document.add(ageTable);

        document.close();
        return outputStream.toByteArray();
    }

    public byte[] exportClinicKPIDashboard(Map<String, Object> dashboard) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        PdfWriter writer = new PdfWriter(outputStream);
        PdfDocument pdfDoc = new PdfDocument(writer);
        Document document = new Document(pdfDoc);

        // Title
        Paragraph title = new Paragraph("Clinic KPI Dashboard")
                .setFontSize(20)
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20);
        document.add(title);

        // Period
        Map<String, Object> period = (Map<String, Object>) dashboard.get("period");
        Paragraph periodPara = new Paragraph("Period: " + period.get("startDate") + " to " + period.get("endDate"))
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20);
        document.add(periodPara);

        // Key Metrics Table
        float[] columnWidths = {200, 150};
        Table table = new Table(UnitValue.createPercentArray(columnWidths));
        table.setWidth(UnitValue.createPercentValue(100));

        table.addHeaderCell(new Cell().add(new Paragraph("Key Metric")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        table.addHeaderCell(new Cell().add(new Paragraph("Value")).setBackgroundColor(ColorConstants.LIGHT_GRAY));

        addTableRow(table, "Total Bookings", dashboard.get("totalBookings").toString());
        addTableRow(table, "Total Patients", dashboard.get("totalPatients").toString());
        addTableRow(table, "Total Doctors", dashboard.get("totalDoctors").toString());
        addTableRow(table, "Total Revenue", dashboard.get("totalRevenue").toString() + " UZS");
        addTableRow(table, "Medical Reports Completion Rate",
                String.format("%.2f%%", dashboard.get("medicalReportsCompletionRate")));

        document.add(table);

        document.close();
        return outputStream.toByteArray();
    }

    public byte[] exportMedicalReportsReport(Map<String, Object> report) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        PdfWriter writer = new PdfWriter(outputStream);
        PdfDocument pdfDoc = new PdfDocument(writer);
        Document document = new Document(pdfDoc);

        // Title
        Paragraph title = new Paragraph("Medical Reports Analysis")
                .setFontSize(20)
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20);
        document.add(title);

        // Period
        Map<String, Object> period = (Map<String, Object>) report.get("period");
        Paragraph periodPara = new Paragraph("Period: " + period.get("startDate") + " to " + period.get("endDate"))
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20);
        document.add(periodPara);

        // Summary Table
        float[] columnWidths = {200, 150};
        Table summaryTable = new Table(UnitValue.createPercentArray(columnWidths));
        summaryTable.setWidth(UnitValue.createPercentValue(100));

        summaryTable.addHeaderCell(new Cell().add(new Paragraph("Summary")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        summaryTable.addHeaderCell(new Cell().add(new Paragraph("Count")).setBackgroundColor(ColorConstants.LIGHT_GRAY));

        addTableRow(summaryTable, "Total Medical Reports", report.get("totalMedicalReports").toString());
        addTableRow(summaryTable, "Completed Reports", report.get("completedReports").toString());
        addTableRow(summaryTable, "Pending Reports", report.get("pendingReports").toString());

        document.add(summaryTable);
        document.add(new AreaBreak());

        // Diagnosis Types
        Paragraph diagTitle = new Paragraph("Diagnosis Types")
                .setFontSize(16)
                .setMarginBottom(10);
        document.add(diagTitle);

        Table diagTable = new Table(UnitValue.createPercentArray(columnWidths));
        diagTable.setWidth(UnitValue.createPercentValue(100));

        diagTable.addHeaderCell(new Cell().add(new Paragraph("Diagnosis")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        diagTable.addHeaderCell(new Cell().add(new Paragraph("Count")).setBackgroundColor(ColorConstants.LIGHT_GRAY));

        @SuppressWarnings("unchecked")
        Map<String, Long> diagnosisTypes = (Map<String, Long>) report.get("diagnosisTypes");
        for (Map.Entry<String, Long> entry : diagnosisTypes.entrySet()) {
            addTableRow(diagTable, entry.getKey(), entry.getValue().toString());
        }

        document.add(diagTable);
        document.add(new AreaBreak());

        // Reports by Doctor
        Paragraph doctorTitle = new Paragraph("Reports by Doctor")
                .setFontSize(16)
                .setMarginBottom(10);
        document.add(doctorTitle);

        Table doctorTable = new Table(UnitValue.createPercentArray(columnWidths));
        doctorTable.setWidth(UnitValue.createPercentValue(100));

        doctorTable.addHeaderCell(new Cell().add(new Paragraph("Doctor")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        doctorTable.addHeaderCell(new Cell().add(new Paragraph("Reports Count")).setBackgroundColor(ColorConstants.LIGHT_GRAY));

        @SuppressWarnings("unchecked")
        Map<String, Long> reportsByDoctor = (Map<String, Long>) report.get("reportsByDoctor");
        for (Map.Entry<String, Long> entry : reportsByDoctor.entrySet()) {
            addTableRow(doctorTable, entry.getKey(), entry.getValue().toString());
        }

        document.add(doctorTable);

        document.close();
        return outputStream.toByteArray();
    }

    public byte[] exportPaymentTransactionReport(Map<String, Object> report) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        PdfWriter writer = new PdfWriter(outputStream);
        PdfDocument pdfDoc = new PdfDocument(writer);
        Document document = new Document(pdfDoc);

        // Title
        Paragraph title = new Paragraph("Payment and Transaction Report")
                .setFontSize(20)
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20);
        document.add(title);

        // Period
        Map<String, Object> period = (Map<String, Object>) report.get("period");
        Paragraph periodPara = new Paragraph("Period: " + period.get("startDate") + " to " + period.get("endDate"))
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20);
        document.add(periodPara);

        // Summary Table
        float[] columnWidths = {250, 150};
        Table summaryTable = new Table(UnitValue.createPercentArray(columnWidths));
        summaryTable.setWidth(UnitValue.createPercentValue(100));

        summaryTable.addHeaderCell(new Cell().add(new Paragraph("Summary")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        summaryTable.addHeaderCell(new Cell().add(new Paragraph("Value")).setBackgroundColor(ColorConstants.LIGHT_GRAY));

        addTableRow(summaryTable, "Total Transactions", report.get("totalTransactions").toString());
        addTableRow(summaryTable, "Successful Payments", report.get("successfulPayments").toString());
        addTableRow(summaryTable, "Failed Payments", report.get("failedPayments").toString());
        addTableRow(summaryTable, "Refunded Payments", report.get("refundedPayments").toString());
        addTableRow(summaryTable, "Total Transaction Amount", report.get("totalTransactionAmount").toString() + " UZS");

        document.add(summaryTable);
        document.add(new AreaBreak());

        // Payment Methods
        Paragraph methodsTitle = new Paragraph("Payment Methods")
                .setFontSize(16)
                .setMarginBottom(10);
        document.add(methodsTitle);

        Table methodsTable = new Table(UnitValue.createPercentArray(columnWidths));
        methodsTable.setWidth(UnitValue.createPercentValue(100));

        methodsTable.addHeaderCell(new Cell().add(new Paragraph("Payment Method")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        methodsTable.addHeaderCell(new Cell().add(new Paragraph("Count")).setBackgroundColor(ColorConstants.LIGHT_GRAY));

        @SuppressWarnings("unchecked")
        Map<String, Long> paymentMethods = (Map<String, Long>) report.get("paymentMethods");
        for (Map.Entry<String, Long> entry : paymentMethods.entrySet()) {
            addTableRow(methodsTable, entry.getKey(), entry.getValue().toString());
        }

        document.add(methodsTable);

        document.close();
        return outputStream.toByteArray();
    }

    public byte[] exportHolidayWorkingHoursReport(Map<String, Object> report) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        PdfWriter writer = new PdfWriter(outputStream);
        PdfDocument pdfDoc = new PdfDocument(writer);
        Document document = new Document(pdfDoc);

        // Title
        Paragraph title = new Paragraph("Holiday and Working Hours Report")
                .setFontSize(20)
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20);
        document.add(title);

        // Period
        Map<String, Object> period = (Map<String, Object>) report.get("period");
        Paragraph periodPara = new Paragraph("Period: " + period.get("startDate") + " to " + period.get("endDate"))
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20);
        document.add(periodPara);

        // Summary Table
        float[] columnWidths = {200, 150};
        Table summaryTable = new Table(UnitValue.createPercentArray(columnWidths));
        summaryTable.setWidth(UnitValue.createPercentValue(100));

        summaryTable.addHeaderCell(new Cell().add(new Paragraph("Summary")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        summaryTable.addHeaderCell(new Cell().add(new Paragraph("Count")).setBackgroundColor(ColorConstants.LIGHT_GRAY));

        addTableRow(summaryTable, "Total Holidays", report.get("totalHolidays").toString());

        document.add(summaryTable);
        document.add(new AreaBreak());

        // Holidays by Type
        Paragraph typeTitle = new Paragraph("Holidays by Type")
                .setFontSize(16)
                .setMarginBottom(10);
        document.add(typeTitle);

        Table typeTable = new Table(UnitValue.createPercentArray(columnWidths));
        typeTable.setWidth(UnitValue.createPercentValue(100));

        typeTable.addHeaderCell(new Cell().add(new Paragraph("Type")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        typeTable.addHeaderCell(new Cell().add(new Paragraph("Count")).setBackgroundColor(ColorConstants.LIGHT_GRAY));

        @SuppressWarnings("unchecked")
        Map<Integer, Long> holidaysByType = (Map<Integer, Long>) report.get("holidaysByType");
        for (Map.Entry<Integer, Long> entry : holidaysByType.entrySet()) {
            addTableRow(typeTable, "Type " + entry.getKey(), entry.getValue().toString());
        }

        document.add(typeTable);
        document.add(new AreaBreak());

        // Working Hours Summary
        Paragraph workingTitle = new Paragraph("Working Hours Summary")
                .setFontSize(16)
                .setMarginBottom(10);
        document.add(workingTitle);

        float[] workingColumnWidths = {200, 120, 120};
        Table workingTable = new Table(UnitValue.createPercentArray(workingColumnWidths));
        workingTable.setWidth(UnitValue.createPercentValue(100));

        workingTable.addHeaderCell(new Cell().add(new Paragraph("Doctor")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        workingTable.addHeaderCell(new Cell().add(new Paragraph("Working Days/Week")).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        workingTable.addHeaderCell(new Cell().add(new Paragraph("Working Hours/Week")).setBackgroundColor(ColorConstants.LIGHT_GRAY));

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> workingHoursSummary = (List<Map<String, Object>>) report.get("workingHoursSummary");
        for (Map<String, Object> summary : workingHoursSummary) {
            workingTable.addCell(new Cell().add(new Paragraph((String) summary.get("doctorName"))));
            workingTable.addCell(new Cell().add(new Paragraph(summary.get("workingDaysPerWeek").toString())));
            workingTable.addCell(new Cell().add(new Paragraph(summary.get("workingHoursPerWeek").toString())));
        }

        document.add(workingTable);

        document.close();
        return outputStream.toByteArray();
    }

    private void addTableRow(Table table, String label, String value) {
        table.addCell(new Cell().add(new Paragraph(label)));
        table.addCell(new Cell().add(new Paragraph(value)));
    }
}
