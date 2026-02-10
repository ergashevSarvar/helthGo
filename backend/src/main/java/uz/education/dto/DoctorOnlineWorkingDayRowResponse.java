package uz.education.dto;

public record DoctorOnlineWorkingDayRowResponse(
        String userId,
        String doctorName,
        String doctorEmail,
        Integer monday,
        Integer tuesday,
        Integer wednesday,
        Integer thursday,
        Integer friday,
        Integer saturday,
        Integer sunday
) {}
