package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import uz.education.entity.BookingServiceItem;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface BookingServiceItemRepository extends JpaRepository<BookingServiceItem, String> {

       @Query("SELECT bsi FROM BookingServiceItem bsi WHERE bsi.bookingId = :bookingId AND bsi.isDeleted = 0")
       List<BookingServiceItem> findByBookingId(@Param("bookingId") String bookingId);

       @Query("SELECT bsi FROM BookingServiceItem bsi WHERE bsi.bookingId = :bookingId")
       List<BookingServiceItem> findAllByBookingId(@Param("bookingId") String bookingId);

       @Query("SELECT bsi FROM BookingServiceItem bsi " +
                     "JOIN Booking b ON bsi.bookingId = b.id " +
                     "WHERE bsi.isDeleted = 0 AND b.isDeleted = 0 AND b.statusPayment = 1 " +
                     "AND bsi.doctorId IN :doctorIds " +
                     "AND bsi.startTime >= :start AND bsi.startTime < :end")
       List<BookingServiceItem> findPaidByDoctorIdInAndDate(@Param("doctorIds") List<String> doctorIds,
                     @Param("start") LocalDateTime start,
                     @Param("end") LocalDateTime end);

       @Query("SELECT bsi FROM BookingServiceItem bsi " +
                     "JOIN Booking b ON bsi.bookingId = b.id " +
                     "WHERE bsi.isDeleted = 0 AND b.isDeleted = 0 AND b.statusPayment = 1 " +
                     "AND bsi.doctorId = :doctorId " +
                     "AND bsi.startTime >= :start AND bsi.startTime < :end")
       List<BookingServiceItem> findPaidByDoctorIdAndDate(@Param("doctorId") String doctorId,
                     @Param("start") LocalDateTime start,
                     @Param("end") LocalDateTime end);

       @Query("SELECT bsi FROM BookingServiceItem bsi " +
                     "JOIN Booking b ON bsi.bookingId = b.id " +
                     "WHERE bsi.isDeleted = 0 AND b.isDeleted = 0 " +
                     "AND bsi.doctorId = :doctorId " +
                     "AND bsi.startTime >= :start AND bsi.startTime < :end")
       List<BookingServiceItem> findActiveByDoctorIdAndDate(@Param("doctorId") String doctorId,
                     @Param("start") LocalDateTime start,
                     @Param("end") LocalDateTime end);
}
