package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import uz.education.entity.Partner;

import java.util.List;
import java.util.Optional;

@Repository
public interface PartnerRepository extends JpaRepository<Partner, String> {
    
    @Query("SELECT p FROM Partner p WHERE p.isDeleted = 0")
    List<Partner> findAllActive();
    
    @Query("SELECT p FROM Partner p WHERE p.id = ?1 AND p.isDeleted = 0")
    Optional<Partner> findActiveById(String id);
}
