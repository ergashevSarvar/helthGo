package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import uz.education.entity.Booking;

import java.util.Date;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, String> {

       @Query("SELECT b FROM Booking b WHERE b.isDeleted = 0 ORDER BY b.insTime DESC")
       List<Booking> findAllActive();

       @Query(value = "SELECT * FROM booking WHERE isdeleted = 1 ORDER BY instime DESC", nativeQuery = true)
       List<Booking> findAllDeleted();

       @Query("SELECT b FROM Booking b WHERE b.isDeleted = 0 ORDER BY b.startTime DESC")
       List<Booking> findAllActiveOrderByStartTimeDesc();

       @Query("SELECT b FROM Booking b WHERE b.id = ?1 AND b.isDeleted = 0")
       Optional<Booking> findActiveById(String id);

       @Query("SELECT b FROM Booking b WHERE b.patientId = ?1 AND b.isDeleted = 0 ORDER BY b.insTime DESC")
       List<Booking> findByPatientId(String patientId);

       @Query("SELECT b FROM Booking b WHERE b.patientId = ?1 AND b.isDeleted = 0 ORDER BY b.startTime ASC")
       List<Booking> findByPatientIdOrderByStartTime(String patientId);

       @Query("SELECT b FROM Booking b WHERE b.patientId = ?1 AND b.startTime >= ?2 AND b.startTime <= ?3 AND b.isDeleted = 0")
       List<Booking> findByPatientIdAndDateRange(String patientId, java.time.LocalDateTime startDateTime,
                     java.time.LocalDateTime endDateTime);

       @Query("SELECT b FROM Booking b WHERE b.doctorId = ?1 AND b.isDeleted = 0 ORDER BY b.insTime DESC")
       List<Booking> findByDoctorId(String doctorId);

       @Query("SELECT b FROM Booking b WHERE b.doctorId = ?1 AND b.isDeleted = 0 ORDER BY b.startTime DESC")
       List<Booking> findByDoctorIdOrderByStartTimeDesc(String doctorId);

       @Query("SELECT b FROM Booking b WHERE b.doctorId = ?1 AND b.status = 0 AND b.isDeleted = 0 " +
                     "AND b.startTime >= ?2 AND b.startTime < ?3 ORDER BY b.startTime ASC")
       List<Booking> findByDoctorIdAndDateAndStatusPending(String doctorId,
                     java.time.LocalDateTime startOfDay,
                     java.time.LocalDateTime startOfNextDay);

       @Query("SELECT b FROM Booking b WHERE b.startTime >= ?1 AND b.startTime <= ?2 AND b.isDeleted = 0 ORDER BY b.startTime DESC")
       List<Booking> findAllActiveByStartTimeBetween(java.time.LocalDateTime start, java.time.LocalDateTime end);

       @Query("SELECT b FROM Booking b WHERE b.doctorId = ?1 AND b.startTime = ?2 AND b.statusPayment = 1 AND b.isDeleted = 0 AND b.id != ?3")
       List<Booking> findConflictingPaidBookings(String doctorId, java.time.LocalDateTime startTime,
                     String excludeBookingId);

       @Query("SELECT b FROM Booking b WHERE b.doctorId IN ?1 AND b.startTime >= ?2 AND b.startTime < ?3 AND b.isDeleted = 0")
       List<Booking> findByDoctorIdInAndDate(List<String> doctorIds,
                     java.time.LocalDateTime startOfDay,
                     java.time.LocalDateTime startOfNextDay);

       @Query("SELECT b FROM Booking b WHERE b.doctorId = ?1 AND b.startTime >= ?2 AND b.startTime < ?3 AND b.statusPayment = 1 AND b.isDeleted = 0")
       List<Booking> findPaidByDoctorIdAndDate(String doctorId, java.time.LocalDateTime start,
                     java.time.LocalDateTime end);

       // Statistics queries - get all paid bookings, filtering will be done in service
       @Query("SELECT b FROM Booking b WHERE b.statusPayment = 1 AND b.isDeleted = 0")
       List<Booking> findAllPaidBookings();

       @Query("SELECT b FROM Booking b WHERE b.statusPayment = 1 AND b.isDeleted = 0 " +
                     "AND b.insTime >= ?1 AND b.insTime <= ?2")
       List<Booking> findPaidBookingsByInsTimeRange(Date start, Date end);

       @Query("SELECT b FROM Booking b WHERE b.startTime >= ?1 AND b.startTime <= ?2 AND b.isDeleted = 0")
       List<Booking> findByStartTimeBetween(java.time.LocalDateTime start, java.time.LocalDateTime end);

       /**
        * Find conflicting unpaid bookings for the same doctor and start time
        * Excludes the current booking ID and only returns unpaid bookings
        * (statusPayment = 0)
        */
       @Query("SELECT b FROM Booking b WHERE b.doctorId = ?1 AND b.startTime = ?2 AND b.statusPayment = 0 AND b.isDeleted = 0 AND b.id != ?3")
       List<Booking> findConflictingUnpaidBookings(String doctorId, java.time.LocalDateTime startTime,
                     String excludeBookingId);

       /**
        * Bir shifokor uchun berilgan start_time band yoki yo'q (boshqa aktiv bron
        * bor-yo'q). excludeId bo'lsa shu bron chiqarib tashlanadi (update uchun).
        */
       @Query("SELECT COUNT(b) FROM Booking b WHERE b.doctorId = :doctorId AND b.startTime = :startTime AND b.isDeleted = 0 AND (:excludeId IS NULL OR b.id <> :excludeId)")
       long countByDoctorIdAndStartTimeAndIsDeleted0(@Param("doctorId") String doctorId,
                     @Param("startTime") java.time.LocalDateTime startTime,
                     @Param("excludeId") String excludeId);

       /**
        * Bir shifokor uchun start_time [startFrom, startTo] oralig'ida boshqa aktiv
        * bron bormi (5 daqiqa bufer: yangi start_time mavjud start_time dan 5 d dan
        * yaqin bo'lmasin).
        */
       @Query("SELECT COUNT(b) FROM Booking b WHERE b.doctorId = :doctorId AND b.startTime >= :startFrom AND b.startTime <= :startTo AND b.isDeleted = 0 AND (:excludeId IS NULL OR b.id <> :excludeId)")
       long countByDoctorIdAndStartTimeBetweenAndIsDeleted0(@Param("doctorId") String doctorId,
                     @Param("startFrom") java.time.LocalDateTime startFrom,
                     @Param("startTo") java.time.LocalDateTime startTo,
                     @Param("excludeId") String excludeId);

       /**
        * Find paid bookings (statusPayment = 1) that start within a time range
        * Used for sending reminder notifications
        */
       @Query("SELECT b FROM Booking b WHERE b.statusPayment = 1 AND b.isDeleted = 0 " +
                     "AND b.startTime >= ?1 AND b.startTime <= ?2")
       List<Booking> findPaidBookingsByStartTimeRange(java.time.LocalDateTime startTime,
                     java.time.LocalDateTime endTime);

       @Query("SELECT COUNT(b) FROM Booking b WHERE b.isDeleted = 0")
       long countAllActive();

       @Query("SELECT COUNT(b) FROM Booking b WHERE b.isDeleted = 0 AND b.status = ?1")
       long countByStatus(Integer status);

       @Query("SELECT COUNT(b) FROM Booking b WHERE b.isDeleted = 0 AND b.status IN ?1")
       long countByStatusIn(java.util.List<Integer> statuses);

       @Query("SELECT COALESCE(SUM(b.price), 0) FROM Booking b WHERE b.statusPayment = 1 AND b.isDeleted = 0 AND b.status IN (1, 3)")
       long sumPaidPrice();

       @Query("SELECT COUNT(b) FROM Booking b WHERE b.isDeleted = 0 AND b.insTime >= ?1 AND b.insTime <= ?2")
       long countAllActiveByDateRange(Date start, Date end);

       @Query("SELECT COUNT(b) FROM Booking b WHERE b.isDeleted = 0 AND b.status = ?1 AND b.insTime >= ?2 AND b.insTime <= ?3")
       long countByStatusAndDateRange(Integer status, Date start, Date end);

       @Query("SELECT COUNT(b) FROM Booking b WHERE b.isDeleted = 0 AND b.status IN ?1 AND b.insTime >= ?2 AND b.insTime <= ?3")
       long countByStatusInAndDateRange(java.util.List<Integer> statuses, Date start, Date end);

       @Query("SELECT COALESCE(SUM(b.price), 0) FROM Booking b WHERE b.statusPayment = 1 AND b.isDeleted = 0 AND b.status IN (1, 3) AND b.insTime >= ?1 AND b.insTime <= ?2")
       long sumPaidPriceByDateRange(Date start, Date end);

       @Query("SELECT COALESCE(SUM(b.priceCash), 0) FROM Booking b WHERE b.statusPayment = 1 AND b.isDeleted = 0 AND b.status IN (1, 3) AND b.insTime >= ?1 AND b.insTime <= ?2")
       long sumPriceCashByDateRange(Date start, Date end);

       @Query("SELECT COALESCE(SUM(b.priceCard), 0) FROM Booking b WHERE b.statusPayment = 1 AND b.isDeleted = 0 AND b.status IN (1, 3) AND b.insTime >= ?1 AND b.insTime <= ?2")
       long sumPriceCardByDateRange(Date start, Date end);

       @Query("SELECT COALESCE(SUM(b.priceElectron), 0) FROM Booking b WHERE b.statusPayment = 1 AND b.isDeleted = 0 AND b.status IN (1, 3) AND b.insTime >= ?1 AND b.insTime <= ?2")
       long sumPriceElectronByDateRange(Date start, Date end);

       @Query("SELECT COALESCE(SUM(b.priceCash), 0) FROM Booking b WHERE b.statusPayment = 1 AND b.isDeleted = 0 AND b.status IN (1, 3)")
       long sumPriceCash();

       @Query("SELECT COALESCE(SUM(b.priceCard), 0) FROM Booking b WHERE b.statusPayment = 1 AND b.isDeleted = 0 AND b.status IN (1, 3)")
       long sumPriceCard();

       @Query("SELECT COALESCE(SUM(b.priceElectron), 0) FROM Booking b WHERE b.statusPayment = 1 AND b.isDeleted = 0 AND b.status IN (1, 3)")
       long sumPriceElectron();

       // Statistics queries by startTime (for improved reports)

       @Query("SELECT COALESCE(SUM(b.price), 0) FROM Booking b WHERE b.statusPayment = 1 AND b.isDeleted = 0 AND b.status IN (1, 3) AND b.startTime >= ?1 AND b.startTime < ?2")
       long sumPaidPriceByStartTimeRange(java.time.LocalDateTime start, java.time.LocalDateTime end);

       @Query("SELECT COALESCE(SUM(b.priceCash), 0) FROM Booking b WHERE b.statusPayment = 1 AND b.isDeleted = 0 AND b.status IN (1, 3) AND b.startTime >= ?1 AND b.startTime < ?2")
       long sumPriceCashByStartTimeRange(java.time.LocalDateTime start, java.time.LocalDateTime end);

       @Query("SELECT COALESCE(SUM(b.priceCard), 0) FROM Booking b WHERE b.statusPayment = 1 AND b.isDeleted = 0 AND b.status IN (1, 3) AND b.startTime >= ?1 AND b.startTime < ?2")
       long sumPriceCardByStartTimeRange(java.time.LocalDateTime start, java.time.LocalDateTime end);

       @Query("SELECT COALESCE(SUM(b.priceElectron), 0) FROM Booking b WHERE b.statusPayment = 1 AND b.isDeleted = 0 AND b.status IN (1, 3) AND b.startTime >= ?1 AND b.startTime < ?2")
       long sumPriceElectronByStartTimeRange(java.time.LocalDateTime start, java.time.LocalDateTime end);

       @Query("SELECT COUNT(b) FROM Booking b WHERE b.isDeleted = 0 AND b.status IN ?1 AND b.startTime >= ?2 AND b.startTime < ?3")
       long countByStatusInAndStartTimeRange(java.util.List<Integer> statuses, java.time.LocalDateTime start,
                     java.time.LocalDateTime end);

       @Query("SELECT COUNT(b) FROM Booking b WHERE b.isDeleted = 0 AND b.status = ?1 AND b.startTime >= ?2 AND b.startTime < ?3")
       long countByStatusAndStartTimeRange(Integer status, java.time.LocalDateTime start, java.time.LocalDateTime end);

       @Query("SELECT COUNT(b) FROM Booking b WHERE b.isDeleted = 0 AND b.startTime >= ?1 AND b.startTime < ?2")
       long countAllActiveByStartTimeRange(java.time.LocalDateTime start, java.time.LocalDateTime end);

       @Query("SELECT b FROM Booking b WHERE b.isDeleted = 0 AND b.startTime >= ?1 AND b.startTime < ?2 ORDER BY b.startTime DESC")
       List<Booking> findAllActiveByStartTimeRange(java.time.LocalDateTime start, java.time.LocalDateTime end);

       @Query("SELECT b FROM Booking b WHERE b.isDeleted = 0 AND b.statusPayment = 1 AND b.status IN :statuses AND b.startTime <= :threshold")
       List<Booking> findPaidBookingsWithStaleStatus(@Param("statuses") java.util.List<Integer> statuses,
                     @Param("threshold") java.time.LocalDateTime threshold);

       @Query("SELECT COUNT(b) FROM Booking b WHERE b.doctorId = ?1 AND b.status != ?2 AND b.startTime >= ?3 AND b.startTime < ?4 AND b.isDeleted = 0")
       long countByDoctorIdAndStatusNotAndStartTimeBetween(String doctorId, Integer status,
                     java.time.LocalDateTime startOfDay, java.time.LocalDateTime endOfDay);

       @Query("SELECT MAX(b.orderNumber) FROM Booking b WHERE b.doctorId = ?1 AND b.status != ?2 AND b.startTime >= ?3 AND b.startTime < ?4 AND b.isDeleted = 0 AND b.orderNumber < 999")
       Integer findMaxOrderNumber(String doctorId, Integer status, java.time.LocalDateTime startOfDay,
                     java.time.LocalDateTime endOfDay);

       boolean existsByUnicodAndInsTimeBetween(String unicod, Date startTime, Date endTime);

       /**
        * Shu doctor va kun bo'yicha berilgan eng katta order_number (o'chirilgan
        * bronlar ham hisobga olinadi — raqam qayta ishlatilmasin). JPQL ba'zi
        * sessiya/filter ta'sirida qolishi mumkin, shuning uchun native query
        * ishlatamiz.
        */
       @Query("SELECT COALESCE(MAX(b.orderNumber), 0) FROM Booking b WHERE b.doctorId = :doctorId AND b.status != 2 AND b.startTime >= :startOfDay AND b.startTime < :endOfDay AND b.orderNumber < 999")
       Integer findMaxOrderNumberForDoctorAndDate(@Param("doctorId") String doctorId,
                     @Param("startOfDay") java.time.LocalDateTime startOfDay,
                     @Param("endOfDay") java.time.LocalDateTime endOfDay);

       /**
        * Xuddi shu logika, lekin native SQL — o'chirilgan (isdeleted=1) qatorlar ham
        * max ga kiritiladi, tartib raqam hech qachon qayta ishlatilmaydi.
        */
       @Query(value = "SELECT COALESCE(MAX(order_number), 0) FROM booking WHERE doctor_id = :doctorId AND status != 2 AND start_time >= :startOfDay AND start_time < :endOfDay AND (order_number IS NULL OR order_number < 999)", nativeQuery = true)
       Integer findMaxOrderNumberForDoctorAndDateIncludingDeleted(@Param("doctorId") String doctorId,
                     @Param("startOfDay") java.time.LocalDateTime startOfDay,
                     @Param("endOfDay") java.time.LocalDateTime endOfDay);

       @Query(value = "SELECT COALESCE(MAX(order_number), 0) FROM booking WHERE doctor_id = :doctorId AND order_date = :orderDate AND (order_number IS NULL OR order_number < 999)", nativeQuery = true)
       Integer findMaxOrderNumberForDoctorAndOrderDateIncludingDeleted(@Param("doctorId") String doctorId,
                     @Param("orderDate") java.time.LocalDate orderDate);

       @Query(value = "SELECT COUNT(*) FROM booking WHERE doctor_id = :doctorId AND status != 2 AND start_time >= :startOfDay AND start_time < :endOfDay AND order_number = :orderNumber", nativeQuery = true)
       long countOrderNumberForDoctorAndDateIncludingDeleted(@Param("doctorId") String doctorId,
                     @Param("startOfDay") java.time.LocalDateTime startOfDay,
                     @Param("endOfDay") java.time.LocalDateTime endOfDay,
                     @Param("orderNumber") Integer orderNumber);

       @Query("SELECT COUNT(b) FROM Booking b WHERE b.doctorId = :doctorId AND b.isDeleted = 0 AND b.startTime >= :startOfDay AND b.startTime < :endOfDay AND (b.startTime < :targetTime OR (b.startTime = :targetTime AND b.insTime < :targetInsTime))")
       long countActiveForOrderNumber(@Param("doctorId") String doctorId,
                     @Param("startOfDay") java.time.LocalDateTime startOfDay,
                     @Param("endOfDay") java.time.LocalDateTime endOfDay,
                     @Param("targetTime") java.time.LocalDateTime targetTime,
                     @Param("targetInsTime") java.util.Date targetInsTime);

       @Query("SELECT b FROM Booking b WHERE b.doctorId = :doctorId AND b.isDeleted = 0 AND b.startTime >= :startOfDay AND b.startTime < :endOfDay ORDER BY b.startTime ASC")
       List<Booking> findActiveByDoctorAndDate(@Param("doctorId") String doctorId,
                     @Param("startOfDay") java.time.LocalDateTime startOfDay,
                     @Param("endOfDay") java.time.LocalDateTime endOfDay);

       @Query("SELECT COUNT(b) > 0 FROM Booking b WHERE b.doctorId = :doctorId AND b.orderDate = :orderDate AND b.orderNumber = :orderNumber AND b.id <> :excludeId")
       boolean existsByDoctorIdAndOrderDateAndOrderNumberAndIdNot(@Param("doctorId") String doctorId,
                     @Param("orderDate") java.time.LocalDate orderDate,
                     @Param("orderNumber") Integer orderNumber,
                     @Param("excludeId") String excludeId);

       /**
        * Shu doctor va sana oralig'idagi barcha bronlarda (o'chirilganlar ham)
        * order_number va order_date ni null qiladi — assignOrderNumberForPrint da
        * duplicate unique dan qochish uchun.
        */
       @org.springframework.data.jpa.repository.Modifying
       @Query("UPDATE Booking b SET b.orderNumber = null, b.orderDate = null WHERE b.doctorId = :doctorId AND b.startTime >= :startOfDay AND b.startTime < :endOfDay")
       int clearOrderNumberAndDateForDoctorAndDate(@Param("doctorId") String doctorId,
                     @Param("startOfDay") java.time.LocalDateTime startOfDay,
                     @Param("endOfDay") java.time.LocalDateTime endOfDay);

       @Query("SELECT b FROM Booking b WHERE b.isDeleted = 0 AND b.bookType = 'TG' AND b.statusPayment = 0 AND b.insTime >= :startOfDay AND b.insTime <= :threshold")
       List<Booking> findExpiredTelegramBookings(@Param("startOfDay") Date startOfDay,
                     @Param("threshold") Date threshold);

       @Query("SELECT b FROM Booking b WHERE b.isDeleted = 0 AND b.bookType = 'TG' AND b.statusPayment = 1 AND b.status = 1 AND b.surveySent = 0 AND b.startTime >= :startFrom AND b.startTime <= :startThreshold")
       List<Booking> findSurveyBookings(@Param("startFrom") java.time.LocalDateTime startFrom,
                     @Param("startThreshold") java.time.LocalDateTime startThreshold);

       @Query("SELECT COUNT(b) FROM Booking b WHERE b.topCategoryId = ?1 AND b.isDeleted = 0 AND b.startTime >= ?2 AND b.startTime < ?3")
       long countByTopCategoryIdAndStartTimeBetween(Long topCategoryId, java.time.LocalDateTime startOfDay,
                     java.time.LocalDateTime endOfDay);

       @Query("SELECT b FROM Booking b WHERE b.insTime >= ?1 AND b.insTime <= ?2 ORDER BY b.insTime DESC")
       List<Booking> findAllByInsTimeBetween(Date startDate, Date endDate);

       @Query("SELECT b FROM Booking b WHERE b.doctorId = ?1 AND b.startTime >= ?2 AND b.startTime <= ?3 AND b.isDeleted = 0 ORDER BY b.startTime DESC")
       List<Booking> findByDoctorIdAndStartTimeBetweenOrderByStartTimeDesc(String doctorId,
                     java.time.LocalDateTime start,
                     java.time.LocalDateTime end);

       @Query(value = "SELECT COUNT(*) FROM booking b WHERE b.survey_sent = 1 AND b.isdeleted = 0 " +
                     "AND (:doctorId IS NULL OR b.doctor_id = :doctorId) " +
                     "AND (CAST(:startDate AS timestamp) IS NULL OR b.instime >= CAST(:startDate AS timestamp)) " +
                     "AND (CAST(:endDate AS timestamp) IS NULL OR b.instime <= CAST(:endDate AS timestamp))", nativeQuery = true)
       long countSurveySent(
                     @Param("startDate") Date startDate,
                     @Param("endDate") Date endDate,
                     @Param("doctorId") String doctorId);

       @Query("SELECT b.doctorId, COUNT(b) FROM Booking b WHERE b.startTime > :now AND b.isDeleted = 0 GROUP BY b.doctorId")
       List<Object[]> countFutureBookingsGroupedByDoctor(@Param("now") java.time.LocalDateTime now);

       /** Bemorning yakunlangan, to'langan va o'tgan qabullari (tarix: status=1, status_payment=1, start_time < now) */
       @Query("SELECT b FROM Booking b WHERE b.patientId = :patientId AND b.isDeleted = 0 AND b.status = 1 AND b.statusPayment = 1 AND b.startTime < :now ORDER BY b.startTime DESC")
       List<Booking> findCompletedPaidPastByPatientId(@Param("patientId") String patientId, @Param("now") java.time.LocalDateTime now);
}
