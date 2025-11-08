package uz.education.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import uz.education.dto.LoginRequest;
import uz.education.dto.LoginResponse;
import uz.education.entity.User;
import uz.education.services.UserService;

import java.util.*;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://45.138.159.62:3000/"})
public class UserController {

    private final String GET_USER_BY_ID = "/userById";
    private final String SAVE_USER = "/saveUser";
    private final String USER_LIST = "/allUsers";
    private final String UPDATE_LANG = "/updateLang";

    private final UserService userService;

    @PostMapping(GET_USER_BY_ID)
    public ResponseEntity<?> login(@RequestParam String userId) {
        Map<String, Object> map = new HashMap<>();
        Optional<User> user = userService.findByUserId(userId);
        if (user.isPresent()) {
            map.put("user", user.get());
            map.put("resultStatus", 0);
        } else {
            map.put("user", Optional.empty());
            map.put("resultStatus", 1);
        }
        return ResponseEntity.ok(map);
    }


    @PostMapping(SAVE_USER)
    public ResponseEntity<?> saveUser(@Valid @RequestBody User user, @RequestPart(value = "img", required = false) MultipartFile photo) {
        Map<String, Object> map = new HashMap<>();
        User newUser = new User();
        if(photo != null) {
            newUser = userService.saveUserWithPhoto(user, photo);
        } else {
            newUser = userService.saveUser(user);
        }

        if (newUser.getId() != null) {
            map.put("user", newUser);
            map.put("resultStatus", 0);
        } else {
            map.put("user", null);
            map.put("resultStatus", 1);
        }
        return ResponseEntity.ok(map);
    }

    @PostMapping(USER_LIST)
    public ResponseEntity<?> userList() {
        Map<String, Object> map = new HashMap<>();
        List<User> users = userService.getAllUsers();
        if (!users.isEmpty()) {
            map.put("users", users);
            map.put("resultStatus", 0);
        } else {
            map.put("user", new ArrayList<>());
            map.put("resultStatus", 1);
        }
        return ResponseEntity.ok(map);
    }

    @PostMapping(UPDATE_LANG)
    public ResponseEntity<?> updateLang(@RequestParam String lang, @RequestParam String userId) {
        Map<String, Object> map = new HashMap<>();
        Optional<User> userOptional = userService.findByUserId(userId);
        if(userOptional.isPresent()){
            userOptional.get().setLang(lang);
            User user = userService.saveUser(userOptional.get());
            map.put("updatedLang", lang);
            map.put("resultStatus", 0);
        } else {
            map.put("resultNote", "Foydalanuvchi topilmadi!");
            map.put("resultStatus", 1);
        }
        return ResponseEntity.ok(map);
    }


}
