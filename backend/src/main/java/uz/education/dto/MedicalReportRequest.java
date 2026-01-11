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
    
    // Step 1 - So'rovnoma
    private String complaints;
    private String anamnesisMorbi;
    private String anamnesisVitae;
    
    // Step 2 - Ko'rik
    private String statusPraesensObjectivus;
    private String statusLocalis;
    private String examination;
    
    // Step 3 - Tashxis
    private String diagnosis;
    
    // Step 4 - Tavsiya
    private String recommendation;
    
    // Qaysi qadamda ekanligini saqlash
    private Integer currentStep;
    
    // Xulosa yakunlanganmi
    private Boolean isCompleted;
}

