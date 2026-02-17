package uz.education.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.UuidGenerator;

@Entity
@Table(name = "BOOKING_SURVEY", indexes = {
        @Index(columnList = "id", unique = true),
        @Index(columnList = "patient_id"),
        @Index(columnList = "book_id")
}, uniqueConstraints = {
        @UniqueConstraint(columnNames = { "book_id" })
})
@NoArgsConstructor
@AllArgsConstructor
public class BookingSurvey extends AbstractAuditingEntity {

    @Id
    @UuidGenerator(style = UuidGenerator.Style.RANDOM)
    @Column(name = "id", nullable = false, updatable = false, columnDefinition = "VARCHAR(50)")
    private String id;

    @Column(name = "patient_id", length = 50, nullable = false)
    private String patientId;

    @Column(name = "book_id", length = 50, nullable = false)
    private String bookId;

    @Column(name = "accepted", nullable = false)
    private Integer accepted = 0;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description = "";

    @Column(name = "response", columnDefinition = "TEXT")
    private String response;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getPatientId() {
        return patientId;
    }

    public void setPatientId(String patientId) {
        this.patientId = patientId;
    }

    public String getBookId() {
        return bookId;
    }

    public void setBookId(String bookId) {
        this.bookId = bookId;
    }

    public Integer getAccepted() {
        return accepted != null ? accepted : 0;
    }

    public void setAccepted(Integer accepted) {
        this.accepted = accepted != null ? accepted : 0;
    }

    public String getDescription() {
        return description != null ? description : "";
    }

    public void setDescription(String description) {
        this.description = description != null ? description : "";
    }

    public String getResponse() {
        return response;
    }

    public void setResponse(String response) {
        this.response = response;
    }
}
