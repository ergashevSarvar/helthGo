package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uz.education.dto.MedicalReportRequest;
import uz.education.dto.ResponseDTO;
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
    public ResponseDTO createOrUpdate(MedicalReportRequest request) {
        try {
            MedicalReport report;
            boolean isNew = false;

            // Agar id berilgan bo'lsa, mavjud xulosa ni yangilash
            if (request.getId() != null && !request.getId().isEmpty()) {
                Optional<MedicalReport> existingOpt = medicalReportRepository.findById(request.getId());
                if (existingOpt.isPresent()) {
                    report = existingOpt.get();
                } else {
                    return new ResponseDTO(-1, "Xulosa topilmadi", null);
                }
            } 
            // Booking ID bo'yicha mavjud xulosa ni tekshirish
            else if (request.getBookingId() != null && !request.getBookingId().isEmpty()) {
                Optional<MedicalReport> existingByBooking = medicalReportRepository
                        .findByBookingIdAndIsDeletedEquals(request.getBookingId(), 0);
                if (existingByBooking.isPresent()) {
                    report = existingByBooking.get();
                } else {
                    // Yangi xulosa yaratish
                    report = new MedicalReport();
                    report.setPatientId(request.getPatientId());
                    report.setDoctorId(request.getDoctorId());
                    report.setBookingId(request.getBookingId());
                    isNew = true;
                }
            } else {
                return new ResponseDTO(-1, "Booking ID talab qilinadi", null);
            }

            // Ma'lumotlarni yangilash - faqat null bo'lmagan qiymatlarni
            if (request.getComplaints() != null) {
                report.setComplaints(request.getComplaints());
            }
            if (request.getAnamnesisMorbi() != null) {
                report.setAnamnesisMorbi(request.getAnamnesisMorbi());
            }
            if (request.getAnamnesisVitae() != null) {
                report.setAnamnesisVitae(request.getAnamnesisVitae());
            }
            if (request.getStatusPraesensObjectivus() != null) {
                report.setStatusPraesensObjectivus(request.getStatusPraesensObjectivus());
            }
            if (request.getStatusLocalis() != null) {
                report.setStatusLocalis(request.getStatusLocalis());
            }
            if (request.getExamination() != null) {
                report.setExamination(request.getExamination());
            }
            if (request.getDiagnosis() != null) {
                report.setDiagnosis(request.getDiagnosis());
            }
            if (request.getRecommendation() != null) {
                report.setRecommendation(request.getRecommendation());
            }
            if (request.getCurrentStep() != null) {
                report.setCurrentStep(request.getCurrentStep());
            }
            if (request.getIsCompleted() != null) {
                report.setIsCompleted(request.getIsCompleted());
            }

            report.setUpdTime(new Date());

            MedicalReport savedReport = medicalReportRepository.save(report);

            Map<String, Object> responseData = new HashMap<>();
            responseData.put("id", savedReport.getId());
            responseData.put("patientId", savedReport.getPatientId());
            responseData.put("doctorId", savedReport.getDoctorId());
            responseData.put("bookingId", savedReport.getBookingId());
            responseData.put("currentStep", savedReport.getCurrentStep());
            responseData.put("isCompleted", savedReport.getIsCompleted());
            responseData.put("qrCodeUrl", "https://mctac.uz/xulosa/" + savedReport.getId());

            String message = isNew ? "Xulosa muvaffaqiyatli yaratildi" : "Xulosa muvaffaqiyatli yangilandi";
            return new ResponseDTO(0, message, responseData);

        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseDTO(-1, "Xatolik yuz berdi: " + e.getMessage(), null);
        }
    }

    /**
     * ID bo'yicha xulosa olish
     */
    public ResponseDTO getById(String id) {
        try {
            Optional<MedicalReport> reportOpt = medicalReportRepository.findById(id);
            if (reportOpt.isPresent()) {
                MedicalReport report = reportOpt.get();
                if (report.isDeleted() == 0) {
                    return new ResponseDTO(0, "Xulosa topildi", report);
                }
            }
            return new ResponseDTO(-1, "Xulosa topilmadi", null);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseDTO(-1, "Xatolik yuz berdi: " + e.getMessage(), null);
        }
    }

    /**
     * Booking ID bo'yicha xulosa olish
     */
    public ResponseDTO getByBookingId(String bookingId) {
        try {
            Optional<MedicalReport> reportOpt = medicalReportRepository
                    .findByBookingIdAndIsDeletedEquals(bookingId, 0);
            if (reportOpt.isPresent()) {
                return new ResponseDTO(0, "Xulosa topildi", reportOpt.get());
            }
            return new ResponseDTO(-1, "Xulosa topilmadi", null);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseDTO(-1, "Xatolik yuz berdi: " + e.getMessage(), null);
        }
    }

    /**
     * Doctor ID bo'yicha barcha xulosa olish
     */
    public ResponseDTO getByDoctorId(String doctorId) {
        try {
            List<MedicalReport> reports = medicalReportRepository
                    .findByDoctorIdAndIsDeletedEqualsOrderByInsTimeDesc(doctorId, 0);
            return new ResponseDTO(0, "Xulosalar topildi", reports);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseDTO(-1, "Xatolik yuz berdi: " + e.getMessage(), null);
        }
    }

    /**
     * Patient ID bo'yicha barcha xulosa olish
     */
    public ResponseDTO getByPatientId(String patientId) {
        try {
            List<MedicalReport> reports = medicalReportRepository
                    .findByPatientIdAndIsDeletedEqualsOrderByInsTimeDesc(patientId, 0);
            return new ResponseDTO(0, "Xulosalar topildi", reports);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseDTO(-1, "Xatolik yuz berdi: " + e.getMessage(), null);
        }
    }

    /**
     * Public access - QR kod orqali xulosa olish
     */
    public ResponseDTO getPublicById(String id) {
        try {
            Optional<MedicalReport> reportOpt = medicalReportRepository.findCompletedById(id);
            if (reportOpt.isPresent()) {
                return new ResponseDTO(0, "Xulosa topildi", reportOpt.get());
            }
            return new ResponseDTO(-1, "Xulosa topilmadi yoki hali yakunlanmagan", null);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseDTO(-1, "Xatolik yuz berdi: " + e.getMessage(), null);
        }
    }

    /**
     * Xulosa ni o'chirish (soft delete)
     */
    @Transactional
    public ResponseDTO delete(String id) {
        try {
            Optional<MedicalReport> reportOpt = medicalReportRepository.findById(id);
            if (reportOpt.isPresent()) {
                MedicalReport report = reportOpt.get();
                report.setDeleted(1);
                report.setUpdTime(new Date());
                medicalReportRepository.save(report);
                return new ResponseDTO(0, "Xulosa muvaffaqiyatli o'chirildi", null);
            }
            return new ResponseDTO(-1, "Xulosa topilmadi", null);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseDTO(-1, "Xatolik yuz berdi: " + e.getMessage(), null);
        }
    }
}

