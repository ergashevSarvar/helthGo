package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import uz.education.entity.DoctorOnlineWorkingDay;

import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorOnlineWorkingDayRepository extends JpaRepository<DoctorOnlineWorkingDay, String> {

    @Query("SELECT d FROM DoctorOnlineWorkingDay d WHERE d.userId IN :userIds AND (d.isDeleted IS NULL OR d.isDeleted = 0)")
    List<DoctorOnlineWorkingDay> findByUserIdIn(@Param("userIds") List<String> userIds);

    @Query("SELECT d FROM DoctorOnlineWorkingDay d WHERE d.userId = :userId AND LOWER(d.dayOfWeek) = :dayOfWeek AND (d.isDeleted IS NULL OR d.isDeleted = 0)")
    Optional<DoctorOnlineWorkingDay> findByUserIdAndDayOfWeek(@Param("userId") String userId, @Param("dayOfWeek") String dayOfWeek);
}
