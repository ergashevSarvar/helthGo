package uz.education.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.UuidGenerator;

@Entity
@Table(name = "PAYME_TRANSACTIONS", indexes = {
    @Index(columnList = "id", unique = true),
    @Index(columnList = "transactionId", unique = true),
    @Index(columnList = "serviceId")
})
@NoArgsConstructor
@AllArgsConstructor
public class Transaction extends AbstractAuditingEntity {

    @Id
    @UuidGenerator(style = UuidGenerator.Style.RANDOM)
    @Column(name = "id", nullable = false, updatable = false, columnDefinition = "VARCHAR(50)")
    private String id;

    @Column(name = "transaction_id", length = 50, unique = true, nullable = false)
    private String transactionId; // Payme transaction ID

    @Column(name = "service_id", length = 50, nullable = false)
    private String serviceId; // Service ID (booking ID or service ID)

    @Column(name = "amount", nullable = false)
    private Long amount; // Amount in tiyin (1 sum = 100 tiyin)

    @Column(name = "state", nullable = false)
    private Integer state; // 0 - created, 1 - paid, 2 - cancelled, -1 - cancelled after paid

    @Column(name = "create_time", nullable = false)
    private Long createTime; // Unix timestamp in milliseconds

    @Column(name = "perform_time")
    private Long performTime; // Unix timestamp when transaction was performed

    @Column(name = "cancel_time")
    private Long cancelTime; // Unix timestamp when transaction was cancelled

    @Column(name = "cancel_reason")
    private Integer cancelReason; // Reason code for cancellation

    @Column(name = "receivers", length = 1000)
    private String receivers; // JSON string of receivers (if needed)

    @Column(name = "booking_id", length = 50)
    private String bookingId; // Reference to booking if applicable

    @Column(name = "description", length = 500)
    private String description;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getTransactionId() {
        return transactionId;
    }

    public void setTransactionId(String transactionId) {
        this.transactionId = transactionId;
    }

    public String getServiceId() {
        return serviceId;
    }

    public void setServiceId(String serviceId) {
        this.serviceId = serviceId;
    }

    public Long getAmount() {
        return amount;
    }

    public void setAmount(Long amount) {
        this.amount = amount;
    }

    public Integer getState() {
        return state;
    }

    public void setState(Integer state) {
        this.state = state;
    }

    public Long getCreateTime() {
        return createTime;
    }

    public void setCreateTime(Long createTime) {
        this.createTime = createTime;
    }

    public Long getPerformTime() {
        return performTime;
    }

    public void setPerformTime(Long performTime) {
        this.performTime = performTime;
    }

    public Long getCancelTime() {
        return cancelTime;
    }

    public void setCancelTime(Long cancelTime) {
        this.cancelTime = cancelTime;
    }

    public Integer getCancelReason() {
        return cancelReason;
    }

    public void setCancelReason(Integer cancelReason) {
        this.cancelReason = cancelReason;
    }

    public String getReceivers() {
        return receivers;
    }

    public void setReceivers(String receivers) {
        this.receivers = receivers;
    }

    public String getBookingId() {
        return bookingId;
    }

    public void setBookingId(String bookingId) {
        this.bookingId = bookingId;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}

