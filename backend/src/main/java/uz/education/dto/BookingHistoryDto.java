package uz.education.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookingHistoryDto {
    private Long id;
    private String bookingId;
    private String actionType;
    private String oldValue;
    private String newValue;
    private String description;
    private LocalDateTime createdAt;
    private String createdBy;
    private String userFullName;
    private String partnerId;
}
