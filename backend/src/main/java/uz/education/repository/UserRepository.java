package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import uz.education.entity.User;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, String> {
    Optional<User> findByLogin(String login);

    List<User> findByLoginIn(Collection<String> logins);

    Optional<User> findByPhone(String phone);

    Optional<User> findByTelegramId(String telegramId);

    @Query(value = """
            SELECT
                d.name_uz as specialityName,
                COUNT(*) as doctorCount
            FROM
                users u
            JOIN doctor_type d ON d.id = CAST(u.speciality AS BIGINT)
            WHERE
                u.user_type = 'doctor'
                AND u.speciality IS NOT NULL
                AND u.speciality != ''
                AND u.isdeleted = 0
            GROUP BY
                d.name_uz, d.id
            ORDER BY
                COUNT(*) DESC
            """, nativeQuery = true)
    List<Object[]> getDoctorStatisticsBySpeciality();

    @Query(value = """
            SELECT COUNT(*)
            FROM users u
            WHERE u.user_type = :userType
            AND u.speciality = :speciality
            AND u.isdeleted = 0
            """, nativeQuery = true)
    Long countByUserTypeAndSpeciality(@Param("userType") String userType, @Param("speciality") String speciality);

    @Query(value = """
            SELECT * FROM users u
            WHERE u.user_type = 'doctor'
            AND u.isdeleted = 0
            AND (
                LOWER(u.firstname) LIKE LOWER(CONCAT('%', :searchText, '%')) OR
                LOWER(u.lastname) LIKE LOWER(CONCAT('%', :searchText, '%')) OR
                LOWER(u.middlename) LIKE LOWER(CONCAT('%', :searchText, '%')) OR
                LOWER(CONCAT(u.lastname, ' ', u.firstname, ' ', u.middlename)) LIKE LOWER(CONCAT('%', :searchText, '%')) OR
                LOWER(CONCAT(u.firstname, ' ', u.lastname)) LIKE LOWER(CONCAT('%', :searchText, '%'))
            )
            ORDER BY u.lastname, u.firstname
            """, nativeQuery = true)
    List<User> searchDoctorsByName(@Param("searchText") String searchText);

    // Statistics query for total doctors
    @Query("SELECT COUNT(u) FROM User u WHERE u.userType = 'doctor' AND u.isDeleted = 0")
    Long countAllDoctors();

    @Query("SELECT u FROM User u WHERE u.userType = 'doctor' AND (u.isDeleted IS NULL OR u.isDeleted = 0) ORDER BY u.lastname, u.firstname")
    List<User> findAllActiveDoctorsOrdered();
}
