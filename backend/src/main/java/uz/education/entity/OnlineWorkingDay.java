package uz.education.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.UuidGenerator;

@Entity
@Table(name = "ONLINE_WORKING_DAY", indexes = {
        @Index(columnList = "id", unique = true),
        @Index(columnList = "day_of_week", unique = true)
})
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OnlineWorkingDay extends AbstractAuditingEntity {

    @jakarta.persistence.Id
    @UuidGenerator(style = UuidGenerator.Style.RANDOM)
    @Column(name = "id", nullable = false, updatable = false, columnDefinition = "VARCHAR(50)")
    private String id;

    @Column(name = "day_of_week", nullable = false, unique = true, length = 20)
    private String dayOfWeek;

    @Column(name = "day_order", nullable = false)
    private Integer dayOrder;

    @Column(name = "enabled", nullable = false)
    @Builder.Default
    private Integer enabled = 1;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getDayOfWeek() {
        return dayOfWeek;
    }

    public void setDayOfWeek(String dayOfWeek) {
        this.dayOfWeek = dayOfWeek;
    }

    public Integer getDayOrder() {
        return dayOrder;
    }

    public void setDayOrder(Integer dayOrder) {
        this.dayOrder = dayOrder;
    }

    public Integer getEnabled() {
        return enabled;
    }

    public void setEnabled(Integer enabled) {
        this.enabled = enabled;
    }
}
