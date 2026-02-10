package uz.education.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.ApiResponse;
import uz.education.dto.DoctorOnlineWorkingDayRowResponse;
import uz.education.services.DoctorOnlineWorkingDayService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/doctor-online-days")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
public class DoctorOnlineWorkingDayController {

    @Autowired
    private DoctorOnlineWorkingDayService doctorOnlineWorkingDayService;

    @PostMapping("/getAll")
    public ResponseEntity<ApiResponse<List<DoctorOnlineWorkingDayRowResponse>>> getAll() {
        try {
            List<DoctorOnlineWorkingDayRowResponse> rows = doctorOnlineWorkingDayService.getAllDoctorRows();
            return ResponseEntity.ok(ApiResponse.success(rows, "Doctor online working days retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Failed to get doctor online working days: " + e.getMessage()));
        }
    }

    @PostMapping("/update")
    public ResponseEntity<ApiResponse<DoctorOnlineWorkingDayRowResponse>> update(@RequestBody UpdateDayRequest request) {
        try {
            DoctorOnlineWorkingDayRowResponse row = doctorOnlineWorkingDayService.updateDoctorDay(
                    request.userId(),
                    request.dayOfWeek(),
                    request.enabled()
            );
            return ResponseEntity.ok(ApiResponse.success(row, "Doctor online day updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Failed to update doctor online day: " + e.getMessage()));
        }
    }

    @PostMapping("/saveDoctor")
    public ResponseEntity<ApiResponse<DoctorOnlineWorkingDayRowResponse>> saveDoctor(@RequestBody SaveDoctorRequest request) {
        try {
            DoctorOnlineWorkingDayRowResponse row = doctorOnlineWorkingDayService.saveDoctorRow(
                    request.userId(),
                    request.dayStatuses()
            );
            return ResponseEntity.ok(ApiResponse.success(row, "Doctor online days saved successfully"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(1, "Failed to save doctor online days: " + e.getMessage()));
        }
    }

    public record UpdateDayRequest(String userId, String dayOfWeek, Integer enabled) {}

    public record SaveDoctorRequest(String userId, Map<String, Integer> dayStatuses) {}
}
