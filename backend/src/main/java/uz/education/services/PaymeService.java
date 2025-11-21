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

import java.util.List;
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

    /**
     * Check if transaction can be performed
     * Validates serviceId and amount
     */
    public PaymeCheckPerformResult checkPerformTransaction(String serviceId, Long amount) {
        // Validate amount
        if (amount == null || amount <= 0) {
            return null; // Will return error in controller
        }

        // Validate serviceId - check if booking exists
        if (serviceId == null || serviceId.trim().isEmpty()) {
            return null; // Will return error in controller
        }

        Optional<Booking> bookingOpt = bookingRepository.findActiveById(serviceId);
        if (bookingOpt.isEmpty()) {
            return null; // Service not found
        }

        Booking booking = bookingOpt.get();
        
        // Convert booking price (in sum) to tiyin (amount should be in tiyin)
        Long bookingPriceInTiyin = booking.getPrice() * 100L;
        
        // Check if amount matches
        if (!amount.equals(bookingPriceInTiyin)) {
            return null; // Amount mismatch
        }

        // Check if booking is already paid
        if (booking.getStatusPayment() != null && booking.getStatusPayment() == 1) {
            return null; // Already paid
        }

        return new PaymeCheckPerformResult(true);
    }

    /**
     * Create a new transaction
     */
    @Transactional
    public Transaction createTransaction(String transactionId, String serviceId, Long amount, Long time) {
        // Check if transaction already exists
        Optional<Transaction> existingOpt = transactionRepository.findByTransactionId(transactionId);
        if (existingOpt.isPresent()) {
            Transaction existing = existingOpt.get();
            // If transaction exists with same serviceId and amount, return it
            if (existing.getServiceId().equals(serviceId) && existing.getAmount().equals(amount)) {
                return existing;
            }
            // Otherwise, it's a duplicate transaction ID with different params - error
            return null;
        }

        // Validate service
        Optional<Booking> bookingOpt = bookingRepository.findActiveById(serviceId);
        if (bookingOpt.isEmpty()) {
            return null; // Service not found
        }

        Booking booking = bookingOpt.get();
        Long bookingPriceInTiyin = booking.getPrice() * 100L;
        
        if (!amount.equals(bookingPriceInTiyin)) {
            return null; // Amount mismatch
        }

        // Check if there's already a paid transaction for this service
        Optional<Transaction> paidTransaction = transactionRepository.findByServiceIdAndState(serviceId, 1);
        if (paidTransaction.isPresent()) {
            return null; // Already paid
        }

        // Create new transaction
        Transaction transaction = new Transaction();
        transaction.setTransactionId(transactionId);
        transaction.setServiceId(serviceId);
        transaction.setAmount(amount);
        transaction.setState(0); // Created
        transaction.setCreateTime(time);
        transaction.setBookingId(serviceId);
        transaction.setDescription("Payment for service: " + serviceId);

        return transactionRepository.save(transaction);
    }

    /**
     * Perform transaction (complete payment)
     */
    @Transactional
    public Transaction performTransaction(String transactionId, Long performTime) {
        Optional<Transaction> transactionOpt = transactionRepository.findByTransactionId(transactionId);
        
        if (transactionOpt.isEmpty()) {
            return null; // Transaction not found
        }

        Transaction transaction = transactionOpt.get();

        // Check if already performed
        if (transaction.getState() == 1) {
            return transaction; // Already performed
        }

        // Check if cancelled
        if (transaction.getState() == 2 || transaction.getState() == -1) {
            return null; // Cannot perform cancelled transaction
        }

        // Perform transaction
        transaction.setState(1); // Paid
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
     */
    @Transactional
    public Transaction cancelTransaction(String transactionId, Long cancelTime, Integer reason) {
        Optional<Transaction> transactionOpt = transactionRepository.findByTransactionId(transactionId);
        
        if (transactionOpt.isEmpty()) {
            return null; // Transaction not found
        }

        Transaction transaction = transactionOpt.get();

        // If already cancelled, return it
        if (transaction.getState() == 2 || transaction.getState() == -1) {
            return transaction;
        }

        // Cancel transaction
        if (transaction.getState() == 1) {
            // Cancelled after paid
            transaction.setState(-1);
        } else {
            // Cancelled before paid
            transaction.setState(2);
        }
        
        transaction.setCancelTime(cancelTime);
        transaction.setCancelReason(reason);

        // Update booking payment status if was paid
        if (transaction.getState() == -1) {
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
        Optional<Transaction> transactionOpt = transactionRepository.findByTransactionId(transactionId);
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
     * Convert Transaction entity to PaymeTransactionResult DTO
     */
    public PaymeTransactionResult toPaymeTransactionResult(Transaction transaction) {
        if (transaction == null) {
            return null;
        }

        PaymeTransactionResult result = new PaymeTransactionResult();
        result.setTransaction(transaction.getTransactionId());
        result.setState(transaction.getState());
        result.setCreateTime(transaction.getCreateTime());
        result.setPerformTime(transaction.getPerformTime());
        result.setCancelTime(transaction.getCancelTime());
        result.setReason(transaction.getCancelReason());
        result.setReceivers(transaction.getReceivers());

        return result;
    }
}

