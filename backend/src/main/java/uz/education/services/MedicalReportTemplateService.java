package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uz.education.dto.ApiResponse;
import uz.education.dto.MedicalReportTemplateRequest;
import uz.education.entity.MedicalReportTemplate;
import uz.education.repository.MedicalReportTemplateRepository;

import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class MedicalReportTemplateService {

    @Autowired
    private MedicalReportTemplateRepository medicalReportTemplateRepository;

    @Transactional
    public ApiResponse<Map<String, Object>> createTemplate(MedicalReportTemplateRequest request) {
        try {
            if (request.getDoctorId() == null || request.getDoctorId().isEmpty()) {
                return ApiResponse.error(-1, "Doctor ID talab qilinadi");
            }
            if (request.getTemplateName() == null || request.getTemplateName().trim().isEmpty()) {
                return ApiResponse.error(-1, "Template nomi talab qilinadi");
            }

            MedicalReportTemplate template = new MedicalReportTemplate();
            template.setDoctorId(request.getDoctorId());
            template.setTemplateName(request.getTemplateName().trim());
            template.setContent(request.getContent());
            template.setUpdTime(new Date());

            MedicalReportTemplate saved = medicalReportTemplateRepository.save(template);

            Map<String, Object> data = new HashMap<>();
            data.put("id", saved.getId());
            data.put("doctorId", saved.getDoctorId());
            data.put("templateName", saved.getTemplateName());

            return ApiResponse.success(data, "Shablon muvaffaqiyatli saqlandi");
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(-1, "Xatolik yuz berdi: " + e.getMessage());
        }
    }

    public ApiResponse<List<MedicalReportTemplate>> getByDoctorId(String doctorId) {
        try {
            List<MedicalReportTemplate> templates = medicalReportTemplateRepository
                    .findByDoctorIdAndIsDeletedEqualsOrderByInsTimeDesc(doctorId, 0);
            return ApiResponse.success(templates, "Shablonlar topildi");
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(-1, "Xatolik yuz berdi: " + e.getMessage());
        }
    }

    public ApiResponse<MedicalReportTemplate> getById(String id) {
        try {
            if (id == null || id.isEmpty()) {
                return ApiResponse.error(-1, "Shablon ID talab qilinadi");
            }
            return medicalReportTemplateRepository.findById(id)
                    .filter(template -> template.isDeleted() == 0)
                    .map(template -> ApiResponse.success(template, "Shablon topildi"))
                    .orElseGet(() -> ApiResponse.error(-1, "Shablon topilmadi"));
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(-1, "Xatolik yuz berdi: " + e.getMessage());
        }
    }

    @Transactional
    public ApiResponse<Object> deleteTemplate(String id) {
        try {
            if (id == null || id.isEmpty()) {
                return ApiResponse.error(-1, "Shablon ID talab qilinadi");
            }
            MedicalReportTemplate template = medicalReportTemplateRepository.findById(id).orElse(null);
            if (template == null || template.isDeleted() == 1) {
                return ApiResponse.error(-1, "Shablon topilmadi");
            }
            template.setDeleted(1);
            template.setUpdTime(new Date());
            medicalReportTemplateRepository.save(template);
            return ApiResponse.success(null, "Shablon muvaffaqiyatli o'chirildi");
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(-1, "Xatolik yuz berdi: " + e.getMessage());
        }
    }
}
