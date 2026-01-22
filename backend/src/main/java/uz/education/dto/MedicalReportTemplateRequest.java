package uz.education.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MedicalReportTemplateRequest {
    private String id;
    private String doctorId;
    private String templateName;
    private String content;
}

