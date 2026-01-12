package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uz.education.dto.MedicalReportRequest;
import uz.education.dto.ApiResponse;
import uz.education.entity.MedicalReport;
import uz.education.repository.MedicalReportRepository;

import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class MedicalReportService {

    @Autowired
    private MedicalReportRepository medicalReportRepository;

    /**
     * Yangi xulosa yaratish yoki mavjudini yangilash
     */
    @Transactional
    public ApiResponse<Map<String, Object>> createOrUpdate(MedicalReportRequest request) {
        try {
            System.out.println("=== MEDICAL REPORT SERVICE - CREATE OR UPDATE ===");
            System.out.println("Request ID: " + request.getId());
            System.out.println("Booking ID: " + request.getBookingId());
            System.out.println("Complaints: [" + request.getComplaints() + "]");
            System.out.println("Anamnesis Morbi: [" + request.getAnamnesisMorbi() + "]");
            System.out.println("Anamnesis Vitae: [" + request.getAnamnesisVitae() + "]");
            System.out.println("Status Praesens Objectivus: [" + request.getStatusPraesensObjectivus() + "]");
            System.out.println("Status Localis: [" + request.getStatusLocalis() + "]");
            System.out.println("Examination: [" + (request.getExamination() != null ? request.getExamination().substring(0, Math.min(50, request.getExamination().length())) + "..." : "null") + "]");
            System.out.println("Diagnosis: [" + request.getDiagnosis() + "]");
            System.out.println("Recommendation: [" + (request.getRecommendation() != null ? request.getRecommendation().substring(0, Math.min(50, request.getRecommendation().length())) + "..." : "null") + "]");
            System.out.println("Current Step: " + request.getCurrentStep());
            
            MedicalReport report;
            boolean isNew = false;

            // Agar id berilgan bo'lsa, mavjud xulosa ni yangilash
            if (request.getId() != null && !request.getId().isEmpty()) {
                System.out.println("Finding existing report by ID: " + request.getId());
                Optional<MedicalReport> existingOpt = medicalReportRepository.findById(request.getId());
                if (existingOpt.isPresent()) {
                    report = existingOpt.get();
                    System.out.println("Found existing report: " + report.getId());
                } else {
                    System.out.println("Report not found by ID");
                    return ApiResponse.error(-1, "Xulosa topilmadi");
                }
            } 
            // Booking ID bo'yicha mavjud xulosa ni tekshirish
            else if (request.getBookingId() != null && !request.getBookingId().isEmpty()) {
                System.out.println("Finding existing report by Booking ID: " + request.getBookingId());
                Optional<MedicalReport> existingByBooking = medicalReportRepository
                        .findByBookingIdAndIsDeletedEquals(request.getBookingId(), 0);
                if (existingByBooking.isPresent()) {
                    report = existingByBooking.get();
                    System.out.println("Found existing report by booking: " + report.getId());
                } else {
                    System.out.println("Creating new report");
                    // Yangi xulosa yaratish
                    report = new MedicalReport();
                    report.setPatientId(request.getPatientId());
                    report.setDoctorId(request.getDoctorId());
                    report.setBookingId(request.getBookingId());
                    isNew = true;
                }
            } else {
                System.out.println("ERROR: Booking ID is required");
                return ApiResponse.error(-1, "Booking ID talab qilinadi");
            }

            // Ma'lumotlarni yangilash - faqat null bo'lmagan qiymatlarni
            if (request.getComplaints() != null) {
                report.setComplaints(request.getComplaints());
                System.out.println("Set complaints: " + request.getComplaints());
            }
            if (request.getAnamnesisMorbi() != null) {
                report.setAnamnesisMorbi(request.getAnamnesisMorbi());
                System.out.println("Set anamnesisMorbi: " + request.getAnamnesisMorbi());
            }
            if (request.getAnamnesisVitae() != null) {
                report.setAnamnesisVitae(request.getAnamnesisVitae());
                System.out.println("Set anamnesisVitae: " + request.getAnamnesisVitae());
            }
            if (request.getStatusPraesensObjectivus() != null) {
                report.setStatusPraesensObjectivus(request.getStatusPraesensObjectivus());
                System.out.println("Set statusPraesensObjectivus: " + request.getStatusPraesensObjectivus());
            }
            if (request.getStatusLocalis() != null) {
                report.setStatusLocalis(request.getStatusLocalis());
                System.out.println("Set statusLocalis: " + request.getStatusLocalis());
            }
            if (request.getExamination() != null) {
                report.setExamination(request.getExamination());
                System.out.println("Set examination (length): " + request.getExamination().length());
            }
            if (request.getDiagnosis() != null) {
                report.setDiagnosis(request.getDiagnosis());
                System.out.println("Set diagnosis: " + request.getDiagnosis());
            }
            if (request.getRecommendation() != null) {
                report.setRecommendation(request.getRecommendation());
                System.out.println("Set recommendation (length): " + request.getRecommendation().length());
            }
            if (request.getCurrentStep() != null) {
                report.setCurrentStep(request.getCurrentStep());
                System.out.println("Set currentStep: " + request.getCurrentStep());
            }
            if (request.getIsCompleted() != null) {
                report.setIsCompleted(request.getIsCompleted());
                System.out.println("Set isCompleted: " + request.getIsCompleted());
            }

            report.setUpdTime(new Date());

            System.out.println("Saving report to database...");
            MedicalReport savedReport = medicalReportRepository.save(report);
            System.out.println("Report saved successfully: " + savedReport.getId());

            Map<String, Object> responseData = new HashMap<>();
            responseData.put("id", savedReport.getId());
            responseData.put("patientId", savedReport.getPatientId());
            responseData.put("doctorId", savedReport.getDoctorId());
            responseData.put("bookingId", savedReport.getBookingId());
            responseData.put("currentStep", savedReport.getCurrentStep());
            responseData.put("isCompleted", savedReport.getIsCompleted());
            responseData.put("qrCodeUrl", "https://mctac.uz/xulosa/" + savedReport.getId());

            String message = isNew ? "Xulosa muvaffaqiyatli yaratildi" : "Xulosa muvaffaqiyatli yangilandi";
            return ApiResponse.success(responseData, message);

        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(-1, "Xatolik yuz berdi: " + e.getMessage());
        }
    }

    /**
     * ID bo'yicha xulosa olish
     */
    public ApiResponse<MedicalReport> getById(String id) {
        try {
            Optional<MedicalReport> reportOpt = medicalReportRepository.findById(id);
            if (reportOpt.isPresent()) {
                MedicalReport report = reportOpt.get();
                if (report.isDeleted() == 0) {
                    return ApiResponse.success(report, "Xulosa topildi");
                }
            }
            return ApiResponse.error(-1, "Xulosa topilmadi");
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(-1, "Xatolik yuz berdi: " + e.getMessage());
        }
    }

    /**
     * Booking ID bo'yicha xulosa olish
     */
    public ApiResponse<MedicalReport> getByBookingId(String bookingId) {
        try {
            System.out.println("=== GET BY BOOKING ID ===");
            System.out.println("Booking ID: " + bookingId);
            
            Optional<MedicalReport> reportOpt = medicalReportRepository
                    .findByBookingIdAndIsDeletedEquals(bookingId, 0);
            
            System.out.println("Report found: " + reportOpt.isPresent());
            
            if (reportOpt.isPresent()) {
                MedicalReport report = reportOpt.get();
                System.out.println("Report ID: " + report.getId());
                System.out.println("Report data: " + report);
                return ApiResponse.success(report, "Xulosa topildi");
            }
            System.out.println("No report found for booking: " + bookingId);
            return ApiResponse.error(-1, "Xulosa topilmadi");
        } catch (Exception e) {
            System.err.println("=== ERROR IN GET BY BOOKING ID ===");
            System.err.println("Booking ID: " + bookingId);
            System.err.println("Error: " + e.getMessage());
            System.err.println("Error class: " + e.getClass().getName());
            e.printStackTrace();
            return ApiResponse.error(-1, "Xatolik yuz berdi: " + e.getMessage());
        }
    }

    /**
     * Doctor ID bo'yicha barcha xulosa olish
     */
    public ApiResponse<List<MedicalReport>> getByDoctorId(String doctorId) {
        try {
            List<MedicalReport> reports = medicalReportRepository
                    .findByDoctorIdAndIsDeletedEqualsOrderByInsTimeDesc(doctorId, 0);
            return ApiResponse.success(reports, "Xulosalar topildi");
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(-1, "Xatolik yuz berdi: " + e.getMessage());
        }
    }

    /**
     * Patient ID bo'yicha barcha xulosa olish
     */
    public ApiResponse<List<MedicalReport>> getByPatientId(String patientId) {
        try {
            List<MedicalReport> reports = medicalReportRepository
                    .findByPatientIdAndIsDeletedEqualsOrderByInsTimeDesc(patientId, 0);
            return ApiResponse.success(reports, "Xulosalar topildi");
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(-1, "Xatolik yuz berdi: " + e.getMessage());
        }
    }

    /**
     * Public access - QR kod orqali xulosa olish
     */
    public ApiResponse<MedicalReport> getPublicById(String id) {
        try {
            Optional<MedicalReport> reportOpt = medicalReportRepository.findCompletedById(id);
            if (reportOpt.isPresent()) {
                return ApiResponse.success(reportOpt.get(), "Xulosa topildi");
            }
            return ApiResponse.error(-1, "Xulosa topilmadi yoki hali yakunlanmagan");
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(-1, "Xatolik yuz berdi: " + e.getMessage());
        }
    }

    /**
     * Xulosa ni o'chirish (soft delete)
     */
    @Transactional
    public ApiResponse<Void> delete(String id) {
        try {
            Optional<MedicalReport> reportOpt = medicalReportRepository.findById(id);
            if (reportOpt.isPresent()) {
                MedicalReport report = reportOpt.get();
                report.setDeleted(1);
                report.setUpdTime(new Date());
                medicalReportRepository.save(report);
                return ApiResponse.success("Xulosa muvaffaqiyatli o'chirildi");
            }
            return ApiResponse.error(-1, "Xulosa topilmadi");
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(-1, "Xatolik yuz berdi: " + e.getMessage());
        }
    }
}

