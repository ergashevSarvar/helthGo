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
              AND bs.accepted = 1
              AND COALESCE(bs.description, '') <> ''
            ORDER BY bs.instime DESC
            """, nativeQuery = true)
    List<Object[]> findAcceptedSurveyCommentsWithBookingInfo();
}
