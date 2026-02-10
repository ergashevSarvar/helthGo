package uz.education.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.ApiResponse;
import uz.education.dto.OnlineWorkingDayResponse;
import uz.education.services.OnlineWorkingDayService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/online-working-days")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
public class OnlineWorkingDayController {

    @Autowired
    private OnlineWorkingDayService onlineWorkingDayService;

    @PostMapping("/getAll")
    public ResponseEntity<ApiResponse<List<OnlineWorkingDayResponse>>> getAll() {
        try {
            List<OnlineWorkingDayResponse> data = onlineWorkingDayService.getAllDays();
            return ResponseEntity.ok(ApiResponse.success(data, "Online working days retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Failed to get online working days: " + e.getMessage()));
        }
    }

    @PostMapping("/update")
    public ResponseEntity<ApiResponse<OnlineWorkingDayResponse>> update(@RequestBody UpdateDayRequest request) {
        try {
            OnlineWorkingDayResponse data = onlineWorkingDayService.updateDayStatus(request.dayOfWeek(), request.enabled());
            return ResponseEntity.ok(ApiResponse.success(data, "Online working day updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Failed to update online working day: " + e.getMessage()));
        }
    }

    @PostMapping("/saveAll")
    public ResponseEntity<ApiResponse<List<OnlineWorkingDayResponse>>> saveAll(@RequestBody SaveAllRequest request) {
        try {
            List<OnlineWorkingDayResponse> data = onlineWorkingDayService.saveAll(request.dayStatuses());
            return ResponseEntity.ok(ApiResponse.success(data, "Online working days saved successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Failed to save online working days: " + e.getMessage()));
        }
    }

    public record UpdateDayRequest(String dayOfWeek, Integer enabled) {}

    public record SaveAllRequest(Map<String, Integer> dayStatuses) {}
}
