package uz.education.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ClinicRegistrationDTO {
    private String clinicName;
    private String address;
    private String phone;
    private String adminName;
}
