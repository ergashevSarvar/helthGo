package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import uz.education.entity.Room;

import java.util.List;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {

    @Query("SELECT r FROM Room r WHERE r.isDeleted = 0 ORDER BY r.roomNumber ASC")
    List<Room> findAllActive();

    @Query("SELECT r FROM Room r WHERE " +
           "LOWER(r.description) LIKE LOWER(CONCAT('%', ?1, '%')) OR " +
           "CAST(r.roomNumber AS string) LIKE CONCAT('%', ?1, '%')")
    List<Room> findBySearchText(String searchText);

    List<Room> findAll();
}

