package uz.education.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymeResponse {
    
    @JsonProperty("jsonrpc")
    private String jsonrpc = "2.0";
    
    @JsonProperty("id")
    private String id;
    
    @JsonProperty("result")
    private Object result;
    
    @JsonProperty("error")
    private PaymeError error;
    
    public static PaymeResponse success(String id, Object result) {
        PaymeResponse response = new PaymeResponse();
        response.setId(id);
        response.setResult(result);
        return response;
    }
    
    public static PaymeResponse error(String id, Integer code, String message, Object data) {
        PaymeResponse response = new PaymeResponse();
        response.setId(id);
        PaymeError error = new PaymeError(code, message, data);
        response.setError(error);
        return response;
    }
}

