package uz.education.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Entity
@Table(name = "medical_report")
@Data
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class MedicalReport extends AbstractAuditingEntity {

    @Id
    @Column(name = "id", updatable = false, nullable = false)
    private String id;

    @Column(name = "patient_id", nullable = false)
    private String patientId;

    @Column(name = "doctor_id", nullable = false)
    private String doctorId;

    @Column(name = "booking_id", nullable = false)
    private String bookingId;

    // Step 1 - So'rovnoma (Questionnaire)
    @Column(name = "complaints", columnDefinition = "TEXT")
    private String complaints; // Shikoyatlar

    @Column(name = "anamnesis_morbi", columnDefinition = "TEXT")
    private String anamnesisMorbi; // Kasallik tarixi

    @Column(name = "anamnesis_vitae", columnDefinition = "TEXT")
    private String anamnesisVitae; // Hayot tarixi

    // Step 2 - Ko'rik (Examination)
    @Column(name = "status_praesens_objectivus", columnDefinition = "TEXT")
    private String statusPraesensObjectivus;

    @Column(name = "status_localis", columnDefinition = "TEXT")
    private String statusLocalis;

    @Column(name = "examination", columnDefinition = "TEXT")
    private String examination; // Rich text

    // Step 3 - Tashxis (Diagnosis)
    @Column(name = "diagnosis", columnDefinition = "TEXT")
    private String diagnosis;

    // Step 4 - Tavsiya (Recommendation)
    @Column(name = "recommendation", columnDefinition = "TEXT")
    private String recommendation; // Rich text

    // Qaysi qadamda ekanligini saqlash
    @Column(name = "current_step")
    private Integer currentStep = 0;

    // Xulosa yakunlanganmi
    @Column(name = "is_completed")
    private Boolean isCompleted = false;

    // Relationships
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", insertable = false, updatable = false)
    @JsonIgnore
    private User patient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id", insertable = false, updatable = false)
    @JsonIgnore
    private User doctor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", insertable = false, updatable = false)
    @JsonIgnore
    private Booking booking;

    @PrePersist
    public void prePersist() {
        if (this.id == null || this.id.isEmpty()) {
            this.id = UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        }
    }
}

