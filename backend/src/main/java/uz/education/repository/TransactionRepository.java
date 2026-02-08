package uz.education.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import uz.education.entity.Transaction;

import java.util.List;
import java.util.Optional;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, String> {

    Optional<Transaction> findByTransactionId(String transactionId);

    Optional<Transaction> findByServiceIdAndState(String serviceId, Integer state);

    List<Transaction> findByServiceId(String serviceId);

    @Query("SELECT t FROM Transaction t WHERE t.createTime >= :from AND t.createTime <= :to ORDER BY t.createTime DESC")
    List<Transaction> findTransactionsByDateRange(@Param("from") Long from, @Param("to") Long to);

    @Query("SELECT t FROM Transaction t WHERE t.state = :state AND t.createTime >= :from AND t.createTime <= :to ORDER BY t.createTime DESC")
    List<Transaction> findTransactionsByStateAndDateRange(@Param("state") Integer state, @Param("from") Long from,
            @Param("to") Long to);

    @Query(value = "SELECT * FROM payme_transactions WHERE service_id = :serviceId AND state = :state", nativeQuery = true)
    Optional<Transaction> findAnyByServiceIdAndState(@Param("serviceId") String serviceId,
            @Param("state") Integer state);
}
