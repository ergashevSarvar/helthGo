package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import uz.education.entity.User;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, String> {
    Optional<User> findByLogin(String login);
    Optional<User> findByPhone(String phone);
    Optional<User> findByTelegramId(String telegramId);
    
    @Query("SELECT COUNT(u) FROM User u WHERE u.userType = :userType AND u.speciality = :speciality")
    Long countByUserTypeAndSpeciality(@Param("userType") String userType, @Param("speciality") String speciality);
}
