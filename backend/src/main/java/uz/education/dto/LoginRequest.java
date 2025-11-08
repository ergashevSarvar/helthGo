package uz.education.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

public record LoginRequest(
        @NotBlank String login,
        @NotBlank String password
) {}