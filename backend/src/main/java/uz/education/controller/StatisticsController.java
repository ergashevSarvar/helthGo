package uz.education.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.ApiResponse;
import uz.education.services.StatisticsService;

@RestController
@RequestMapping("/api/statistics")
@CrossOrigin(origins = { "http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz",
        "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz" })
public class StatisticsController {

    @Autowired
    private StatisticsService statisticsService;

    @PostMapping("/daily")
    public ResponseEntity<ApiResponse<StatisticsService.DailyStatistics>> getDailyStatistics() {
        try {
            StatisticsService.DailyStatistics statistics = statisticsService.getDailyStatistics();
            return ResponseEntity.ok(ApiResponse.success(statistics, "Kunlik statistika muvaffaqiyatli olindi"));
        } catch (Exception e) {
            System.err.println("Get daily statistics error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.ok(ApiResponse.error(1, "Statistikani olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @GetMapping("/general")
    public ResponseEntity<ApiResponse<StatisticsService.GeneralStatistics>> getGeneralStatistics(
            @RequestParam(required = false) String dateFrom,
            @RequestParam(required = false) String dateTo) {
        try {
            java.util.Date start = null;
            java.util.Date end = null;

            if (dateFrom != null && !dateFrom.isEmpty() && dateTo != null && !dateTo.isEmpty()) {
                // Parse dates assuming yyyy-MM-dd format
                java.text.SimpleDateFormat sdf = new java.text.SimpleDateFormat("yyyy-MM-dd");
                start = sdf.parse(dateFrom);
                java.util.Date endDateRaw = sdf.parse(dateTo);

                // Set end date to end of day
                java.util.Calendar cal = java.util.Calendar.getInstance();
                cal.setTime(endDateRaw);
                cal.set(java.util.Calendar.HOUR_OF_DAY, 23);
                cal.set(java.util.Calendar.MINUTE, 59);
                cal.set(java.util.Calendar.SECOND, 59);
                cal.set(java.util.Calendar.MILLISECOND, 999);
                end = cal.getTime();
            }

            StatisticsService.GeneralStatistics statistics = statisticsService.getGeneralStatistics(start, end);
            return ResponseEntity.ok(ApiResponse.success(statistics, "Umumiy statistika muvaffaqiyatli olindi"));
        } catch (Exception e) {
            System.err.println("Get general statistics error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity
                    .ok(ApiResponse.error(1, "Umumiy statistikani olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }
}
