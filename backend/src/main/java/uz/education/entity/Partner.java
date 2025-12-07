package uz.education.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.UuidGenerator;

@Entity
@Table(name = "PARTNER", indexes = {@Index(columnList = "id", unique = true)})
@NoArgsConstructor
@AllArgsConstructor
public class Partner extends AbstractAuditingEntity {

    @Id
    @UuidGenerator(style = UuidGenerator.Style.RANDOM)
    @Column(name = "id", nullable = false, updatable = false, columnDefinition = "VARCHAR(50)")
    private String id;

    @Column(name = "firstname", length = 600, nullable = false)
    private String firstname = "";

    @Column(name = "lastname", length = 600, nullable = false)
    private String lastname = "";

    @Column(name = "middlename", length = 600)
    private String middlename = "";

    @Column(name = "doctor_type", length = 50)
    private String doctorType = "";

    @Column(name = "bonus_percent", nullable = false)
    private Double bonusPercent = 0.0;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getFirstname() {
        return firstname;
    }

    public void setFirstname(String firstname) {
        this.firstname = firstname;
    }

    public String getLastname() {
        return lastname;
    }

    public void setLastname(String lastname) {
        this.lastname = lastname;
    }

    public String getMiddlename() {
        return middlename;
    }

    public void setMiddlename(String middlename) {
        this.middlename = middlename;
    }

    public String getDoctorType() {
        return doctorType;
    }

    public void setDoctorType(String doctorType) {
        this.doctorType = doctorType;
    }

    public Double getBonusPercent() {
        return bonusPercent;
    }

    public void setBonusPercent(Double bonusPercent) {
        this.bonusPercent = bonusPercent;
    }
}
