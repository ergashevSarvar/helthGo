package uz.education.dto;

import uz.education.entity.DoctorsWH;
import uz.education.entity.User;

import java.time.LocalTime;

public record DoctorsWHResponse(
        String id,
        String userId,
        String doctorName,
        String doctorPhone,
        String doctorEmail,
        
        // Day status
        Integer monday,
        Integer tuesday,
        Integer wednesday,
        Integer thursday,
        Integer friday,
        Integer saturday,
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
    
    public static DoctorsWHResponse fromEntity(DoctorsWH doctorsWH) {
        User user = doctorsWH.getUser();
        String doctorName = "";
        String doctorPhone = "";
        String doctorEmail = "";
        
        if (user != null) {
            doctorName = (user.getFirstname() != null ? user.getFirstname() : "") + 
                        " " + (user.getLastname() != null ? user.getLastname() : "");
            doctorName = doctorName.trim();
            doctorPhone = user.getPhone() != null ? user.getPhone() : "";
            doctorEmail = user.getEmail() != null ? user.getEmail() : "";
        }
        
        return new DoctorsWHResponse(
                doctorsWH.getId(),
                doctorsWH.getUserId(),
                doctorName,
                doctorPhone,
                doctorEmail,
                
                doctorsWH.getMonday(),
                doctorsWH.getTuesday(),
                doctorsWH.getWednesday(),
                doctorsWH.getThursday(),
                doctorsWH.getFriday(),
                doctorsWH.getSaturday(),
                doctorsWH.getSunday(),
                
                doctorsWH.getMondayStartTime(),
                doctorsWH.getTuesdayStartTime(),
                doctorsWH.getWednesdayStartTime(),
                doctorsWH.getThursdayStartTime(),
                doctorsWH.getFridayStartTime(),
                doctorsWH.getSaturdayStartTime(),
                doctorsWH.getSundayStartTime(),
                
                doctorsWH.getMondayEndTime(),
                doctorsWH.getTuesdayEndTime(),
                doctorsWH.getWednesdayEndTime(),
                doctorsWH.getThursdayEndTime(),
                doctorsWH.getFridayEndTime(),
                doctorsWH.getSaturdayEndTime(),
                doctorsWH.getSundayEndTime(),
                
                doctorsWH.getDinnerStartTime(),
                doctorsWH.getDinnerEndTime()
        );
    }
}
