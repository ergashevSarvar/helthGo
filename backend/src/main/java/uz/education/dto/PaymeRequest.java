package uz.education.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymeRequest {
    
    @JsonProperty("method")
    private String method;
    
    @JsonProperty("params")
    private PaymeParams params;
    
    @JsonProperty("id")
    private String id;
}

