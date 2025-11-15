package uz.education.dto;

public class DoctorStatisticsDto {
    private Long specialityId;
    private String specialityNameUz;
    private String specialityNameRu;
    private Long doctorCount;

    public DoctorStatisticsDto() {}

    public DoctorStatisticsDto(Long specialityId, String specialityNameUz, String specialityNameRu, Long doctorCount) {
        this.specialityId = specialityId;
        this.specialityNameUz = specialityNameUz;
        this.specialityNameRu = specialityNameRu;
        this.doctorCount = doctorCount;
    }

    public Long getSpecialityId() {
        return specialityId;
    }

    public void setSpecialityId(Long specialityId) {
        this.specialityId = specialityId;
    }

    public String getSpecialityNameUz() {
        return specialityNameUz;
    }

    public void setSpecialityNameUz(String specialityNameUz) {
        this.specialityNameUz = specialityNameUz;
    }

    public String getSpecialityNameRu() {
        return specialityNameRu;
    }

    public void setSpecialityNameRu(String specialityNameRu) {
        this.specialityNameRu = specialityNameRu;
    }

    public Long getDoctorCount() {
        return doctorCount;
    }

    public void setDoctorCount(Long doctorCount) {
        this.doctorCount = doctorCount;
    }
}
