package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uz.education.dto.PaymeCheckPerformResult;
import uz.education.dto.PaymeTransactionResult;
import uz.education.entity.Booking;
import uz.education.entity.Transaction;
import uz.education.entity.User;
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

    @Autowired
    private uz.education.repository.UserRepository userRepository;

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
        Long bookingPriceInTiyin = booking.getPriceElectron() != null ? booking.getPriceElectron() * 100L : 0L;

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
        // Check if transaction already exists (idempotency check)
        Optional<Transaction> existingOpt = transactionRepository.findByTransactionId(transactionId);
        if (existingOpt.isPresent()) {
            Transaction existing = existingOpt.get();

            // Validate time match for idempotency (allow ~3min tolerance)
            long timeDiff = Math.abs(existing.getCreateTime() - time);
            if (timeDiff > 180000) { // 3min in ms
                return null; // Time mismatch - will trigger error in controller
            }

            // If transaction exists and time matches, return it regardless of other params
            // This implements idempotency as required by Payme API
            if (existing.getState() == 1) {
                // Still pending - return existing transaction
                return existing;
            } else if (existing.getState() == 2) {
                // Already completed - return null to trigger "already performed" error
                return null;
            } else if (existing.getState() == -1) {
                // Already cancelled - return null to trigger "was cancelled" error
                return null;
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
        Long bookingPriceInTiyin = booking.getPriceElectron() != null ? booking.getPriceElectron() * 100L : 0L;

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

        // Note: We don't check for pending transactions here because:
        // 1. The check is done in the controller BEFORE calling createTransaction
        // 2. This allows the first CreateTransaction to succeed
        // 3. Paycom API allows multiple pending transactions for the same booking

        // Create new transaction
        Transaction transaction = new Transaction();
        transaction.setTransactionId(transactionId);
        transaction.setServiceId(serviceId); // Booking.id (UUID)
        transaction.setAmount(amount);
        transaction.setState(1); // 1 = created (Paycom API standard)
        transaction.setCreateTime(time);
        transaction.setBookingId(serviceId); // Store booking ID for reference
        transaction.setDescription("Брон учун тўлов: " + serviceId);

        Transaction saved = transactionRepository.save(transaction);
        System.out.println("DEBUG: Created transaction with ID: " + saved.getId() + ", transactionId: "
                + saved.getTransactionId());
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

        // Note: Booking payment status update is now handled in PaymeController
        // after performTransaction completes, to also handle conflicting bookings
        // cancellation
        // This ensures the transaction is completed first, then booking is updated

        return transactionRepository.save(transaction);
    }

    /**
     * Cancel transaction
     * Paycom API states:
     * 1 = created (pending), -1 = cancelled (from pending)
     * 2 = completed, -2 = cancelled after completion
     */
    @Transactional
    public Transaction cancelTransaction(String transactionId, Long cancelTime, Integer reason) {
        Optional<Transaction> transactionOpt = transactionRepository.findByTransactionId(transactionId);

        if (transactionOpt.isEmpty()) {
            return null; // Transaction not found
        }

        Transaction transaction = transactionOpt.get();

        // Idempotency: If already cancelled, return without changes
        if (transaction.getState() == -1 || transaction.getState() == -2) {
            return transaction;
        }

        // Determine the correct cancelled state based on current state
        int currentState = transaction.getState();
        if (currentState == 1) {
            // Transaction is pending (state 1) -> cancelled (state -1)
            transaction.setState(-1);
            // For cancelled pending transactions, perform_time should be 0
            transaction.setPerformTime(0L);
        } else if (currentState == 2) {
            // Transaction is completed (state 2) -> cancelled after completion (state -2)
            transaction.setState(-2);
        } else {
            // Cannot cancel transaction in other states
            return null;
        }

        // Set cancel time and reason (only when cancelling for the first time)
        transaction.setCancelTime(cancelTime);
        transaction.setCancelReason(reason);

        // Update booking payment status if was paid (only for completed transactions
        // that are now cancelled)
        if (transaction.getState() == -2) {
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
     * 
     * @param transaction  Transaction entity
     * @param responseType Type of response: "create" (CreateTransaction), "check"
     *                     (CheckTransaction), "statement" (GetStatement)
     */
    public PaymeTransactionResult toPaymeTransactionResult(Transaction transaction, String responseType) {
        if (transaction == null) {
            return null;
        }

        PaymeTransactionResult result = new PaymeTransactionResult();
        result.setTransaction(transaction.getTransactionId());

        // Set id field based on response type
        // According to Paycom API documentation:
        // - CreateTransaction response: create_time, transaction, state (NO id field)
        // - CheckTransaction response: create_time, perform_time, cancel_time,
        // transaction, state, reason (NO id field)
        // - GetStatement response: id (transactionId), time, amount, account,
        // create_time, perform_time, cancel_time, transaction, state, reason
        if ("statement".equals(responseType)) {
            // For GetStatement only, id should be transactionId
            result.setId(transaction.getTransactionId());
        }
        // For CreateTransaction and CheckTransaction, id should NOT be included

        result.setState(transaction.getState());
        result.setCreateTime(transaction.getCreateTime());

        // For CheckTransaction and GetStatement, explicitly set perform_time,
        // cancel_time, and reason
        // Payme requires these fields to be present with default values (0 for times,
        // null for reason)
        if ("check".equals(responseType) || "statement".equals(responseType)) {
            result.setPerformTime(transaction.getPerformTime() != null ? transaction.getPerformTime() : 0L);
            result.setCancelTime(transaction.getCancelTime() != null ? transaction.getCancelTime() : 0L);
            result.setReason(transaction.getCancelReason()); // Can be null
        } else {
            // For CreateTransaction, only set if not null (to avoid including null values)
            if (transaction.getPerformTime() != null) {
                result.setPerformTime(transaction.getPerformTime());
            }
            if (transaction.getCancelTime() != null) {
                result.setCancelTime(transaction.getCancelTime());
            }
            if (transaction.getCancelReason() != null) {
                result.setReason(transaction.getCancelReason());
            }
        }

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
     * Convert Transaction entity to Map for CheckTransaction (ensures all fields
     * are included)
     * This bypasses the @JsonInclude(NON_NULL) annotation for required fields
     */
    public Map<String, Object> toCheckTransactionResult(Transaction transaction) {
        Map<String, Object> result = new HashMap<>();
        if (transaction == null) {
            return null;
        }

        result.put("transaction", transaction.getTransactionId());
        result.put("state", transaction.getState());
        result.put("create_time", transaction.getCreateTime());

        // Handle perform_time based on transaction state
        Long performTime = transaction.getPerformTime();
        if (transaction.getState() == -1) {
            // Cancelled from pending - perform_time should be 0
            result.put("perform_time", 0L);
        } else if (transaction.getState() == -2) {
            // Cancelled after completion - perform_time should be the original perform time
            result.put("perform_time", performTime != null ? performTime : 0L);
        } else {
            // Other states - use perform_time as is
            result.put("perform_time", performTime != null ? performTime : 0L);
        }

        result.put("cancel_time", transaction.getCancelTime() != null ? transaction.getCancelTime() : 0L);
        result.put("reason", transaction.getCancelReason()); // Explicitly include even when null

        return result;
    }

    /**
     * Convert Transaction entity to Map for CancelTransaction response
     * Includes the fields returned by CancelTransaction
     */
    public Map<String, Object> toCancelTransactionResult(Transaction transaction) {
        Map<String, Object> result = new HashMap<>();
        if (transaction == null) {
            return null;
        }

        result.put("transaction", transaction.getTransactionId());
        result.put("state", transaction.getState());
        result.put("create_time", transaction.getCreateTime());
        result.put("perform_time", transaction.getPerformTime() != null ? transaction.getPerformTime() : 0L);
        result.put("cancel_time", transaction.getCancelTime() != null ? transaction.getCancelTime() : 0L);
        result.put("reason", transaction.getCancelReason());

        return result;
    }

    /**
     * Convert Transaction entity to Map for GetStatement response
     * GetStatement requires all fields to be explicitly included, even when null
     */
    public Map<String, Object> toStatementTransactionResult(Transaction transaction) {
        Map<String, Object> result = new HashMap<>();
        if (transaction == null) {
            return null;
        }

        result.put("id", transaction.getTransactionId());
        result.put("transaction", transaction.getTransactionId());
        result.put("state", transaction.getState());
        result.put("create_time", transaction.getCreateTime());
        result.put("perform_time", transaction.getPerformTime() != null ? transaction.getPerformTime() : 0L);
        result.put("cancel_time", transaction.getCancelTime() != null ? transaction.getCancelTime() : 0L);
        result.put("time", transaction.getCreateTime());
        result.put("amount", transaction.getAmount());
        result.put("reason", transaction.getCancelReason()); // Explicitly include even when null

        // Add account info
        Map<String, Object> account = new HashMap<>();
        account.put("serviceId", transaction.getServiceId());
        result.put("account", account);

        return result;
    }

    /**
     * Convert Transaction entity to PaymeTransactionResult DTO (default: for
     * CreateTransaction)
     */
    public PaymeTransactionResult toPaymeTransactionResult(Transaction transaction) {
        return toPaymeTransactionResult(transaction, "create");
    }

    /**
     * Generate Paycom payment URL for booking
     * 
     * @param bookingId The booking ID
     * @return Map containing either payment URL or conflict message
     */
    public Map<String, Object> generatePaymentUrl(String bookingId) {
        Map<String, Object> result = new HashMap<>();

        // Check if booking exists
        Optional<Booking> bookingOpt = bookingRepository.findActiveById(bookingId);
        if (!bookingOpt.isPresent()) {
            result.put("resultCode", -1);
            result.put("resultNote", "Booking topilmadi");
            return result;
        }

        Booking booking = bookingOpt.get();

        // Check for conflicting paid bookings
        List<Booking> conflictingBookings = bookingRepository.findConflictingPaidBookings(
                booking.getDoctorId(),
                booking.getStartTime(),
                bookingId);

        if (!conflictingBookings.isEmpty()) {
            // There are conflicting paid bookings - delete current booking and return
            // message
            booking.setDeleted(1);
            bookingRepository.save(booking);

            // Get doctor name for the message
            String doctorName = "Doktor"; // Default fallback
            try {
                Optional<User> doctorOpt = userRepository.findById(booking.getDoctorId());
                if (doctorOpt.isPresent()) {
                    User doctor = doctorOpt.get();
                    doctorName = (doctor.getFirstname() + " " + doctor.getLastname()).trim();
                    if (doctorName.trim().isEmpty()) {
                        doctorName = "Doktor";
                    }
                }
            } catch (Exception e) {
                // Ignore and use default
            }

            String timeStr = booking.getStartTime() != null
                    ? booking.getStartTime().format(java.time.format.DateTimeFormatter.ofPattern("HH:mm"))
                    : "vaqt";

            result.put("resultCode", -2);
            result.put("resultNote",
                    "Ushbu " + doctorName + " uchun " + timeStr + " vaqtda boshqa buyurtma band qilingan");
            return result;
        }

        // No conflicts - generate payment URL
        String merchantId = "692090881d048d5592c2af6e";
        // USE priceElectron for payment amount as requested
        Integer price = (booking.getPriceElectron() != null ? booking.getPriceElectron() : 0) * 100;

        // Create the parameter string: m=merchantId;ac.bookingId=bookingId;a=price
        String params = "m=" + merchantId + ";ac.bookingId=" + bookingId + ";a=" + price;

        // Base64 encode the parameters
        String encodedParams = java.util.Base64.getEncoder()
                .encodeToString(params.getBytes(java.nio.charset.StandardCharsets.UTF_8));

        // Generate the full URL
        String paymentUrl = "https://checkout.paycom.uz/" + encodedParams;

        result.put("resultCode", 0);
        result.put("resultNote", "To'lov uchun URL muvaffaqiyatli yaratildi");
        result.put("paymentUrl", paymentUrl);
        result.put("bookingId", bookingId);
        result.put("amount", price);

        return result;
    }
}
