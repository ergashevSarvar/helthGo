package uz.education.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymeParams {

    // Common fields
    @JsonProperty("id")
    private String id; // Transaction ID

    @JsonProperty("account")
    private Map<String, String> account; // Contains serviceId and other account info

    @JsonProperty("amount")
    private Long amount; // Amount in tiyin

    @JsonProperty("time")
    private Long time; // Unix timestamp

    @JsonProperty("reason")
    private Integer reason; // Cancel reason code

    // For GetStatement
    @JsonProperty("from")
    private Long from; // Start timestamp

    @JsonProperty("to")
    private Long to; // End timestamp

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public Map<String, String> getAccount() {
        return account;
    }

    public void setAccount(Map<String, String> account) {
        this.account = account;
    }

    public Long getAmount() {
        return amount;
    }

    public void setAmount(Long amount) {
        this.amount = amount;
    }

    public Long getTime() {
        return time;
    }

    public void setTime(Long time) {
        this.time = time;
    }

    public Integer getReason() {
        return reason;
    }

    public void setReason(Integer reason) {
        this.reason = reason;
    }

    public Long getFrom() {
        return from;
    }

    public void setFrom(Long from) {
        this.from = from;
    }

    public Long getTo() {
        return to;
    }

    public void setTo(Long to) {
        this.to = to;
    }

    // Helper method to get serviceId/bookingId from account
    // Paycom sends bookingId in account object, but we use it as serviceId
    public String getServiceId() {
        if (account != null) {
            // Paycom sends bookingId, so check that first
            String bookingId = account.get("bookingId");
            if (bookingId != null && !bookingId.trim().isEmpty()) {
                return bookingId;
            }
            // Fallback to serviceId if bookingId is not present
            return account.get("serviceId");
        }
        return null;
    }

    // Helper method to get summa from account (optional, for validation)
    public String getSumma() {
        if (account != null) {
            return account.get("summa");
        }
        return null;
    }
}
