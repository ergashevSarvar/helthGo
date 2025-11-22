package uz.education.dto;

import java.util.List;

public class DoctorAvailableTimesResponse {
    private String doctorId;
    private String doctorName;
    private List<String> availableTimes;
    private String doctorSpeciality;  // From DoctorType
    private String doctorWorkingHours; // From DoctorsWH (e.g., "9:00-18:00")
    private Integer treatTime;         // From LowCategory
    private Integer price1;           // From LowCategory

    public DoctorAvailableTimesResponse() {
    }

    public DoctorAvailableTimesResponse(String doctorId, String doctorName, List<String> availableTimes) {
        this.doctorId = doctorId;
        this.doctorName = doctorName;
        this.availableTimes = availableTimes;
    }

    public DoctorAvailableTimesResponse(String doctorId, String doctorName, List<String> availableTimes,
                                       String doctorSpeciality, String doctorWorkingHours, 
                                       Integer treatTime, Integer price1) {
        this.doctorId = doctorId;
        this.doctorName = doctorName;
        this.availableTimes = availableTimes;
        this.doctorSpeciality = doctorSpeciality;
        this.doctorWorkingHours = doctorWorkingHours;
        this.treatTime = treatTime;
        this.price1 = price1;
    }

    public String getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(String doctorId) {
        this.doctorId = doctorId;
    }

    public String getDoctorName() {
        return doctorName;
    }

    public void setDoctorName(String doctorName) {
        this.doctorName = doctorName;
    }

    public List<String> getAvailableTimes() {
        return availableTimes;
    }

    public void setAvailableTimes(List<String> availableTimes) {
        this.availableTimes = availableTimes;
    }

    public String getDoctorSpeciality() {
        return doctorSpeciality;
    }

    public void setDoctorSpeciality(String doctorSpeciality) {
        this.doctorSpeciality = doctorSpeciality;
    }

    public String getDoctorWorkingHours() {
        return doctorWorkingHours;
    }

    public void setDoctorWorkingHours(String doctorWorkingHours) {
        this.doctorWorkingHours = doctorWorkingHours;
    }

    public Integer getTreatTime() {
        return treatTime;
    }

    public void setTreatTime(Integer treatTime) {
        this.treatTime = treatTime;
    }

    public Integer getPrice1() {
        return price1;
    }

    public void setPrice1(Integer price1) {
        this.price1 = price1;
    }
}

