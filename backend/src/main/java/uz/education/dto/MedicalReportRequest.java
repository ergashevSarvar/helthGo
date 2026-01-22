package uz.education.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MedicalReportRequest {
    
    private String id; // Mavjud bo'lsa update qilish uchun
    
    private String patientId;
    private String doctorId;
    private String bookingId;
    private String templateName;
    
    // Rich text content (single editor field)
    private String content;
    
    // Xulosa yakunlanganmi
    private Boolean isCompleted;
}

