package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import uz.education.entity.BookingRescheduleHistory;

import java.util.List;

@Repository
public interface BookingRescheduleHistoryRepository extends JpaRepository<BookingRescheduleHistory, String> {

    @Query("SELECT h FROM BookingRescheduleHistory h WHERE h.bookingId = :bookingId AND (h.isDeleted IS NULL OR h.isDeleted = 0) ORDER BY h.insTime DESC")
    List<BookingRescheduleHistory> findByBookingId(@Param("bookingId") String bookingId);
}
