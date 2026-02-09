package uz.education.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;

/**
 * O'zgarish tarixi: bron vaqtini boshqa kunga / boshqa shifokorga ko'chirishda yozib boriladi.
 */
@Entity
@Table(name = "BOOKING_RESCHEDULE_HISTORY", indexes = { @Index(columnList = "id", unique = true) })
public class BookingRescheduleHistory extends AbstractAuditingEntity {

    @Id
    @UuidGenerator(style = UuidGenerator.Style.RANDOM)
    @Column(name = "id", nullable = false, updatable = false, columnDefinition = "VARCHAR(50)")
    private String id;

    @Column(name = "BOOKING_ID", length = 50, nullable = false)
    private String bookingId;

    @Column(name = "PATIENT_ID", length = 50, nullable = false)
    private String patientId;

    @Column(name = "OLD_DOCTOR_ID", length = 50, nullable = false)
    private String oldDoctorId;

    @Column(name = "NEW_DOCTOR_ID", length = 50, nullable = false)
    private String newDoctorId;

    @Column(name = "OLD_START_TIME", columnDefinition = "TIMESTAMP(0) WITHOUT TIME ZONE", nullable = false)
    private LocalDateTime oldStartTime;

    @Column(name = "NEW_START_TIME", columnDefinition = "TIMESTAMP(0) WITHOUT TIME ZONE", nullable = false)
    private LocalDateTime newStartTime;

    public BookingRescheduleHistory() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getBookingId() {
        return bookingId;
    }

    public void setBookingId(String bookingId) {
        this.bookingId = bookingId;
    }

    public String getPatientId() {
        return patientId;
    }

    public void setPatientId(String patientId) {
        this.patientId = patientId;
    }

    public String getOldDoctorId() {
        return oldDoctorId;
    }

    public void setOldDoctorId(String oldDoctorId) {
        this.oldDoctorId = oldDoctorId;
    }

    public String getNewDoctorId() {
        return newDoctorId;
    }

    public void setNewDoctorId(String newDoctorId) {
        this.newDoctorId = newDoctorId;
    }

    public LocalDateTime getOldStartTime() {
        return oldStartTime;
    }

    public void setOldStartTime(LocalDateTime oldStartTime) {
        this.oldStartTime = oldStartTime;
    }

    public LocalDateTime getNewStartTime() {
        return newStartTime;
    }

    public void setNewStartTime(LocalDateTime newStartTime) {
        this.newStartTime = newStartTime;
    }
}
