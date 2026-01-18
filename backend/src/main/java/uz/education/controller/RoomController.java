package uz.education.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.ApiResponse;
import uz.education.entity.Room;
import uz.education.services.RoomService;

import java.util.List;

@RestController
@RequestMapping("/api/room")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
public class RoomController {

    @Autowired
    private RoomService roomService;

    @PostMapping("/all")
    public ResponseEntity<ApiResponse<List<Room>>> getAllRooms() {
        try {
            List<Room> rooms = roomService.getAllRooms();
            return ResponseEntity.ok(ApiResponse.success(rooms, "Xonalar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(11, "Xonalarni olishda xatolik yuz berdi"));
        }
    }

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<Room>> createRoom(@RequestBody Room room) {
        try {
            if (room.getRoomNumber() == null) {
                return ResponseEntity.ok(ApiResponse.error(12, "Xona tartib raqami kiritilishi shart"));
            }
            Room createdRoom = roomService.createRoom(room);
            return ResponseEntity.ok(ApiResponse.success(createdRoom, "Xona muvaffaqiyatli yaratildi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(13, "Xona yaratishda xatolik yuz berdi"));
        }
    }

    @PostMapping("/update")
    public ResponseEntity<ApiResponse<Room>> updateRoom(@RequestBody Room room) {
        try {
            if (room.getId() == null) {
                return ResponseEntity.ok(ApiResponse.error(14, "Xona ID kiritilishi shart"));
            }
            if (room.getRoomNumber() == null) {
                return ResponseEntity.ok(ApiResponse.error(15, "Xona tartib raqami kiritilishi shart"));
            }
            Room updatedRoom = roomService.updateRoom(room.getId(), room);
            if (updatedRoom != null) {
                return ResponseEntity.ok(ApiResponse.success(updatedRoom, "Xona muvaffaqiyatli yangilandi"));
            }
            return ResponseEntity.ok(ApiResponse.error(16, "Xona topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(17, "Xona yangilashda xatolik yuz berdi"));
        }
    }

    @PostMapping("/delete")
    public ResponseEntity<ApiResponse<String>> deleteRoom(@RequestBody Room room) {
        try {
            if (room.getId() == null) {
                return ResponseEntity.ok(ApiResponse.error(18, "Xona ID kiritilishi shart"));
            }
            boolean deleted = roomService.deleteRoom(room.getId());
            if (deleted) {
                return ResponseEntity.ok(ApiResponse.success("Xona muvaffaqiyatli o'chirildi", "Xona muvaffaqiyatli o'chirildi"));
            }
            return ResponseEntity.ok(ApiResponse.error(19, "Xona topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(20, "Xona o'chirishda xatolik yuz berdi"));
        }
    }
}

