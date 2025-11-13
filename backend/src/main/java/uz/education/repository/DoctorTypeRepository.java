package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import uz.education.entity.DoctorType;

@Repository
public interface DoctorTypeRepository extends JpaRepository<DoctorType, Long> {
}
