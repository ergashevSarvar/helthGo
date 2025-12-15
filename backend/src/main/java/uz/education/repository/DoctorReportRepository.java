package uz.education.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import uz.education.entity.DoctorReport;

import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorReportRepository extends JpaRepository<DoctorReport, Long> {

    @Query("SELECT dr FROM DoctorReport dr WHERE dr.deleted = 0")
    List<DoctorReport> findAllActive();

    @Query("SELECT dr FROM DoctorReport dr WHERE dr.deleted = 0")
    Page<DoctorReport> findAllActive(Pageable pageable);

    @Query("SELECT dr FROM DoctorReport dr WHERE dr.id = :id AND dr.deleted = 0")
    Optional<DoctorReport> findActiveById(@Param("id") Long id);

    @Query("SELECT dr FROM DoctorReport dr WHERE dr.doctorId = :doctorId AND dr.deleted = 0 ORDER BY dr.createdDate DESC")
    List<DoctorReport> findByDoctorIdAndDeletedFalse(@Param("doctorId") String doctorId);

    @Query("SELECT dr FROM DoctorReport dr WHERE dr.doctorId = :doctorId AND dr.deleted = 0 AND dr.createdDate >= :startDate AND dr.createdDate <= :endDate ORDER BY dr.createdDate DESC")
    List<DoctorReport> findByDoctorIdAndDateRange(@Param("doctorId") String doctorId, @Param("startDate") java.time.LocalDateTime startDate, @Param("endDate") java.time.LocalDateTime endDate);

    @Query("SELECT dr FROM DoctorReport dr WHERE dr.doctorId = :doctorId AND dr.deleted = 0")
    Page<DoctorReport> findByDoctorIdAndDeletedFalse(@Param("doctorId") String doctorId, Pageable pageable);

    @Query("SELECT SUM(dr.summa) FROM DoctorReport dr WHERE dr.doctorId = :doctorId AND dr.deleted = 0")
    Double getTotalSummaByDoctorId(@Param("doctorId") String doctorId);

    @Query("SELECT SUM(dr.summa) FROM DoctorReport dr WHERE dr.doctorId = :doctorId AND dr.paidType = :paidType AND dr.deleted = 0")
    Double getTotalSummaByDoctorIdAndPaidType(@Param("doctorId") String doctorId, @Param("paidType") String paidType);
}