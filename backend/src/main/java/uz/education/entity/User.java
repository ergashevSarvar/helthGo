package uz.education.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.NotBlank;
import org.springframework.security.core.GrantedAuthority;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.UuidGenerator;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

@Entity
@Table(name = "USERS", indexes = { @Index(columnList = "id", unique = true) })
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class User extends AbstractAuditingEntity implements UserDetails {
    @Id
    @UuidGenerator(style = UuidGenerator.Style.RANDOM)
    @Column(name = "id", nullable = false, updatable = false, columnDefinition = "VARCHAR(50)")
    private String id;

    @Column(nullable = false, name = "login", length = 100, unique = true)
    @Builder.Default
    private String login = "";

    @Column(nullable = false, length = 255)
    private String password;

    @Column(name = "pinfl")
    @Builder.Default
    private String pinfl = "";

    @Column(name = "firstname", length = 600)
    @Builder.Default
    private String firstname = "";

    @Column(name = "lastname", length = 600)
    @Builder.Default
    private String lastname = "";

    @Column(name = "middlename", length = 600)
    @Builder.Default
    private String middlename = "";

    @Column(name = "password_open", length = 150)
    @Builder.Default
    private String passwordOpen = "";

    @Column(name = "address", length = 1000)
    @Builder.Default
    private String address = "";

    @Column(name = "phone", length = 20)
    @Builder.Default
    private String phone = "";

    @Column(name = "telegram_id", length = 50)
    @Builder.Default
    private String telegramId = "";

    @Column(name = "email", length = 150)
    @Builder.Default
    private String email = "";

    @Column(name = "tg_user_id", length = 150)
    @Builder.Default
    private String tgUserId = "";

    @Column(name = "tg_username", length = 150)
    @Builder.Default
    private String tgUsername = "";

    @Column(name = "user_type", length = 50)
    @Builder.Default
    private String userType = "patient";

    @Column(name = "gender", length = 20)
    @Builder.Default
    private String gender = "";

    @Column(name = "passport_no", length = 20)
    @Builder.Default
    private String passport_no = "";

    @Column(name = "email_confirmed", length = 20)
    @Builder.Default
    private Integer emailConfirmed = 0;

    @Column(name = "photo", length = 100)
    @Builder.Default
    private String photo = "";

    @Column(name = "state", length = 5, nullable = false, columnDefinition = "integer DEFAULT 0 NOT NULL")
    @Builder.Default
    private Integer state = 0;

    @Column(name = "description", length = 500)
    @Builder.Default
    private String description = "";

    @Column(name = "lang", length = 10)
    @Builder.Default
    private String lang = "";

    @Column(name = "phone1", length = 15)
    @Builder.Default
    private String phone1 = "";

    @Column(name = "phone2", length = 15)
    @Builder.Default
    private String phone2 = "";

    @Column(name = "experience", length = 15)
    @Builder.Default
    private String experience = "";

    @Column(name = "speciality", length = 100)
    @Builder.Default
    private String speciality = "";

    @Column(name = "smena", length = 30)
    @Builder.Default
    private String smena = "day";

    @Column(name = "birth_date", length = 50)
    @Builder.Default
    @NotBlank(message = "Birth date cannot be empty")
    @jakarta.validation.constraints.Pattern(regexp = "^\\d{2}\\.\\d{2}\\.\\d{4}$", message = "Birth date must be in dd.mm.yyyy format")
    private String birthDate = "";

    @Column(name = "theme_mode", length = 20)
    @Builder.Default
    private String themeMode = "light";

    @Column(name = "theme_id", length = 50)
    @Builder.Default
    private String themeId = "default";

    @Column(name = "sidebar_expanded", length = 10)
    @Builder.Default
    private String sidebarExpanded = "true";

    @Column(name = "room")
    @Builder.Default
    private Integer room = null;

    @Column(name = "doctor_type", length = 50)
    @Builder.Default
    private String doctorType = "hybrid";

    public String getDoctorType() {
        return doctorType;
    }

    public void setDoctorType(String doctorType) {
        this.doctorType = doctorType;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of();
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return login;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }

    public String getSmena() {
        return smena;
    }

    public void setSmena(String smena) {
        this.smena = smena;
    }

    public String getSpeciality() {
        return speciality;
    }

    public void setSpeciality(String speciality) {
        this.speciality = speciality;
    }

    public String getTgUserId() {
        return tgUserId;
    }

    public void setTgUserId(String tgUserId) {
        this.tgUserId = tgUserId;
    }

    public String getTgUsername() {
        return tgUsername;
    }

    public void setTgUsername(String tgUsername) {
        this.tgUsername = tgUsername;
    }

    public String getPhone1() {
        return phone1;
    }

    public void setPhone1(String phone1) {
        this.phone1 = phone1;
    }

    public String getPhone2() {
        return phone2;
    }

    public void setPhone2(String phone2) {
        this.phone2 = phone2;
    }

    public String getExperience() {
        return experience;
    }

    public void setExperience(String experience) {
        this.experience = experience;
    }

    public String getLang() {
        return lang;
    }

    public void setLang(String lang) {
        this.lang = lang;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Integer getState() {
        return state;
    }

    public void setState(Integer state) {
        this.state = state;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getLogin() {
        return login;
    }

    public void setLogin(String login) {
        this.login = login;
    }

    public String getPinfl() {
        return pinfl;
    }

    public void setPinfl(String pinfl) {
        this.pinfl = pinfl;
    }

    public String getFirstname() {
        return firstname;
    }

    public void setFirstname(String firstname) {
        this.firstname = firstname;
    }

    public String getLastname() {
        return lastname;
    }

    public void setLastname(String lastname) {
        this.lastname = lastname;
    }

    public String getMiddlename() {
        return middlename;
    }

    public void setMiddlename(String middlename) {
        this.middlename = middlename;
    }

    public String getPasswordOpen() {
        return passwordOpen;
    }

    public void setPasswordOpen(String passwordOpen) {
        this.passwordOpen = passwordOpen;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getTelegramId() {
        return telegramId;
    }

    public void setTelegramId(String telegramId) {
        this.telegramId = telegramId;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getUserType() {
        return userType;
    }

    public void setUserType(String userType) {
        this.userType = userType;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getPassport_no() {
        return passport_no;
    }

    public void setPassport_no(String passport_no) {
        this.passport_no = passport_no;
    }

    public Integer getEmailConfirmed() {
        return emailConfirmed;
    }

    public void setEmailConfirmed(Integer emailConfirmed) {
        this.emailConfirmed = emailConfirmed;
    }

    public String getPhoto() {
        return photo;
    }

    public void setPhoto(String photo) {
        this.photo = photo;
    }

    public String getBirthDate() {
        return birthDate;
    }

    public void setBirthDate(String birthDate) {
        this.birthDate = birthDate;
    }

    public String getThemeMode() {
        return themeMode;
    }

    public void setThemeMode(String themeMode) {
        this.themeMode = themeMode;
    }

    public String getThemeId() {
        return themeId;
    }

    public void setThemeId(String themeId) {
        this.themeId = themeId;
    }

    public String getSidebarExpanded() {
        return sidebarExpanded;
    }

    public void setSidebarExpanded(String sidebarExpanded) {
        this.sidebarExpanded = sidebarExpanded;
    }

    public Integer getRoom() {
        return room;
    }

    public void setRoom(Integer room) {
        this.room = room;
    }

    @PrePersist
    @PreUpdate
    private void prePersistOrUpdate() {
        if (this.birthDate != null && !this.birthDate.isEmpty()) {
            // Check if format is yyyy-MM-dd (e.g. 1997-04-29) and convert to dd.mm.yyyy
            if (this.birthDate.matches("^\\d{4}-\\d{2}-\\d{2}$")) {
                String[] parts = this.birthDate.split("-");
                this.birthDate = parts[2] + "." + parts[1] + "." + parts[0];
            }
            // Check if format is dd-MM-yyyy (e.g. 29-04-1997) and convert to dd.mm.yyyy
            else if (this.birthDate.matches("^\\d{2}-\\d{2}-\\d{4}$")) {
                this.birthDate = this.birthDate.replace('-', '.');
            }
            // Check if format is yyyy.MM.dd (e.g. 1997.04.29) and convert to dd.mm.yyyy
            else if (this.birthDate.matches("^\\d{4}\\.\\d{2}\\.\\d{2}$")) {
                String[] parts = this.birthDate.split("\\.");
                this.birthDate = parts[2] + "." + parts[1] + "." + parts[0];
            }
        }

        // Format names: remove invalid characters and convert Latin to Cyrillic
        if (this.firstname != null) {
            this.firstname = uz.education.util.NameFormatter.formatName(this.firstname);
        }
        if (this.lastname != null) {
            this.lastname = uz.education.util.NameFormatter.formatName(this.lastname);
        }
        if (this.middlename != null) {
            this.middlename = uz.education.util.NameFormatter.formatName(this.middlename);
        }
    }
}
