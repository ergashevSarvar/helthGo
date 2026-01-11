package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import uz.education.entity.MedicalReport;

import java.util.List;
import java.util.Optional;

@Repository
public interface MedicalReportRepository extends JpaRepository<MedicalReport, String> {

    // Booking ID bo'yicha topish
    Optional<MedicalReport> findByBookingIdAndIsDeletedEquals(String bookingId, int isDeleted);

    // Doctor ID bo'yicha barcha xulosa
    List<MedicalReport> findByDoctorIdAndIsDeletedEqualsOrderByInsTimeDesc(String doctorId, int isDeleted);

    // Patient ID bo'yicha barcha xulosa
    List<MedicalReport> findByPatientIdAndIsDeletedEqualsOrderByInsTimeDesc(String patientId, int isDeleted);

    // ID bo'yicha topish (public access uchun - QR kod orqali)
    @Query("SELECT m FROM MedicalReport m WHERE m.id = :id AND m.isDeleted = 0 AND m.isCompleted = true")
    Optional<MedicalReport> findCompletedById(@Param("id") String id);

    // Booking ID bo'yicha mavjudligini tekshirish
    boolean existsByBookingIdAndIsDeletedEquals(String bookingId, int isDeleted);
}

