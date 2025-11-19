package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import uz.education.entity.Booking;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, String> {
    
    @Query("SELECT b FROM Booking b WHERE b.isDeleted = 0")
    List<Booking> findAllActive();
    
    @Query("SELECT b FROM Booking b WHERE b.id = ?1 AND b.isDeleted = 0")
    Optional<Booking> findActiveById(String id);
    
    @Query("SELECT b FROM Booking b WHERE b.patientId = ?1 AND b.isDeleted = 0 ORDER BY b.insTime DESC")
    List<Booking> findByPatientId(String patientId);
    
    @Query("SELECT b FROM Booking b WHERE b.doctorId = ?1 AND b.isDeleted = 0 ORDER BY b.insTime ASC")
    List<Booking> findByDoctorId(String doctorId);
}

