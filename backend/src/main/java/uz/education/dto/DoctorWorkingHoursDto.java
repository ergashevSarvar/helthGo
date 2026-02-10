package uz.education.dto;

import java.util.List;
import java.util.Map;

public class DoctorWorkingHoursDto {
    private final String startTime;
    private final String endTime;
    private final boolean hasHours;
    private final boolean expired;
    private final Integer dayStatus;
    private final boolean workingToday;
    private final List<String> weekDays;
    private final Map<String, String> dayStartTimes;
    private final Map<String, String> dayEndTimes;

    public DoctorWorkingHoursDto(String startTime, String endTime, boolean hasHours, boolean expired, Integer dayStatus, boolean workingToday) {
        this(startTime, endTime, hasHours, expired, dayStatus, workingToday, List.of(), Map.of(), Map.of());
    }

    public DoctorWorkingHoursDto(String startTime, String endTime, boolean hasHours, boolean expired, Integer dayStatus, boolean workingToday, List<String> weekDays, Map<String, String> dayStartTimes, Map<String, String> dayEndTimes) {
        this.startTime = startTime;
        this.endTime = endTime;
        this.hasHours = hasHours;
        this.expired = expired;
        this.dayStatus = dayStatus;
        this.workingToday = workingToday;
        this.weekDays = weekDays != null ? weekDays : List.of();
        this.dayStartTimes = dayStartTimes != null ? dayStartTimes : Map.of();
        this.dayEndTimes = dayEndTimes != null ? dayEndTimes : Map.of();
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

    public Map<String, String> getDayStartTimes() {
        return dayStartTimes;
    }

    public Map<String, String> getDayEndTimes() {
        return dayEndTimes;
    }
}
