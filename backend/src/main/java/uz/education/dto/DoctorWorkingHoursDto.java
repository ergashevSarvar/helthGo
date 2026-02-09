package uz.education.dto;

import java.util.List;

public class DoctorWorkingHoursDto {
    private final String startTime;
    private final String endTime;
    private final boolean hasHours;
    private final boolean expired;
    private final Integer dayStatus;
    private final boolean workingToday;
    private final List<String> weekDays;

    public DoctorWorkingHoursDto(String startTime, String endTime, boolean hasHours, boolean expired, Integer dayStatus, boolean workingToday) {
        this(startTime, endTime, hasHours, expired, dayStatus, workingToday, List.of());
    }

    public DoctorWorkingHoursDto(String startTime, String endTime, boolean hasHours, boolean expired, Integer dayStatus, boolean workingToday, List<String> weekDays) {
        this.startTime = startTime;
        this.endTime = endTime;
        this.hasHours = hasHours;
        this.expired = expired;
        this.dayStatus = dayStatus;
        this.workingToday = workingToday;
        this.weekDays = weekDays != null ? weekDays : List.of();
    }

    public String getStartTime() {
        return startTime;
    }

    public String getEndTime() {
        return endTime;
    }

    public boolean isHasHours() {
        return hasHours;
    }

    public boolean isExpired() {
        return expired;
    }

    public Integer getDayStatus() {
        return dayStatus;
    }

    public boolean isWorkingToday() {
        return workingToday;
    }

    public List<String> getWeekDays() {
        return weekDays;
    }
}
