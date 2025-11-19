package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import uz.education.entity.Booking;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, String> {
    
    @Query("SELECT b FROM Booking b WHERE b.isDeleted = 0")
    List<Booking> findAllActive();
    
    @Query("SELECT b FROM Booking b WHERE b.id = ?1 AND b.isDeleted = 0")
    Optional<Booking> findActiveById(String id);
    
    @Query("SELECT b FROM Booking b WHERE b.patientId = ?1 AND b.isDeleted = 0 ORDER BY b.bookingDate DESC, b.bookingTime DESC")
    List<Booking> findByPatientId(String patientId);
    
    @Query("SELECT b FROM Booking b WHERE b.doctorId = ?1 AND b.isDeleted = 0 ORDER BY b.bookingDate ASC, b.bookingTime ASC")
    List<Booking> findByDoctorId(String doctorId);
    
    @Query("SELECT b FROM Booking b WHERE b.doctorId = ?1 AND b.bookingDate = ?2 AND b.isDeleted = 0 ORDER BY b.bookingTime ASC")
    List<Booking> findByDoctorIdAndBookingDate(String doctorId, LocalDate bookingDate);
    
    @Query("SELECT b FROM Booking b WHERE b.doctorId = ?1 AND b.bookingDate = ?2 AND b.bookingTime = ?3 AND b.isDeleted = 0")
    Optional<Booking> findByDoctorIdAndBookingDateAndBookingTime(String doctorId, LocalDate bookingDate, LocalTime bookingTime);
    
    @Query("SELECT b FROM Booking b WHERE b.doctorId = ?1 AND b.bookingDate = ?2 AND b.status IN (0, 1) AND b.isDeleted = 0 ORDER BY b.bookingTime ASC")
    List<Booking> findActiveBookingsByDoctorIdAndDate(String doctorId, LocalDate bookingDate);
    
    @Query("SELECT COUNT(b) FROM Booking b WHERE b.doctorId = ?1 AND b.bookingDate = ?2 AND b.status IN (0, 1) AND b.isDeleted = 0")
    Long countActiveBookingsByDoctorIdAndDate(String doctorId, LocalDate bookingDate);
}

