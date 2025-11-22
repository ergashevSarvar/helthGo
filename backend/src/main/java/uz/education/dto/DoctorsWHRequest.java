package uz.education.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;

import java.time.LocalTime;

public record DoctorsWHRequest(
        
        @NotNull(message = "User ID is required")
        String userId,
        
        // Day status (0 = off, 1 = working, 2 = half-day, etc.)
        @Min(value = 0, message = "Day status must be >= 0")
        @Max(value = 2, message = "Day status must be <= 2")
        Integer monday,
        
        @Min(value = 0, message = "Day status must be >= 0")
        @Max(value = 2, message = "Day status must be <= 2")
        Integer tuesday,
        
        @Min(value = 0, message = "Day status must be >= 0")
        @Max(value = 2, message = "Day status must be <= 2")
        Integer wednesday,
        
        @Min(value = 0, message = "Day status must be >= 0")
        @Max(value = 2, message = "Day status must be <= 2")
        Integer thursday,
        
        @Min(value = 0, message = "Day status must be >= 0")
        @Max(value = 2, message = "Day status must be <= 2")
        Integer friday,
        
        @Min(value = 0, message = "Day status must be >= 0")
        @Max(value = 2, message = "Day status must be <= 2")
        Integer saturday,
        
        @Min(value = 0, message = "Day status must be >= 0")
        @Max(value = 2, message = "Day status must be <= 2")
        Integer sunday,
        
        // Start times
        LocalTime mondayStartTime,
        LocalTime tuesdayStartTime,
        LocalTime wednesdayStartTime,
        LocalTime thursdayStartTime,
        LocalTime fridayStartTime,
        LocalTime saturdayStartTime,
        LocalTime sundayStartTime,
        
        // End times
        LocalTime mondayEndTime,
        LocalTime tuesdayEndTime,
        LocalTime wednesdayEndTime,
        LocalTime thursdayEndTime,
        LocalTime fridayEndTime,
        LocalTime saturdayEndTime,
        LocalTime sundayEndTime,
        
        // Lunch/Dinner times
        LocalTime dinnerStartTime,
        LocalTime dinnerEndTime
) {
}
