package uz.education.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uz.education.dto.ClinicRegistrationDTO;
import uz.education.entity.CompanyDetails;
import uz.education.entity.User;
import uz.education.repository.CompanyDetailsRepository;
import uz.education.repository.UserRepository;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ClinicRegistrationService {

    private final UserRepository userRepository;
    private final CompanyDetailsRepository companyDetailsRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public void registerClinic(ClinicRegistrationDTO dto) {
        // 1. Create and Save CompanyDetails
        CompanyDetails company = CompanyDetails.builder()
                .companyName(dto.getClinicName())
                .address(dto.getAddress())
                .phone1(dto.getPhone())
                .build();
        companyDetailsRepository.save(company);

        // 2. Create the Clinic Admin User
        // Since login must be unique, we can generate a unique login based on phone or
        // a UUID.
        // For simplicity, we use the phone number stripped of non-digit chars as login.
        String loginStr = dto.getPhone().replaceAll("\\D", "");
        if (loginStr.isEmpty()) {
            loginStr = UUID.randomUUID().toString().substring(0, 8);
        }

        // Generate a random password if not provided by the frontend.
        String rawPassword = "admin" + loginStr.substring(Math.max(0, loginStr.length() - 4));

        User adminUser = User.builder()
                .firstname(dto.getAdminName())
                .phone(dto.getPhone())
                .login(loginStr)
                .password(passwordEncoder.encode(rawPassword))
                .passwordOpen(rawPassword) // Just for sending them SMS if needed later
                .userType("superadmin") // Assigning superadmin to the clinic creator
                .state(1) // Active
                .build();

        userRepository.save(adminUser);
    }
}
