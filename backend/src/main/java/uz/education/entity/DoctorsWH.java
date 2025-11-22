package uz.education.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalTime;

@Entity
@Table(name = "DOCTORS_WH", indexes = {@Index(columnList = "id", unique = true)})
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DoctorsWH extends AbstractAuditingEntity {

    @Id
    @UuidGenerator(style = UuidGenerator.Style.RANDOM)
    @Column(name = "id", nullable = false, updatable = false, columnDefinition = "VARCHAR(50)")
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "USER_ID", insertable = false, updatable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    @JsonIgnore
    private User user;

    @Column(name = "USER_ID", length = 50, nullable = false)
    private String userId;

    // === Day Status (0 = off, 1 = working, 2 = half-day, etc.) ===
    @Column(name = "monday", nullable = false)
    @Builder.Default
    private Integer monday = 0;

    @Column(name = "tuesday", nullable = false)
    @Builder.Default
    private Integer tuesday = 0;

    @Column(name = "wednesday", nullable = false)
    @Builder.Default
    private Integer wednesday = 0;

    @Column(name = "thursday", nullable = false)
    @Builder.Default
    private Integer thursday = 0;

    @Column(name = "friday", nullable = false)
    @Builder.Default
    private Integer friday = 0;

    @Column(name = "saturday", nullable = false)
    @Builder.Default
    private Integer saturday = 0;

    @Column(name = "sunday", nullable = false)
    @Builder.Default
    private Integer sunday = 0;

    // === Start Times (LocalTime → PostgreSQL TIME) ===
    @Column(name = "monday_start_time", columnDefinition = "TIME")
    private LocalTime mondayStartTime;

    @Column(name = "tuesday_start_time", columnDefinition = "TIME")
    private LocalTime tuesdayStartTime;

    @Column(name = "wednesday_start_time", columnDefinition = "TIME")
    private LocalTime wednesdayStartTime;

    @Column(name = "thursday_start_time", columnDefinition = "TIME")
    private LocalTime thursdayStartTime;

    @Column(name = "friday_start_time", columnDefinition = "TIME")
    private LocalTime fridayStartTime;

    @Column(name = "saturday_start_time", columnDefinition = "TIME")
    private LocalTime saturdayStartTime;

    @Column(name = "sunday_start_time", columnDefinition = "TIME")
    private LocalTime sundayStartTime;

    // === End Times ===
    @Column(name = "monday_end_time", columnDefinition = "TIME")
    private LocalTime mondayEndTime;

    @Column(name = "tuesday_end_time", columnDefinition = "TIME")
    private LocalTime tuesdayEndTime;

    @Column(name = "wednesday_end_time", columnDefinition = "TIME")
    private LocalTime wednesdayEndTime;

    @Column(name = "thursday_end_time", columnDefinition = "TIME")
    private LocalTime thursdayEndTime;

    @Column(name = "friday_end_time", columnDefinition = "TIME")
    private LocalTime fridayEndTime;

    @Column(name = "saturday_end_time", columnDefinition = "TIME")
    private LocalTime saturdayEndTime;

    @Column(name = "sunday_end_time", columnDefinition = "TIME")
    private LocalTime sundayEndTime;

    @Column(name = "dinner_start_time", columnDefinition = "TIME")
    private LocalTime dinnerStartTime;

    @Column(name = "dinner_end_time", columnDefinition = "TIME")
    private LocalTime dinnerEndTime;

    // === Soft Delete Field ===
    @Column(name = "is_deleted", nullable = false)
    @Builder.Default
    private Integer isDeleted = 0;

    public LocalTime getDinnerStartTime() {
        return dinnerStartTime;
    }

    public void setDinnerStartTime(LocalTime dinnerStartTime) {
        this.dinnerStartTime = dinnerStartTime;
    }

    public LocalTime getDinnerEndTime() {
        return dinnerEndTime;
    }

    public void setDinnerEndTime(LocalTime dinnerEndTime) {
        this.dinnerEndTime = dinnerEndTime;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public Integer getMonday() {
        return monday;
    }

    public void setMonday(Integer monday) {
        this.monday = monday;
    }

    public Integer getTuesday() {
        return tuesday;
    }

    public void setTuesday(Integer tuesday) {
        this.tuesday = tuesday;
    }

    public Integer getWednesday() {
        return wednesday;
    }

    public void setWednesday(Integer wednesday) {
        this.wednesday = wednesday;
    }

    public Integer getThursday() {
        return thursday;
    }

    public void setThursday(Integer thursday) {
        this.thursday = thursday;
    }

    public Integer getFriday() {
        return friday;
    }

    public void setFriday(Integer friday) {
        this.friday = friday;
    }

    public Integer getSaturday() {
        return saturday;
    }

    public void setSaturday(Integer saturday) {
        this.saturday = saturday;
    }

    public Integer getSunday() {
        return sunday;
    }

    public void setSunday(Integer sunday) {
        this.sunday = sunday;
    }

    public LocalTime getMondayStartTime() {
        return mondayStartTime;
    }

    public void setMondayStartTime(LocalTime mondayStartTime) {
        this.mondayStartTime = mondayStartTime;
    }

    public LocalTime getTuesdayStartTime() {
        return tuesdayStartTime;
    }

    public void setTuesdayStartTime(LocalTime tuesdayStartTime) {
        this.tuesdayStartTime = tuesdayStartTime;
    }

    public LocalTime getWednesdayStartTime() {
        return wednesdayStartTime;
    }

    public void setWednesdayStartTime(LocalTime wednesdayStartTime) {
        this.wednesdayStartTime = wednesdayStartTime;
    }

    public LocalTime getThursdayStartTime() {
        return thursdayStartTime;
    }

    public void setThursdayStartTime(LocalTime thursdayStartTime) {
        this.thursdayStartTime = thursdayStartTime;
    }

    public LocalTime getFridayStartTime() {
        return fridayStartTime;
    }

    public void setFridayStartTime(LocalTime fridayStartTime) {
        this.fridayStartTime = fridayStartTime;
    }

    public LocalTime getSaturdayStartTime() {
        return saturdayStartTime;
    }

    public void setSaturdayStartTime(LocalTime saturdayStartTime) {
        this.saturdayStartTime = saturdayStartTime;
    }

    public LocalTime getSundayStartTime() {
        return sundayStartTime;
    }

    public void setSundayStartTime(LocalTime sundayStartTime) {
        this.sundayStartTime = sundayStartTime;
    }

    public LocalTime getMondayEndTime() {
        return mondayEndTime;
    }

    public void setMondayEndTime(LocalTime mondayEndTime) {
        this.mondayEndTime = mondayEndTime;
    }

    public LocalTime getTuesdayEndTime() {
        return tuesdayEndTime;
    }

    public void setTuesdayEndTime(LocalTime tuesdayEndTime) {
        this.tuesdayEndTime = tuesdayEndTime;
    }

    public LocalTime getWednesdayEndTime() {
        return wednesdayEndTime;
    }

    public void setWednesdayEndTime(LocalTime wednesdayEndTime) {
        this.wednesdayEndTime = wednesdayEndTime;
    }

    public LocalTime getThursdayEndTime() {
        return thursdayEndTime;
    }

    public void setThursdayEndTime(LocalTime thursdayEndTime) {
        this.thursdayEndTime = thursdayEndTime;
    }

    public LocalTime getFridayEndTime() {
        return fridayEndTime;
    }

    public void setFridayEndTime(LocalTime fridayEndTime) {
        this.fridayEndTime = fridayEndTime;
    }

    public LocalTime getSaturdayEndTime() {
        return saturdayEndTime;
    }

    public void setSaturdayEndTime(LocalTime saturdayEndTime) {
        this.saturdayEndTime = saturdayEndTime;
    }

    public LocalTime getSundayEndTime() {
        return sundayEndTime;
    }

    public void setSundayEndTime(LocalTime sundayEndTime) {
        this.sundayEndTime = sundayEndTime;
    }

    public Integer getIsDeleted() {
        return isDeleted;
    }

    public void setIsDeleted(Integer isDeleted) {
        this.isDeleted = isDeleted;
    }
}