package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import uz.education.entity.BookingSurvey;

import java.util.Optional;
import java.util.List;

@Repository
public interface BookingSurveyRepository extends JpaRepository<BookingSurvey, String> {
        Optional<BookingSurvey> findByBookId(String bookId);

        @Query(value = """
                        SELECT
                            bs.id AS survey_id,
                            bs.book_id AS booking_id,
                            bs.accepted AS accepted,
                            COALESCE(bs.description, '') AS description,
                            b.start_time AS start_time,
                            TRIM(CONCAT(COALESCE(d.lastname, ''), ' ', COALESCE(d.firstname, ''), ' ', COALESCE(d.middlename, ''))) AS doctor_fio,
                            TRIM(CONCAT(COALESCE(p.lastname, ''), ' ', COALESCE(p.firstname, ''), ' ', COALESCE(p.middlename, ''))) AS patient_fio,
                            bs.instime AS survey_time
                        FROM booking_survey bs
                        JOIN booking b ON b.id = bs.book_id
                        LEFT JOIN users d ON d.id = b.doctor_id
                        LEFT JOIN users p ON p.id = b.patient_id
                        WHERE bs.isdeleted = 0
                          AND b.isdeleted = 0
                          AND (:doctorId IS NULL OR b.doctor_id = :doctorId)
                          AND (CAST(:startDate AS timestamp) IS NULL OR bs.instime >= CAST(:startDate AS timestamp))
                          AND (CAST(:endDate AS timestamp) IS NULL OR bs.instime <= CAST(:endDate AS timestamp))
                          AND bs.accepted = 1
                          AND COALESCE(bs.description, '') <> ''
                        ORDER BY bs.instime DESC
                        """, nativeQuery = true)
        List<Object[]> findFilteredSurveyComments(
                        @org.springframework.data.repository.query.Param("startDate") java.util.Date startDate,
                        @org.springframework.data.repository.query.Param("endDate") java.util.Date endDate,
                        @org.springframework.data.repository.query.Param("doctorId") String doctorId);

        @Query(value = """
                        SELECT
                            COUNT(*) as total_responses,
                            SUM(CASE WHEN bs.accepted = 1 THEN 1 ELSE 0 END) as accepted_count,
                            SUM(CASE WHEN bs.accepted = 0 THEN 1 ELSE 0 END) as rejected_count
                        FROM booking_survey bs
                        JOIN booking b ON b.id = bs.book_id
                        WHERE bs.isdeleted = 0
                          AND b.isdeleted = 0
                          AND (:doctorId IS NULL OR b.doctor_id = :doctorId)
                          AND (CAST(:startDate AS timestamp) IS NULL OR bs.instime >= CAST(:startDate AS timestamp))
                          AND (CAST(:endDate AS timestamp) IS NULL OR bs.instime <= CAST(:endDate AS timestamp))
                        """, nativeQuery = true)
        List<Object[]> getSurveyStatistics(
                        @org.springframework.data.repository.query.Param("startDate") java.util.Date startDate,
                        @org.springframework.data.repository.query.Param("endDate") java.util.Date endDate,
                        @org.springframework.data.repository.query.Param("doctorId") String doctorId);

        @Query(value = """
                        SELECT DISTINCT
                            d.id,
                            TRIM(CONCAT(COALESCE(d.lastname, ''), ' ', COALESCE(d.firstname, ''), ' ', COALESCE(d.middlename, ''))) AS doctor_fio
                        FROM booking_survey bs
                        JOIN booking b ON b.id = bs.book_id
                        JOIN users d ON d.id = b.doctor_id
                        WHERE bs.isdeleted = 0 AND b.isdeleted = 0
                        ORDER BY doctor_fio
                        """, nativeQuery = true)
        List<Object[]> findDoctorsWithSurveys();
}
