package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import uz.education.entity.Queue;

import java.sql.Date;
import java.util.List;
import java.util.Optional;

@Repository
public interface QueueRepository extends JpaRepository<Queue, Long> {

    /**
     * Find queue by booking ID
     */
    Optional<Queue> findByBookingId(String bookingId);

    /**
     * Find all queues for a specific date and doctor type
     */
    List<Queue> findByQueueDateAndDoctorTypeShortNameOrderByDailySequenceAsc(Date queueDate, String doctorTypeShortName);

    /**
     * Find the maximum daily sequence for a specific date and doctor type
     */
    @Query("SELECT MAX(q.dailySequence) FROM Queue q WHERE q.queueDate = :queueDate AND q.doctorTypeShortName = :doctorTypeShortName AND q.isDeleted = 0")
    Optional<Integer> findMaxDailySequenceByDateAndDoctorType(@Param("queueDate") Date queueDate, @Param("doctorTypeShortName") String doctorTypeShortName);

    /**
     * Find all active queues for a specific date
     */
    @Query("SELECT q FROM Queue q WHERE q.queueDate = :queueDate AND q.isDeleted = 0 ORDER BY q.doctorTypeShortName, q.dailySequence")
    List<Queue> findActiveQueuesByDate(@Param("queueDate") Date queueDate);

    /**
     * Find queues by doctor type short name for today
     */
    @Query("SELECT q FROM Queue q WHERE q.doctorTypeShortName = :shortName AND DATE(q.insTime) = CURRENT_DATE AND q.isDeleted = 0 ORDER BY q.dailySequence")
    List<Queue> findTodaysQueuesByDoctorType(@Param("shortName") String shortName);

    /**
     * Check if a booking already has a queue
     */
    boolean existsByBookingId(String bookingId);
}
