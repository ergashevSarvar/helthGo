package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import uz.education.entity.OnlineWorkingDay;

import java.util.List;
import java.util.Optional;

@Repository
public interface OnlineWorkingDayRepository extends JpaRepository<OnlineWorkingDay, String> {

    @Query("SELECT o FROM OnlineWorkingDay o WHERE (o.isDeleted IS NULL OR o.isDeleted = 0) ORDER BY o.dayOrder ASC")
    List<OnlineWorkingDay> findAllActiveOrdered();

    @Query("SELECT o FROM OnlineWorkingDay o WHERE LOWER(o.dayOfWeek) = :dayOfWeek AND (o.isDeleted IS NULL OR o.isDeleted = 0)")
    Optional<OnlineWorkingDay> findByDayOfWeek(@Param("dayOfWeek") String dayOfWeek);
}
