package uz.education.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

@Entity
@Table(name = "QUEUE", indexes = {
    @Index(columnList = "id", unique = true),
    @Index(columnList = "booking_id", unique = true),
    @Index(columnList = "queue_date"),
    @Index(columnList = "doctor_type_short_name")
})
@NoArgsConstructor
@AllArgsConstructor
public class Queue extends AbstractAuditingEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "booking_id", insertable = false, updatable = false, unique = true)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Booking booking;

    @Column(name = "booking_id", nullable = false)
    private String bookingId;

    @Column(name = "queue_number", nullable = false, length = 20)
    private String queueNumber;

    @Column(name = "queue_date", columnDefinition = "DATE")
    private java.sql.Date queueDate;

    @Column(name = "doctor_type_short_name", length = 10)
    private String doctorTypeShortName;

    @Column(name = "daily_sequence", nullable = false)
    private Integer dailySequence = 0;

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Booking getBooking() {
        return booking;
    }

    public void setBooking(Booking booking) {
        this.booking = booking;
    }

    public String getBookingId() {
        return bookingId;
    }

    public void setBookingId(String bookingId) {
        this.bookingId = bookingId;
    }

    public String getQueueNumber() {
        return queueNumber;
    }

    public void setQueueNumber(String queueNumber) {
        this.queueNumber = queueNumber;
    }

    public java.sql.Date getQueueDate() {
        return queueDate;
    }

    public void setQueueDate(java.sql.Date queueDate) {
        this.queueDate = queueDate;
    }

    public String getDoctorTypeShortName() {
        return doctorTypeShortName;
    }

    public void setDoctorTypeShortName(String doctorTypeShortName) {
        this.doctorTypeShortName = doctorTypeShortName;
    }

    public Integer getDailySequence() {
        return dailySequence;
    }

    public void setDailySequence(Integer dailySequence) {
        this.dailySequence = dailySequence;
    }
}
