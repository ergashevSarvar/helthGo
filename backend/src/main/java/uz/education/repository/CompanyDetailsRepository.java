package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import uz.education.entity.CompanyDetails;

public interface CompanyDetailsRepository extends JpaRepository<CompanyDetails, Long> {
}
