package uz.education.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.*;
import uz.education.entity.Queue;
import uz.education.entity.Transaction;
import uz.education.services.PaymeService;
import uz.education.services.QueueService;
import uz.education.services.BookingService;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/payme")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
public class PaymeController {

    @Autowired
    private PaymeService paymeService;

    @Autowired
    private QueueService queueService;

    @Autowired
    private BookingService bookingService;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${payme.merchant.username:Paycom}")
    private String paymeUsername;

    @Value("${payme.merchant.key:GKTgNnsiZA?NxHq88b@AKtNWXnD#PmXsy6Fo}")
    private String paymeKey;

    @Value("${payme.merchant.test-key:uZxY35i%T9q5Ror&nA4r6XEkC2XwG3ksxSxo}")
    private String paymeTestKey;

    /**
     * Main endpoint for Payme Merchant API
     * All methods are handled through this single endpoint
     * Supports both JSON object and raw JSON string requests
     */
    @PostMapping("/merchant")
    public ResponseEntity<PaymeResponse> merchantApi(
            @RequestBody(required = false) Object requestBody,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        
        // Validate Basic Auth
        if (authHeader == null || !isValidBasicAuth(authHeader)) {
            String requestId = extractRequestId(requestBody);
            return ResponseEntity.ok(PaymeResponse.error(
                requestId != null ? requestId : "unknown",
                -32504,
                "Авторизация маълумотлари нотўғри",
                null
            ));
        }

        // Parse request
        PaymeRequest request;
        try {
            if (requestBody instanceof String) {
                // Raw JSON string
                request = objectMapper.readValue((String) requestBody, PaymeRequest.class);
            } else if (requestBody instanceof Map) {
                // Map object
                request = objectMapper.convertValue(requestBody, PaymeRequest.class);
            } else {
                // Direct PaymeRequest object
                request = (PaymeRequest) requestBody;
            }
        } catch (Exception e) {
            return ResponseEntity.ok(PaymeResponse.error(
                "unknown",
                -32700,
                "Тавсиф хатоси",
                null
            ));
        }

        if (request == null || request.getMethod() == null || request.getId() == null) {
            return ResponseEntity.ok(PaymeResponse.error(
                request != null && request.getId() != null ? request.getId() : "unknown",
                -32700,
                "Тавсиф хатоси",
                null
            ));
        }

        String method = request.getMethod();
        String requestId = request.getId();
        PaymeParams params = request.getParams();

        try {
            switch (method) {
                case "CheckPerformTransaction":
                    return handleCheckPerformTransaction(requestId, params);
                case "CreateTransaction":
                    return handleCreateTransaction(requestId, params);
                case "PerformTransaction":
                    return handlePerformTransaction(requestId, params);
                case "CancelTransaction":
                    return handleCancelTransaction(requestId, params);
                case "CheckTransaction":
                    return handleCheckTransaction(requestId, params);
                case "GetStatement":
                    return handleGetStatement(requestId, params);
                default:
                    return ResponseEntity.ok(PaymeResponse.error(
                        requestId,
                        -32601,
                        "Усул топилмади",
                        null
                    ));
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                -32400,
                "Тизим хатоси",
                null
            ));
        }
    }

    /**
     * CheckPerformTransaction - Проверка возможности создания финансовой транзакции
     */
    private ResponseEntity<PaymeResponse> handleCheckPerformTransaction(String requestId, PaymeParams params) {
        if (params == null || params.getAccount() == null || params.getAmount() == null) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_ACCOUNT,
                "Нотўғри ҳисоб ёки сумма",
                "account"
            ));
        }

        String serviceId = params.getServiceId();
        Long amount = params.getAmount();
        
        // Debug logging
        System.out.println("=== CheckPerformTransaction Debug ===");
        System.out.println("Request ID: " + requestId);
        System.out.println("ServiceId (bookingId): " + serviceId);
        System.out.println("Amount received: " + amount);
        if (params.getAccount() != null) {
            System.out.println("Account summa: " + params.getAccount().get("summa"));
        }

        if (serviceId == null || serviceId.trim().isEmpty()) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_ACCOUNT,
                "Нотўғри ҳисоб",
                "account"
            ));
        }

        if (amount == null || amount <= 0) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_AMOUNT,
                "Нотўғри сумма",
                "amount"
            ));
        }

        // Validate UUID format for Booking ID
        if (!isValidUUID(serviceId)) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_ACCOUNT,
                "Нотўғри ҳисоб формати",
                "account"
            ));
        }

        // First check if booking exists to determine the correct error code
        boolean bookingExists = paymeService.bookingExists(serviceId);
        
        if (!bookingExists) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_ACCOUNT,
                "Нотўғри ҳисоб",
                "account"
            ));
        }
        
        // Check if amount matches booking price
        boolean amountMatches = paymeService.checkAmountMatches(serviceId, amount);
        if (!amountMatches) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_AMOUNT,
                "Нотўғри сумма",
                "amount"
            ));
        }
        
        PaymeCheckPerformResult result = paymeService.checkPerformTransaction(serviceId, amount);
        
        if (result == null) {
            // Booking exists and amount matches, but other validation failed (e.g., already paid)
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_ACCOUNT,
                "Хизмат топилмади ёки аллақачон тўланган",
                "account"
            ));
        }

        return ResponseEntity.ok(PaymeResponse.success(requestId, result));
    }

    /**
     * CreateTransaction - Создание финансовой транзакции
     */
    private ResponseEntity<PaymeResponse> handleCreateTransaction(String requestId, PaymeParams params) {
        if (params == null) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                -32602,
                "Нотўғри параметрлар",
                null
            ));
        }
        
        // Check required params
        if (params.getAccount() == null) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_ACCOUNT,
                "Нотўғри ҳисоб",
                "account"
            ));
        }
        
        if (params.getId() == null || params.getTime() == null) {
            // Missing id or time - this is an account error according to Paycom test
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_ACCOUNT,
                "Нотўғри ҳисоб",
                "account"
            ));
        }
        
        if (params.getAmount() == null) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_AMOUNT,
                "Нотўғри сумма",
                "amount"
            ));
        }

        String transactionId = params.getId();
        String serviceId = params.getServiceId();
        Long amount = params.getAmount();
        Long time = params.getTime();

        if (serviceId == null || serviceId.trim().isEmpty()) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_ACCOUNT,
                "Нотўғри ҳисоб",
                "account"
            ));
        }

        if (amount == null || amount <= 0) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_AMOUNT,
                "Нотўғри сумма",
                "amount"
            ));
        }

        // Validate UUID format for Booking ID
        if (!isValidUUID(serviceId)) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_ACCOUNT,
                "Нотўғри ҳисоб формати",
                "account"
            ));
        }

        // First check if booking exists to determine the correct error code
        boolean bookingExists = paymeService.bookingExists(serviceId);
        
        if (!bookingExists) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_ACCOUNT,
                "Нотўғри ҳисоб",
                "account"
            ));
        }
        
        // Check if amount matches booking price - this must be checked BEFORE createTransaction
        boolean amountMatches = paymeService.checkAmountMatches(serviceId, amount);
        if (!amountMatches) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_AMOUNT,
                "Нотўғри сумма",
                "amount"
            ));
        }

        // Check if this is a new transaction ID (not a repeat)
        boolean isExistingTransaction = paymeService.checkTransaction(transactionId) != null;

        if (!isExistingTransaction) {
            // For NEW transactions, check if there are pending transactions for this booking
            // According to Paycom test: if booking has pending transaction (state "awaiting payment"),
            // new transaction should return error -31050..-31099
            List<Transaction> pendingTransactions = paymeService.getPendingTransactionsForBooking(serviceId);
            if (!pendingTransactions.isEmpty()) {
                // There's an active pending transaction - return error
                // According to Paycom API: use -31050..-31099 for account errors
                // Using -31099 (ERROR_TRANSACTION_PENDING) for pending transaction case
                return ResponseEntity.ok(PaymeResponse.error(
                    requestId,
                    PaymeService.ERROR_TRANSACTION_PENDING,
                    "Ҳисобда кутилаётган транзакция мавжуд",
                    "account"
                ));
            }
        }

        Transaction transaction = paymeService.createTransaction(transactionId, serviceId, amount, time);

        if (transaction == null) {
            // Check if transaction already exists and determine appropriate error
            Transaction existing = paymeService.checkTransaction(transactionId);
            if (existing != null) {
                if (existing.getState() == 2) {
                    // Transaction already performed
                    return ResponseEntity.ok(PaymeResponse.error(
                        requestId,
                        PaymeService.ERROR_INVALID_AMOUNT,
                        "Транзакция аллақачон амалга оширилган",
                        "transaction"
                    ));
                } else if (existing.getState() == -1) {
                    // Transaction was cancelled
                    return ResponseEntity.ok(PaymeResponse.error(
                        requestId,
                        PaymeService.ERROR_INVALID_AMOUNT,
                        "Транзакция бекор қилинган",
                        "transaction"
                    ));
                } else if (existing.getState() == 1) {
                    // Time mismatch for idempotent call
                    return ResponseEntity.ok(PaymeResponse.error(
                        requestId,
                        PaymeService.ERROR_INVALID_TRANSACTION,
                        "Вақт мос келмайди",
                        "id"
                    ));
                }
            }

            // Other errors (booking not found, amount mismatch, etc.)
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_ACCOUNT,
                "Транзакцияни яратиб бўлмайди",
                "account"
            ));
        }

        PaymeTransactionResult result = paymeService.toPaymeTransactionResult(transaction, "create");
        return ResponseEntity.ok(PaymeResponse.success(requestId, result));
    }

    /**
     * PerformTransaction - Проведение финансовой транзакции
     */
    private ResponseEntity<PaymeResponse> handlePerformTransaction(String requestId, PaymeParams params) {
        if (params == null || params.getId() == null) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                -32602,
                "Нотўғри параметрлар",
                null
            ));
        }

        String transactionId = params.getId();
        Long performTime = params.getTime() != null ? params.getTime() : System.currentTimeMillis();

        Transaction transaction = paymeService.performTransaction(transactionId, performTime);

        if (transaction == null) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_TRANSACTION_NOT_FOUND,
                "Транзакция топилмади ёки амалга ошириб бўлмайди",
                "transaction"
            ));
        }

        // Update booking payment status and cancel conflicting unpaid bookings
        try {
            String bookingId = transaction.getServiceId();
            boolean updated = bookingService.markBookingAsPaidAndCancelConflicts(bookingId);
            if (updated) {
                System.out.println("Booking payment status updated to paid and conflicting bookings cancelled for booking: " + bookingId);
            } else {
                System.err.println("Failed to update booking payment status for booking: " + bookingId);
            }
        } catch (Exception e) {
            System.err.println("Failed to update booking payment status for booking: " + transaction.getServiceId() + ", Error: " + e.getMessage());
            // Don't fail the transaction if booking update fails
            // Log the error but continue with the transaction response
        }

        // Generate queue number for the booking after successful payment
        try {
            String bookingId = transaction.getServiceId();
            Queue queue = queueService.generateQueueNumber(bookingId);
            System.out.println("Queue number generated: " + queue.getQueueNumber() + " for booking: " + bookingId);
        } catch (Exception e) {
            System.err.println("Failed to generate queue number for booking: " + transaction.getServiceId() + ", Error: " + e.getMessage());
            // Don't fail the transaction if queue generation fails
            // Log the error but continue with the transaction response
        }

        PaymeTransactionResult result = paymeService.toPaymeTransactionResult(transaction, "check");
        return ResponseEntity.ok(PaymeResponse.success(requestId, result));
    }

    /**
     * CancelTransaction - Отмена финансовой транзакции
     */
    private ResponseEntity<PaymeResponse> handleCancelTransaction(String requestId, PaymeParams params) {
        if (params == null || params.getId() == null) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                -32602,
                "Нотўғри параметрлар",
                null
            ));
        }

        String transactionId = params.getId();
        Long cancelTime = params.getTime() != null ? params.getTime() : System.currentTimeMillis();
        Integer reason = params.getReason();

        Transaction transaction = paymeService.cancelTransaction(transactionId, cancelTime, reason);

        if (transaction == null) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_TRANSACTION_NOT_FOUND,
                "Транзакция топилмади ёки бекор қилиб бўлмайди",
                "transaction"
            ));
        }

        // Use Map-based result for CancelTransaction response
        Map<String, Object> result = paymeService.toCancelTransactionResult(transaction);
        return ResponseEntity.ok(PaymeResponse.success(requestId, result));
    }

    /**
     * CheckTransaction - Проверка состояния финансовой транзакции
     */
    private ResponseEntity<PaymeResponse> handleCheckTransaction(String requestId, PaymeParams params) {
        if (params == null || params.getId() == null) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                -32602,
                "Нотўғри параметрлар",
                null
            ));
        }

        String transactionId = params.getId();
        Transaction transaction = paymeService.checkTransaction(transactionId);

        if (transaction == null) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_TRANSACTION_NOT_FOUND,
                "Транзакция топилмади",
                "transaction"
            ));
        }

        // Use Map-based result to ensure all required fields are included (including null reason)
        Map<String, Object> result = paymeService.toCheckTransactionResult(transaction);
        return ResponseEntity.ok(PaymeResponse.success(requestId, result));
    }

    /**
     * GetStatement - Информация о транзакциях мерчанта
     */
    private ResponseEntity<PaymeResponse> handleGetStatement(String requestId, PaymeParams params) {
        if (params == null || params.getFrom() == null || params.getTo() == null) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                -32602,
                "Нотўғри параметрлар",
                null
            ));
        }

        Long from = params.getFrom();
        Long to = params.getTo();

        List<Transaction> transactions = paymeService.getStatement(from, to);

        // Use Map-based results to ensure all fields including null reason are included
        List<Map<String, Object>> transactionResults = transactions.stream()
            .map(tx -> paymeService.toStatementTransactionResult(tx))
            .collect(Collectors.toList());

        // Create response as Map to bypass DTO serialization issues
        Map<String, Object> result = new HashMap<>();
        result.put("transactions", transactionResults);

        return ResponseEntity.ok(PaymeResponse.success(requestId, result));
    }

    /**
     * Generate Paycom payment URL for booking
     * Checks for conflicting paid bookings and either returns payment URL or conflict message
     */
    @PostMapping("/generatePaymentUrl")
    public ResponseEntity<ApiResponse<?>> generatePaymentUrl(@RequestBody Map<String, String> request) {
        try {
            String bookingId = request.get("bookingId");

            if (bookingId == null || bookingId.trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(1, "Booking ID kiritilishi shart"));
            }

            // Validate UUID format for Booking ID
            if (!isValidUUID(bookingId)) {
                return ResponseEntity.ok(ApiResponse.error(2, "Noto'g'ri Booking ID formati"));
            }

            Map<String, Object> result = paymeService.generatePaymentUrl(bookingId);

            if ((Integer) result.get("resultCode") == 0) {
                return ResponseEntity.ok(ApiResponse.success(result, "To'lov uchun URL muvaffaqiyatli yaratildi"));
            } else {
                return ResponseEntity.ok(ApiResponse.error((Integer) result.get("resultCode"), (String) result.get("resultNote")));
            }

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.ok(ApiResponse.error(3, "To'lov URL yaratishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    /**
     * Validate Basic Auth credentials
     */
    private boolean isValidBasicAuth(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Basic ")) {
            return false;
        }
        try {
            String base64Credentials = authHeader.substring(6);
            String credentials = new String(Base64.getDecoder().decode(base64Credentials), StandardCharsets.UTF_8);
            String[] authParts = credentials.split(":", 2);
    
            if (authParts.length != 2) {
                return false;
            }

            String username = authParts[0];
            String password = authParts[1];

            // Check against production key or test key
            return username.equals(paymeUsername) && 
                   (password.equals(paymeKey) || password.equals(paymeTestKey));
        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    /**
     * Extract request ID from request body for error responses
     */
    private String extractRequestId(Object requestBody) {
        try {
            if (requestBody instanceof Map) {
                Map<?, ?> map = (Map<?, ?>) requestBody;
                Object id = map.get("id");
                return id != null ? id.toString() : null;
            } else if (requestBody instanceof String) {
                Map<?, ?> map = objectMapper.readValue((String) requestBody, Map.class);
                Object id = map.get("id");
                return id != null ? id.toString() : null;
            }
        } catch (Exception e) {
            // Ignore
        }
        return null;
    }

    /**
     * Validate UUID format
     */
    private boolean isValidUUID(String str) {
        if (str == null || str.trim().isEmpty()) {
            return false;
        }
        // UUID format: 8-4-4-4-12 hexadecimal characters
        // Example: 550e8400-e29b-41d4-a716-446655440000
        String uuidPattern = "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$";
        return str.matches(uuidPattern);
    }
}
