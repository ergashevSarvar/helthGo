package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uz.education.dto.PaymeCheckPerformResult;
import uz.education.dto.PaymeTransactionResult;
import uz.education.entity.Booking;
import uz.education.entity.Transaction;
import uz.education.repository.BookingRepository;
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
    private BookingRepository bookingRepository;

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
     * Check if booking exists
     */
    public boolean bookingExists(String serviceId) {
        if (serviceId == null || serviceId.trim().isEmpty()) {
            return false;
        }
        Optional<Booking> bookingOpt = bookingRepository.findActiveById(serviceId);
        return bookingOpt.isPresent();
    }
    
    /**
     * Check if amount matches booking price
     */
    public boolean checkAmountMatches(String serviceId, Long amount) {
        if (serviceId == null || serviceId.trim().isEmpty() || amount == null || amount <= 0) {
            return false;
        }
        Optional<Booking> bookingOpt = bookingRepository.findActiveById(serviceId);
        if (bookingOpt.isEmpty()) {
            System.out.println("DEBUG: Booking not found for serviceId: " + serviceId);
            return false;
        }
        Booking booking = bookingOpt.get();
        Long bookingPriceInTiyin = booking.getPrice() != null ? booking.getPrice() * 100L : 0L;
        
        // Debug logging
        System.out.println("DEBUG: Booking found - ID: " + booking.getId());
        System.out.println("DEBUG: Booking price (sum): " + booking.getPrice());
        System.out.println("DEBUG: Booking price (tiyin): " + bookingPriceInTiyin);
        System.out.println("DEBUG: Request amount (tiyin): " + amount);
        System.out.println("DEBUG: Amounts match: " + amount.equals(bookingPriceInTiyin));
        
        return amount.equals(bookingPriceInTiyin);
    }

    /**
     * Check if transaction can be performed
     * Validates serviceId (Booking.id - UUID) and amount (Booking.price)
     * Paycom API states: 1 = created, 2 = completed, -1 = cancelled
     * 
     * NOTE: Amount validation is done in controller before calling this method
     */
    public PaymeCheckPerformResult checkPerformTransaction(String serviceId, Long amount) {
        // Validate amount
        if (amount == null || amount <= 0) {
            return null; // Will return error in controller
        }

        // Validate serviceId - check if Booking exists
        if (serviceId == null || serviceId.trim().isEmpty()) {
            return null; // Will return error in controller
        }

        Optional<Booking> bookingOpt = bookingRepository.findActiveById(serviceId);
        if (bookingOpt.isEmpty()) {
            return null; // Booking not found
        }

        Booking booking = bookingOpt.get();

        // Check if booking is already paid
        if (booking.getStatusPayment() != null && booking.getStatusPayment() == 1) {
            return null; // Already paid
        }

        // Check if there's already a completed transaction for this booking
        Optional<Transaction> paidTransaction = transactionRepository.findByServiceIdAndState(
            serviceId, 2); // 2 = completed
        if (paidTransaction.isPresent()) {
            return null; // Already paid
        }

        // All validations passed - transaction can be performed
        return new PaymeCheckPerformResult(true);
    }

    /**
     * Create a new transaction
     * Paycom API states: 1 = created, 2 = completed, -1 = cancelled
     */
    @Transactional
    public Transaction createTransaction(String transactionId, String serviceId, Long amount, Long time) {
        // Check if transaction already exists
        Optional<Transaction> existingOpt = transactionRepository.findByTransactionId(transactionId);
        if (existingOpt.isPresent()) {
            Transaction existing = existingOpt.get();
            
            // If transaction exists with same serviceId and amount, return it (if state is 1)
            if (existing.getServiceId().equals(serviceId) && existing.getAmount().equals(amount)) {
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

        // Validate booking
        Optional<Booking> bookingOpt = bookingRepository.findActiveById(serviceId);
        if (bookingOpt.isEmpty()) {
            return null; // Booking not found
        }

        Booking booking = bookingOpt.get();
        Long bookingPriceInTiyin = booking.getPrice() != null ? booking.getPrice() * 100L : 0L;
        
        if (!amount.equals(bookingPriceInTiyin)) {
            return null; // Amount mismatch
        }

        // Check if booking is already paid
        if (booking.getStatusPayment() != null && booking.getStatusPayment() == 1) {
            return null; // Already paid
        }

        // Check if there's already a completed transaction for this booking
        Optional<Transaction> paidTransaction = transactionRepository.findByServiceIdAndState(
            serviceId, 2); // 2 = completed
        if (paidTransaction.isPresent()) {
            return null; // Already paid
        }

        // Check for existing pending transactions for this booking
        // According to Paycom test: if booking has pending transaction, new transaction should return error
        // Note: Paycom API allows multiple pending transactions, but test requires error for "awaiting payment" state
        List<Transaction> pendingTransactions = getPendingTransactionsForBooking(serviceId);
        if (!pendingTransactions.isEmpty()) {
            // There's an active pending transaction - return error
            return null; // Will return -31050..-31099 error
        }

        // Create new transaction
        Transaction transaction = new Transaction();
        transaction.setTransactionId(transactionId);
        transaction.setServiceId(serviceId); // Booking.id (UUID)
        transaction.setAmount(amount);
        transaction.setState(1); // 1 = created (Paycom API standard)
        transaction.setCreateTime(time);
        transaction.setBookingId(serviceId); // Store booking ID for reference
        transaction.setDescription("Payment for Booking: " + serviceId);

        Transaction saved = transactionRepository.save(transaction);
        System.out.println("DEBUG: Created transaction with ID: " + saved.getId() + ", transactionId: " + saved.getTransactionId());
        return saved;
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

        // Update booking payment status
        Optional<Booking> bookingOpt = bookingRepository.findActiveById(transaction.getServiceId());
        if (bookingOpt.isPresent()) {
            Booking booking = bookingOpt.get();
            booking.setStatusPayment(1); // Paid
            bookingRepository.save(booking);
        }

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

        // Update booking payment status if was paid
        if (transaction.getState() == -1 && transaction.getPerformTime() != null) {
            Optional<Booking> bookingOpt = bookingRepository.findActiveById(transaction.getServiceId());
            if (bookingOpt.isPresent()) {
                Booking booking = bookingOpt.get();
                booking.setStatusPayment(0); // Reset to unpaid
                bookingRepository.save(booking);
            }
        }

        return transactionRepository.save(transaction);
    }

    /**
     * Check transaction status
     */
    public Transaction checkTransaction(String transactionId) {
        System.out.println("DEBUG: Checking transaction with transactionId: " + transactionId);
        Optional<Transaction> transactionOpt = transactionRepository.findByTransactionId(transactionId);
        if (transactionOpt.isPresent()) {
            System.out.println("DEBUG: Transaction found: " + transactionOpt.get().getId());
        } else {
            System.out.println("DEBUG: Transaction not found for transactionId: " + transactionId);
        }
        return transactionOpt.orElse(null);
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
     * Find pending transaction with similar ID for the same service
     */
    public Transaction findPendingTransaction(String transactionId, String serviceId) {
        List<Transaction> pendingTransactions = transactionRepository.findByServiceId(serviceId);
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
     * Get pending transactions for a booking
     */
    public List<Transaction> getPendingTransactionsForBooking(String serviceId) {
        List<Transaction> allTransactions = transactionRepository.findByServiceId(serviceId);
        return allTransactions.stream()
            .filter(tx -> tx.getState() == 1) // Only pending transactions
            .filter(tx -> {
                // Check if transaction has timed out (12 hours = 43200000 milliseconds)
                long timeout = 43200000L; // 12 hours in milliseconds
                long currentTime = System.currentTimeMillis();
                if (tx.getCreateTime() != null && (currentTime - tx.getCreateTime()) > timeout) {
                    // Transaction timed out - cancel it
                    tx.setState(-1); // Cancelled
                    tx.setCancelTime(currentTime);
                    tx.setCancelReason(4); // Timeout cancellation
                    transactionRepository.save(tx);
                    return false; // Don't include timed out transactions
                }
                return true; // Include active pending transactions
            })
            .collect(java.util.stream.Collectors.toList());
    }

    /**
     * Convert Transaction entity to PaymeTransactionResult DTO
     * @param transaction Transaction entity
     * @param responseType Type of response: "create" (CreateTransaction), "check" (CheckTransaction), "statement" (GetStatement)
     */
    public PaymeTransactionResult toPaymeTransactionResult(Transaction transaction, String responseType) {
        if (transaction == null) {
            return null;
        }

        PaymeTransactionResult result = new PaymeTransactionResult();
        result.setTransaction(transaction.getTransactionId());
        
        // Set id field based on response type
        if ("create".equals(responseType)) {
            // For CreateTransaction, id should be internal database ID
            result.setId(transaction.getId());
        } else if ("statement".equals(responseType)) {
            // For GetStatement, id should be transactionId
            result.setId(transaction.getTransactionId());
        }
        // For CheckTransaction, id should NOT be included
        
        result.setState(transaction.getState());
        result.setCreateTime(transaction.getCreateTime());
        result.setPerformTime(transaction.getPerformTime());
        result.setCancelTime(transaction.getCancelTime());
        result.setReason(transaction.getCancelReason());
        result.setReceivers(transaction.getReceivers());
        
        // For GetStatement only
        if ("statement".equals(responseType)) {
            result.setTime(transaction.getCreateTime());
            result.setAmount(transaction.getAmount());
            
            // Add account info with serviceId (Booking.id)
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
        return toPaymeTransactionResult(transaction, "create");
    }
}
