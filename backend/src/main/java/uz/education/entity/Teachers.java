package uz.education.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.hibernate.annotations.UuidGenerator;

@Entity
@Table(name = "TEACHERS", indexes = {@Index(columnList = "id", unique = true)})
@NoArgsConstructor
@AllArgsConstructor
public class Teachers extends AbstractAuditingEntity {

    @Id
    @UuidGenerator(style = UuidGenerator.Style.RANDOM)
    @Column(name = "id", nullable = false, updatable = false, columnDefinition = "VARCHAR(50)")
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", insertable = false, updatable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    @JsonIgnore
    private User user;

    @Column(name = "user_id", length = 50)
    private String userId;

    @Column(name = "specialization", length = 300)
    private String specialization;

    @Column(name = "experience_year", length = 300)
    private Integer experienceYear;

    @Column(name = "bio", length = 1200)
    private String bio;


}
