package uz.education.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.ClinicRegistrationDTO;
import uz.education.service.ClinicRegistrationService;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class ClinicRegistrationController {

    private final ClinicRegistrationService clinicRegistrationService;

    @PostMapping("/register-clinic")
    public ResponseEntity<String> registerClinic(@RequestBody ClinicRegistrationDTO registrationDTO) {
        clinicRegistrationService.registerClinic(registrationDTO);
        return ResponseEntity.ok("Clinic registration successful");
    }
}
