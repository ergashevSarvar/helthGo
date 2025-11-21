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
    
    // Helper method to get serviceId from account
    public String getServiceId() {
        if (account != null) {
            return account.get("serviceId");
        }
        return null;
    }
}

