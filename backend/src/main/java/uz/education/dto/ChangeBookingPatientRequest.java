package uz.education.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ChangeBookingPatientRequest {
    private String patientId;
    private String firstname;
    private String lastname;
    private String middlename;
    private String phone;
    private String gender;
    private String birthDate;
}
