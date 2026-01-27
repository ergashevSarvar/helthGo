package uz.education.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;

@Entity
@Table(name = "BOOKING_SERVICE_ITEM", indexes = {
    @Index(columnList = "id", unique = true),
    @Index(columnList = "bookingId"),
    @Index(columnList = "doctorId")
})
@NoArgsConstructor
@AllArgsConstructor
public class BookingServiceItem extends AbstractAuditingEntity {

    @Id
    @UuidGenerator(style = UuidGenerator.Style.RANDOM)
    @Column(name = "id", nullable = false, updatable = false, columnDefinition = "VARCHAR(50)")
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "BOOKING_ID", insertable = false, updatable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    @JsonIgnore
    private Booking booking;

    @Column(name = "BOOKING_ID", length = 50, nullable = false)
    private String bookingId;

    @Column(name = "DOCTOR_ID", length = 50, nullable = false)
    private String doctorId;

    @Column(name = "PARTNER_ID", length = 50)
    private String partnerId;

    @Column(name = "TOP_CATEGORY_ID")
    private Long topCategoryId;

    @Column(name = "CATEGORY_ID")
    private Long categoryId;

    @Column(name = "LOW_CATEGORY_ID")
    private Long lowCategoryId;

    @Column(name = "price", nullable = false)
    private Integer price = 0;

    @Column(name = "start_time", columnDefinition = "TIMESTAMP(0) WITHOUT TIME ZONE")
    private LocalDateTime startTime;

    @Column(name = "finish_time", columnDefinition = "TIMESTAMP(0) WITHOUT TIME ZONE")
    private LocalDateTime finishTime;

    public String getId() {
        return id;
    }

    public void setId(String id) {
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

    public String getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(String doctorId) {
        this.doctorId = doctorId;
    }

    public String getPartnerId() {
        return partnerId;
    }

    public void setPartnerId(String partnerId) {
        this.partnerId = partnerId;
    }

    public Long getTopCategoryId() {
        return topCategoryId;
    }

    public void setTopCategoryId(Long topCategoryId) {
        this.topCategoryId = topCategoryId;
    }

    public Long getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Long categoryId) {
        this.categoryId = categoryId;
    }

    public Long getLowCategoryId() {
        return lowCategoryId;
    }

    public void setLowCategoryId(Long lowCategoryId) {
        this.lowCategoryId = lowCategoryId;
    }

    public Integer getPrice() {
        return price;
    }

    public void setPrice(Integer price) {
        this.price = price;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public LocalDateTime getFinishTime() {
        return finishTime;
    }

    public void setFinishTime(LocalDateTime finishTime) {
        this.finishTime = finishTime;
    }
}
