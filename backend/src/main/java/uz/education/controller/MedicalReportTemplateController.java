package uz.education.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.ApiResponse;
import uz.education.dto.MedicalReportTemplateRequest;
import uz.education.entity.MedicalReportTemplate;
import uz.education.services.MedicalReportTemplateService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/medical-report-template")
@CrossOrigin(origins = "*")
public class MedicalReportTemplateController {

    @Autowired
    private MedicalReportTemplateService medicalReportTemplateService;

    @PostMapping("/save")
    public ResponseEntity<ApiResponse<Map<String, Object>>> save(@RequestBody MedicalReportTemplateRequest request) {
        ApiResponse<Map<String, Object>> response = medicalReportTemplateService.createTemplate(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/by-doctor/{doctorId}")
    public ResponseEntity<ApiResponse<List<MedicalReportTemplate>>> getByDoctorId(
            @PathVariable("doctorId") String doctorId) {
        ApiResponse<List<MedicalReportTemplate>> response = medicalReportTemplateService.getByDoctorId(doctorId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MedicalReportTemplate>> getById(@PathVariable("id") String id) {
        ApiResponse<MedicalReportTemplate> response = medicalReportTemplateService.getById(id);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Object>> delete(@PathVariable("id") String id) {
        ApiResponse<Object> response = medicalReportTemplateService.deleteTemplate(id);
        return ResponseEntity.ok(response);
    }
}
