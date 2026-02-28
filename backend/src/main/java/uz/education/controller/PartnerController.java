package uz.education.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.ApiResponse;
import uz.education.entity.Partner;
import uz.education.services.PartnerService;

import java.util.List;

@RestController
@RequestMapping("/api/partner")
@CrossOrigin(origins = { "http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz",
        "https://www.mermaid.uz", "https://mctac.uz", "https://www.mctac.uz", "http://www.mctac.uz" })
public class PartnerController {

    @Autowired
    private PartnerService partnerService;

    @PostMapping("/all")
    public ResponseEntity<ApiResponse<List<Partner>>> getAllPartners() {
        try {
            List<Partner> partners = partnerService.getAllPartners();
            return ResponseEntity.ok(ApiResponse.success(partners, "Hamkorlar muvaffaqiyatli olindi"));
        } catch (Exception e) {
            return ResponseEntity
                    .ok(ApiResponse.error(100, "Hamkorlarni olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Partner>> getPartnerById(@PathVariable String id) {
        try {
            java.util.Optional<Partner> partner = partnerService.getPartnerById(id);
            if (partner.isPresent()) {
                return ResponseEntity.ok(ApiResponse.success(partner.get(), "Hamkor muvaffaqiyatli olindi"));
            }
            return ResponseEntity.ok(ApiResponse.error(114, "Hamkor topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(115, "Hamkorni olishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<Partner>> createPartner(@RequestBody Partner partner) {
        try {
            if (partner.getFirstname() == null || partner.getFirstname().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(101, "Ism kiritilishi shart"));
            }
            if (partner.getLastname() == null || partner.getLastname().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(102, "Familiya kiritilishi shart"));
            }
            if (partner.getBonusPercent() == null || partner.getBonusPercent() < 0) {
                return ResponseEntity.ok(ApiResponse.error(103, "Bonus foizi to'g'ri kiritilishi shart"));
            }
            Partner createdPartner = partnerService.createPartner(partner);
            return ResponseEntity.ok(ApiResponse.success(createdPartner, "Hamkor muvaffaqiyatli yaratildi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(104, "Hamkor yaratishda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/update")
    public ResponseEntity<ApiResponse<Partner>> updatePartner(@RequestBody Partner partner) {
        try {
            if (partner.getId() == null || partner.getId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(105, "Hamkor ID kiritilishi shart"));
            }
            if (partner.getFirstname() == null || partner.getFirstname().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(106, "Ism kiritilishi shart"));
            }
            if (partner.getLastname() == null || partner.getLastname().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(107, "Familiya kiritilishi shart"));
            }
            if (partner.getBonusPercent() == null || partner.getBonusPercent() < 0) {
                return ResponseEntity.ok(ApiResponse.error(108, "Bonus foizi to'g'ri kiritilishi shart"));
            }
            Partner updatedPartner = partnerService.updatePartner(partner.getId(), partner);
            if (updatedPartner != null) {
                return ResponseEntity.ok(ApiResponse.success(updatedPartner, "Hamkor muvaffaqiyatli yangilandi"));
            }
            return ResponseEntity.ok(ApiResponse.error(109, "Hamkor topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(110, "Hamkor yangilashda xatolik yuz berdi: " + e.getMessage()));
        }
    }

    @PostMapping("/delete")
    public ResponseEntity<ApiResponse<String>> deletePartner(@RequestBody Partner partner) {
        try {
            if (partner.getId() == null || partner.getId().trim().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(111, "Hamkor ID kiritilishi shart"));
            }
            boolean deleted = partnerService.deletePartner(partner.getId());
            if (deleted) {
                return ResponseEntity.ok(
                        ApiResponse.success("Hamkor muvaffaqiyatli o'chirildi", "Hamkor muvaffaqiyatli o'chirildi"));
            }
            return ResponseEntity.ok(ApiResponse.error(112, "Hamkor topilmadi"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(113, "Hamkor o'chirishda xatolik yuz berdi: " + e.getMessage()));
        }
    }
}
