package uz.education.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DoctorReportRequest {
    private String doctorId;
    private String startDate;
    private String endDate;
}