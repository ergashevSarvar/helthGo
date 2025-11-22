package uz.education.dto;

import java.util.List;

public class DoctorAvailableTimesResponse {
    private String doctorId;
    private String doctorName;
    private List<String> availableTimes;

    public DoctorAvailableTimesResponse() {
    }

    public DoctorAvailableTimesResponse(String doctorId, String doctorName, List<String> availableTimes) {
        this.doctorId = doctorId;
        this.doctorName = doctorName;
        this.availableTimes = availableTimes;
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
}

