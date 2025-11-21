package uz.education.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymeTransactionResult {
    
    @JsonProperty("transaction")
    private String transaction; // Transaction ID
    
    @JsonProperty("state")
    private Integer state; // Transaction state
    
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
}

