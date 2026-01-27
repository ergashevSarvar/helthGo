package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import uz.education.entity.MedicalReportTemplate;

import java.util.List;

@Repository
public interface MedicalReportTemplateRepository extends JpaRepository<MedicalReportTemplate, String> {

    @Query("SELECT m FROM MedicalReportTemplate m WHERE m.doctorId = :doctorId AND m.isDeleted = :isDeleted ORDER BY m.insTime DESC")
    List<MedicalReportTemplate> findByDoctorIdAndIsDeletedEqualsOrderByInsTimeDesc(
            @Param("doctorId") String doctorId,
            @Param("isDeleted") int isDeleted
    );
}

