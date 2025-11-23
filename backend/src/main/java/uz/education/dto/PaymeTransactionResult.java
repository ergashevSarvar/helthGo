package uz.education.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL) // Don't include null fields in JSON
public class PaymeTransactionResult {
    
    @JsonProperty("id")
    private String id; // Transaction ID (for GetStatement and CreateTransaction)
    
    @JsonProperty("transaction")
    private String transaction; // Transaction ID
    
    @JsonProperty("state")
    private Integer state; // Transaction state: 1=created, 2=completed, -1=cancelled
    
    @JsonProperty("create_time")
    private Long createTime;
    
    @JsonProperty("perform_time")
    private Long performTime;
    
    @JsonProperty("cancel_time")
    private Long cancelTime;
    
    @JsonProperty("reason")
    private Integer reason;
    
    @JsonProperty("receivers")
    private Object receivers;
    
    // For GetStatement
    @JsonProperty("time")
    private Long time;
    
    @JsonProperty("amount")
    private Long amount; // Amount in tiyin
    
    @JsonProperty("account")
    private Map<String, String> account; // Contains serviceId
}

