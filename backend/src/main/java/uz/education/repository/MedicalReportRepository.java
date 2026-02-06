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
    @Query("SELECT m FROM MedicalReport m WHERE m.bookingId = :bookingId AND m.isDeleted = :isDeleted")
    Optional<MedicalReport> findByBookingIdAndIsDeletedEquals(@Param("bookingId") String bookingId,
            @Param("isDeleted") int isDeleted);

    // Doctor ID bo'yicha barcha xulosa
    @Query("SELECT m FROM MedicalReport m WHERE m.doctorId = :doctorId AND m.isDeleted = :isDeleted ORDER BY m.insTime DESC")
    List<MedicalReport> findByDoctorIdAndIsDeletedEqualsOrderByInsTimeDesc(@Param("doctorId") String doctorId,
            @Param("isDeleted") int isDeleted);

    // Patient ID bo'yicha barcha xulosa
    @Query("SELECT m FROM MedicalReport m WHERE m.patientId = :patientId AND m.isDeleted = :isDeleted ORDER BY m.insTime DESC")
    List<MedicalReport> findByPatientIdAndIsDeletedEqualsOrderByInsTimeDesc(@Param("patientId") String patientId,
            @Param("isDeleted") int isDeleted);

    // ID bo'yicha topish (public access uchun - QR kod orqali)
    @Query("SELECT m FROM MedicalReport m WHERE m.id = :id AND m.isDeleted = 0 AND m.isCompleted = true")
    Optional<MedicalReport> findCompletedById(@Param("id") String id);

    // Booking ID bo'yicha mavjudligini tekshirish
    @Query("SELECT CASE WHEN COUNT(m) > 0 THEN true ELSE false END FROM MedicalReport m WHERE m.bookingId = :bookingId AND m.isDeleted = :isDeleted")
    boolean existsByBookingIdAndIsDeletedEquals(@Param("bookingId") String bookingId,
            @Param("isDeleted") int isDeleted);

    @Query("SELECT COUNT(m) FROM MedicalReport m WHERE m.isDeleted = 0")
    long countAllActive();

    @Query("SELECT COUNT(m) FROM MedicalReport m WHERE m.isDeleted = 0 AND m.insTime >= :startDate AND m.insTime <= :endDate")
    long countAllActiveByDateRange(@Param("startDate") java.util.Date startDate,
            @Param("endDate") java.util.Date endDate);
}
