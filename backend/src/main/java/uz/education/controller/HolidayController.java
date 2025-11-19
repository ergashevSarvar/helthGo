package uz.education.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.ApiResponse;
import uz.education.entity.Holiday;
import uz.education.services.HolidayService;

import java.util.List;

@RestController
@RequestMapping("/api/holiday")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
public class HolidayController {

    @Autowired
    private HolidayService holidayService;

    @PostMapping("/all")
    public ResponseEntity<ApiResponse<List<Holiday>>> getAllHolidays() {
        try {
            List<Holiday> holidays = holidayService.getAllHolidays();
            return ResponseEntity.ok(ApiResponse.success(holidays, "Ta'tillar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(40, "Ta'tillarni olishda xatolik yuz berdi"));
        }
    }

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<Holiday>> createHoliday(@RequestBody Holiday holiday) {
        try {
            if (holiday.getUserId() == null || holiday.getUserId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(41, "Foydalanuvchi ID kiritilishi shart"));
            }
            if (holiday.getStartDateTime() == null) {
                return ResponseEntity.ok(ApiResponse.error(42, "Boshlanish vaqti kiritilishi shart"));
            }
            if (holiday.getEndDateTime() == null) {
                return ResponseEntity.ok(ApiResponse.error(43, "Tugash vaqti kiritilishi shart"));
            }
            if (holiday.getEndDateTime().isBefore(holiday.getStartDateTime())) {
                return ResponseEntity.ok(ApiResponse.error(44, "Tugash vaqti boshlanish vaqtidan oldin bo'lishi mumkin emas"));
            }
            Holiday createdHoliday = holidayService.createHoliday(holiday);
            return ResponseEntity.ok(ApiResponse.success(createdHoliday, "Ta'til muvaffaqiyatli yaratildi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(45, "Ta'til yaratishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/update")
    public ResponseEntity<ApiResponse<Holiday>> updateHoliday(@RequestBody Holiday holiday) {
        try {
            if (holiday.getId() == null || holiday.getId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(46, "Ta'til ID kiritilishi shart"));
            }
            if (holiday.getUserId() == null || holiday.getUserId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(47, "Foydalanuvchi ID kiritilishi shart"));
            }
            if (holiday.getStartDateTime() == null) {
                return ResponseEntity.ok(ApiResponse.error(48, "Boshlanish vaqti kiritilishi shart"));
            }
            if (holiday.getEndDateTime() == null) {
                return ResponseEntity.ok(ApiResponse.error(49, "Tugash vaqti kiritilishi shart"));
            }
            if (holiday.getEndDateTime().isBefore(holiday.getStartDateTime())) {
                return ResponseEntity.ok(ApiResponse.error(50, "Tugash vaqti boshlanish vaqtidan oldin bo'lishi mumkin emas"));
            }
            Holiday updatedHoliday = holidayService.updateHoliday(holiday.getId(), holiday);
            if (updatedHoliday != null) {
                return ResponseEntity.ok(ApiResponse.success(updatedHoliday, "Ta'til muvaffaqiyatli yangilandi"));
            }
            return ResponseEntity.ok(ApiResponse.error(51, "Ta'til topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(52, "Ta'til yangilashda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/delete")
    public ResponseEntity<ApiResponse<String>> deleteHoliday(@RequestBody Holiday holiday) {
        try {
            if (holiday.getId() == null || holiday.getId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(53, "Ta'til ID kiritilishi shart"));
            }
            boolean deleted = holidayService.deleteHoliday(holiday.getId());
            if (deleted) {
                return ResponseEntity.ok(ApiResponse.success("Ta'til muvaffaqiyatli o'chirildi", "Ta'til muvaffaqiyatli o'chirildi"));
            }
            return ResponseEntity.ok(ApiResponse.error(54, "Ta'til topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(55, "Ta'til o'chirishda xatolik yuz berdi"));
        }
    }

    @PostMapping("/byUserId")
    public ResponseEntity<ApiResponse<List<Holiday>>> getHolidaysByUserId(@RequestBody Holiday holiday) {
        try {
            if (holiday.getUserId() == null || holiday.getUserId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(56, "Foydalanuvchi ID kiritilishi shart"));
            }
            List<Holiday> holidays = holidayService.getHolidaysByUserId(holiday.getUserId());
            return ResponseEntity.ok(ApiResponse.success(holidays, "Foydalanuvchi ta'tillari muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(57, "Foydalanuvchi ta'tillarini olishda xatolik yuz berdi"));
        }
    }
}

