package uz.education.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.*;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Entity
public class CompanyDetails {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String companyName;
    private String inn;
    private String phone1;
    private String phone2;
    private String mfo;
    private String bankName;
    private String bankCardNumber;
    private String accountNumber; // P/C
    private String oked;
    private String address;
}
