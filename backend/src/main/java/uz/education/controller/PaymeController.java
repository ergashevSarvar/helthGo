package uz.education.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.*;
import uz.education.entity.Transaction;
import uz.education.services.PaymeService;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/payme")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
public class PaymeController {

    @Autowired
    private PaymeService paymeService;

    /**
     * Main endpoint for Payme Merchant API
     * All methods are handled through this single endpoint
     */
    @PostMapping("/merchant")
    public ResponseEntity<PaymeResponse> merchantApi(@RequestBody PaymeRequest request) {
        if (request == null || request.getMethod() == null || request.getId() == null) {
            return ResponseEntity.ok(PaymeResponse.error(
                request != null ? request.getId() : "unknown",
                -32700,
                "Parse error",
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
                        "Method not found",
                        null
                    ));
            }
        } catch (Exception e) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                -32400,
                "System error",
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
                "Invalid account or amount",
                "account"
            ));
        }

        String serviceId = params.getServiceId();
        Long amount = params.getAmount();

        if (serviceId == null || serviceId.trim().isEmpty()) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_ACCOUNT,
                "Invalid account",
                "account"
            ));
        }

        if (amount == null || amount <= 0) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_AMOUNT,
                "Invalid amount",
                "amount"
            ));
        }

        PaymeCheckPerformResult result = paymeService.checkPerformTransaction(serviceId, amount);
        
        if (result == null) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_ACCOUNT,
                "Service not found or already paid",
                "account"
            ));
        }

        return ResponseEntity.ok(PaymeResponse.success(requestId, result));
    }

    /**
     * CreateTransaction - Создание финансовой транзакции
     */
    private ResponseEntity<PaymeResponse> handleCreateTransaction(String requestId, PaymeParams params) {
        if (params == null || params.getId() == null || params.getAccount() == null || params.getAmount() == null || params.getTime() == null) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                -32602,
                "Invalid params",
                null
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
                "Invalid account",
                "account"
            ));
        }

        if (amount == null || amount <= 0) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_AMOUNT,
                "Invalid amount",
                "amount"
            ));
        }

        Transaction transaction = paymeService.createTransaction(transactionId, serviceId, amount, time);

        if (transaction == null) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_INVALID_TRANSACTION,
                "Cannot create transaction",
                "transaction"
            ));
        }

        PaymeTransactionResult result = paymeService.toPaymeTransactionResult(transaction);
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
                "Invalid params",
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
                "Transaction not found or cannot be performed",
                "transaction"
            ));
        }

        PaymeTransactionResult result = paymeService.toPaymeTransactionResult(transaction);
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
                "Invalid params",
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
                "Transaction not found",
                "transaction"
            ));
        }

        PaymeTransactionResult result = paymeService.toPaymeTransactionResult(transaction);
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
                "Invalid params",
                null
            ));
        }

        String transactionId = params.getId();
        Transaction transaction = paymeService.checkTransaction(transactionId);

        if (transaction == null) {
            return ResponseEntity.ok(PaymeResponse.error(
                requestId,
                PaymeService.ERROR_TRANSACTION_NOT_FOUND,
                "Transaction not found",
                "transaction"
            ));
        }

        PaymeTransactionResult result = paymeService.toPaymeTransactionResult(transaction);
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
                "Invalid params",
                null
            ));
        }

        Long from = params.getFrom();
        Long to = params.getTo();

        List<Transaction> transactions = paymeService.getStatement(from, to);
        
        List<PaymeTransactionResult> transactionResults = transactions.stream()
            .map(paymeService::toPaymeTransactionResult)
            .collect(Collectors.toList());

        PaymeStatementResult result = new PaymeStatementResult();
        result.setTransactions(transactionResults);

        return ResponseEntity.ok(PaymeResponse.success(requestId, result));
    }
}

