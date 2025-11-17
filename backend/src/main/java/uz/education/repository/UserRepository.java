package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import uz.education.entity.User;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, String> {
    Optional<User> findByLogin(String login);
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
        GROUP BY 
            d.name_uz, d.id
        ORDER BY 
            COUNT(*) DESC
        """, nativeQuery = true)
    List<Object[]> getDoctorStatisticsBySpeciality();
    
    Long countByUserTypeAndSpeciality(String userType, String speciality);
}
