package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uz.education.dto.PaymeCheckPerformResult;
import uz.education.dto.PaymeTransactionResult;
import uz.education.entity.LowCategory;
import uz.education.entity.Transaction;
import uz.education.repository.LowCategoryRepository;
import uz.education.repository.TransactionRepository;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class PaymeService {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private LowCategoryRepository lowCategoryRepository;

    // Error codes according to Payme API
    public static final int ERROR_INVALID_AMOUNT = -31001;
    public static final int ERROR_TRANSACTION_NOT_FOUND = -31003;
    public static final int ERROR_INVALID_ACCOUNT = -31050;
    public static final int ERROR_INVALID_TRANSACTION = -31008;
    public static final int ERROR_COULD_NOT_CANCEL = -31007;
    public static final int ERROR_COULD_NOT_PERFORM = -31008;
    public static final int ERROR_TRANSACTION_ALREADY_PERFORMED = -31007;
    public static final int ERROR_TRANSACTION_PENDING = -31099;

    /**
     * Check if transaction can be performed
     * Validates serviceId (LowCategory.id) and amount (LowCategory.price1)
     * Paycom API states: 1 = created, 2 = completed, -1 = cancelled
     */
    public PaymeCheckPerformResult checkPerformTransaction(Long serviceId, Long amount) {
        // Validate amount
        if (amount == null || amount <= 0) {
            return null; // Will return error in controller
        }

        // Validate serviceId - check if LowCategory exists
        if (serviceId == null) {
            return null; // Will return error in controller
        }

        Optional<LowCategory> lowCategoryOpt = lowCategoryRepository.findActiveById(serviceId);
        if (lowCategoryOpt.isEmpty()) {
            return null; // Service not found
        }

        LowCategory lowCategory = lowCategoryOpt.get();
        
        // Convert price1 (in sum) to tiyin (amount should be in tiyin)
        // 1 sum = 100 tiyin
        Long categoryPriceInTiyin = lowCategory.getPrice1() != null ? lowCategory.getPrice1() * 100L : 0L;
        
        // Check if amount matches
        if (!amount.equals(categoryPriceInTiyin)) {
            return null; // Amount mismatch
        }

        // Check if there's already a completed transaction for this service
        Optional<Transaction> paidTransaction = transactionRepository.findByServiceIdAndState(
            serviceId.toString(), 2); // 2 = completed
        if (paidTransaction.isPresent()) {
            return null; // Already paid
        }

        return new PaymeCheckPerformResult(true);
    }

    /**
     * Create a new transaction
     * Paycom API states: 1 = created, 2 = completed, -1 = cancelled
     */
    @Transactional
    public Transaction createTransaction(String transactionId, Long serviceId, Long amount, Long time) {
        // Check if transaction already exists
        Optional<Transaction> existingOpt = transactionRepository.findByTransactionId(transactionId);
        if (existingOpt.isPresent()) {
            Transaction existing = existingOpt.get();
            String serviceIdStr = serviceId.toString();
            
            // If transaction exists with same serviceId and amount, return it (if state is 1)
            if (existing.getServiceId().equals(serviceIdStr) && existing.getAmount().equals(amount)) {
                // If state is 1 (created), it's valid to return
                if (existing.getState() == 1) {
                    return existing;
                }
                // If state is 2 (completed), return null to trigger "already performed" error
                if (existing.getState() == 2) {
                    return null; // Will return -31001 error
                }
                // If state is -1 (cancelled), return null to trigger "was cancelled" error
                if (existing.getState() == -1) {
                    return null; // Will return -31001 error
                }
            }
            
            // Transaction exists with same transactionId but different params
            // Check state to determine error
            if (existing.getState() == 1) {
                // Transaction is pending payment with different params
                return null; // Will return -31099 error
            } else if (existing.getState() == 2) {
                // Transaction already performed
                return null; // Will return -31001 error
            } else if (existing.getState() == -1) {
                // Transaction was cancelled
                return null; // Will return -31001 error
            }
            
            // Unknown state
            return null;
        }

        // Validate service
        Optional<LowCategory> lowCategoryOpt = lowCategoryRepository.findActiveById(serviceId);
        if (lowCategoryOpt.isEmpty()) {
            return null; // Service not found
        }

        LowCategory lowCategory = lowCategoryOpt.get();
        Long categoryPriceInTiyin = lowCategory.getPrice1() != null ? lowCategory.getPrice1() * 100L : 0L;
        
        if (!amount.equals(categoryPriceInTiyin)) {
            return null; // Amount mismatch
        }

        // Check if there's already a completed transaction for this service
        Optional<Transaction> paidTransaction = transactionRepository.findByServiceIdAndState(
            serviceId.toString(), 2); // 2 = completed
        if (paidTransaction.isPresent()) {
            return null; // Already paid
        }

        // Check for pending transactions for this service
        List<Transaction> pendingTransactions = transactionRepository.findByServiceId(serviceId.toString());
        for (Transaction tx : pendingTransactions) {
            if (tx.getState() == 1) { // Created/pending
                // Check if transaction IDs are similar (1-2 character difference)
                String existingTransactionId = tx.getTransactionId();
                if (existingTransactionId.length() == transactionId.length()) {
                    int differences = 0;
                    for (int i = 0; i < transactionId.length(); i++) {
                        if (existingTransactionId.charAt(i) != transactionId.charAt(i)) {
                            differences++;
                        }
                    }
                    if (differences == 1 || differences == 2) {
                        return null; // Similar pending transaction exists
                    }
                }
            }
        }

        // Create new transaction
        Transaction transaction = new Transaction();
        transaction.setTransactionId(transactionId);
        transaction.setServiceId(serviceId.toString());
        transaction.setAmount(amount);
        transaction.setState(1); // 1 = created (Paycom API standard)
        transaction.setCreateTime(time);
        transaction.setDescription("Payment for LowCategory service: " + serviceId);

        return transactionRepository.save(transaction);
    }

    /**
     * Perform transaction (complete payment)
     * Paycom API states: 1 = created, 2 = completed, -1 = cancelled
     */
    @Transactional
    public Transaction performTransaction(String transactionId, Long performTime) {
        Optional<Transaction> transactionOpt = transactionRepository.findByTransactionId(transactionId);
        
        if (transactionOpt.isEmpty()) {
            return null; // Transaction not found
        }

        Transaction transaction = transactionOpt.get();

        // Check if already performed
        if (transaction.getState() == 2) {
            return transaction; // Already performed
        }

        // Check if cancelled
        if (transaction.getState() == -1) {
            return null; // Cannot perform cancelled transaction
        }

        // Check if state is not created
        if (transaction.getState() != 1) {
            return null; // Invalid state
        }

        // Perform transaction
        transaction.setState(2); // 2 = completed (Paycom API standard)
        transaction.setPerformTime(performTime);

        return transactionRepository.save(transaction);
    }

    /**
     * Cancel transaction
     * Paycom API states: 1 = created, 2 = completed, -1 = cancelled
     */
    @Transactional
    public Transaction cancelTransaction(String transactionId, Long cancelTime, Integer reason) {
        Optional<Transaction> transactionOpt = transactionRepository.findByTransactionId(transactionId);
        
        if (transactionOpt.isEmpty()) {
            return null; // Transaction not found
        }

        Transaction transaction = transactionOpt.get();

        // If already cancelled, return it
        if (transaction.getState() == -1) {
            return transaction;
        }

        // If transaction is completed (state = 2), we can still cancel it (state becomes -1)
        // If transaction is created (state = 1), we cancel it (state becomes -1)
        transaction.setState(-1); // -1 = cancelled (Paycom API standard)
        transaction.setCancelTime(cancelTime);
        transaction.setCancelReason(reason);

        return transactionRepository.save(transaction);
    }

    /**
     * Check transaction status
     */
    public Transaction checkTransaction(String transactionId) {
        Optional<Transaction> transactionOpt = transactionRepository.findByTransactionId(transactionId);
        return transactionOpt.orElse(null);
    }

    /**
     * Find pending transaction with similar ID for the same service
     */
    public Transaction findPendingTransaction(String transactionId, Long serviceId) {
        List<Transaction> pendingTransactions = transactionRepository.findByServiceId(serviceId.toString());
        for (Transaction tx : pendingTransactions) {
            if (tx.getState() == 1) { // Created/pending
                String existingTransactionId = tx.getTransactionId();
                if (existingTransactionId.length() == transactionId.length()) {
                    int differences = 0;
                    for (int i = 0; i < transactionId.length(); i++) {
                        if (existingTransactionId.charAt(i) != transactionId.charAt(i)) {
                            differences++;
                        }
                    }
                    if (differences == 1 || differences == 2) {
                        return tx;
                    }
                }
            }
        }
        return null;
    }

    /**
     * Get statement (list of transactions)
     */
    public List<Transaction> getStatement(Long from, Long to) {
        if (from == null || to == null) {
            return List.of();
        }
        return transactionRepository.findTransactionsByDateRange(from, to);
    }

    /**
     * Convert Transaction entity to PaymeTransactionResult DTO
     * @param transaction Transaction entity
     * @param forGetStatement If true, id will be transactionId (for GetStatement), otherwise internal ID (for CreateTransaction)
     */
    public PaymeTransactionResult toPaymeTransactionResult(Transaction transaction, boolean forGetStatement) {
        if (transaction == null) {
            return null;
        }

        PaymeTransactionResult result = new PaymeTransactionResult();
        result.setTransaction(transaction.getTransactionId());
        
        // For GetStatement, id should be transactionId; for CreateTransaction, id should be internal database ID
        if (forGetStatement) {
            result.setId(transaction.getTransactionId());
        } else {
            result.setId(transaction.getId());
        }
        
        result.setState(transaction.getState());
        result.setCreateTime(transaction.getCreateTime());
        result.setPerformTime(transaction.getPerformTime());
        result.setCancelTime(transaction.getCancelTime());
        result.setReason(transaction.getCancelReason());
        result.setReceivers(transaction.getReceivers());
        
        // For GetStatement
        if (forGetStatement) {
            result.setTime(transaction.getCreateTime());
            result.setAmount(transaction.getAmount());
            
            // Add account info with serviceId
            Map<String, String> account = new HashMap<>();
            account.put("serviceId", transaction.getServiceId());
            result.setAccount(account);
        }

        return result;
    }

    /**
     * Convert Transaction entity to PaymeTransactionResult DTO (default: for CreateTransaction)
     */
    public PaymeTransactionResult toPaymeTransactionResult(Transaction transaction) {
        return toPaymeTransactionResult(transaction, false);
    }
}
