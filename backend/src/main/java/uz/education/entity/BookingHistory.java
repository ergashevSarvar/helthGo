package uz.education.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "booking_history")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "booking_id", nullable = false)
    private String bookingId;

    @Column(name = "action_type")
    private String actionType; // e.g., "CREATE", "UPDATE", "STATUS_CHANGE"

    @Column(name = "old_value", columnDefinition = "TEXT")
    private String oldValue;

    @Column(name = "new_value", columnDefinition = "TEXT")
    private String newValue;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description; // Uzbek description of the change

    @Column(name = "created_at", updatable = false)
    @CreationTimestamp
    private LocalDateTime createdAt;

    @Column(name = "created_by")
    private String createdBy; // User ID or Name

    @Column(name = "partner_id", length = 50)
    private String partnerId;

    // Explicit getters/setter and builder so code compiles when Lombok annotation processor is not run (e.g. in some IDEs).
    public Long getId() { return id; }
    public String getBookingId() { return bookingId; }
    public String getActionType() { return actionType; }
    public String getOldValue() { return oldValue; }
    public String getNewValue() { return newValue; }
    public String getDescription() { return description; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public String getCreatedBy() { return createdBy; }
    public String getPartnerId() { return partnerId; }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long id;
        private String bookingId;
        private String actionType;
        private String oldValue;
        private String newValue;
        private String description;
        private LocalDateTime createdAt;
        private String createdBy;
        private String partnerId;

        public Builder id(Long id) { this.id = id; return this; }
        public Builder bookingId(String bookingId) { this.bookingId = bookingId; return this; }
        public Builder actionType(String actionType) { this.actionType = actionType; return this; }
        public Builder oldValue(String oldValue) { this.oldValue = oldValue; return this; }
        public Builder newValue(String newValue) { this.newValue = newValue; return this; }
        public Builder description(String description) { this.description = description; return this; }
        public Builder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }
        public Builder createdBy(String createdBy) { this.createdBy = createdBy; return this; }
        public Builder partnerId(String partnerId) { this.partnerId = partnerId; return this; }

        public BookingHistory build() {
            BookingHistory h = new BookingHistory();
            h.id = this.id;
            h.bookingId = this.bookingId;
            h.actionType = this.actionType;
            h.oldValue = this.oldValue;
            h.newValue = this.newValue;
            h.description = this.description;
            h.createdAt = this.createdAt;
            h.createdBy = this.createdBy;
            h.partnerId = this.partnerId;
            return h;
        }
    }
}
