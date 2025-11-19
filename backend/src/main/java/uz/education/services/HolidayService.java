package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import uz.education.entity.Holiday;
import uz.education.repository.HolidayRepository;

import java.util.List;
import java.util.Optional;

@Service
public class HolidayService {

    @Autowired
    private HolidayRepository holidayRepository;

    public List<Holiday> getAllHolidays() {
        return holidayRepository.findAllActive();
    }

    public Optional<Holiday> getHolidayById(String id) {
        return holidayRepository.findActiveById(id);
    }

    public List<Holiday> getHolidaysByUserId(String userId) {
        return holidayRepository.findByUserId(userId);
    }

    public Holiday createHoliday(Holiday holiday) {
        return holidayRepository.save(holiday);
    }

    public Holiday updateHoliday(String id, Holiday holidayDetails) {
        Optional<Holiday> optionalHoliday = holidayRepository.findActiveById(id);
        if (optionalHoliday.isPresent()) {
            Holiday holiday = optionalHoliday.get();
            holiday.setUserId(holidayDetails.getUserId());
            holiday.setType(holidayDetails.getType());
            holiday.setDescription(holidayDetails.getDescription());
            holiday.setStartDateTime(holidayDetails.getStartDateTime());
            holiday.setEndDateTime(holidayDetails.getEndDateTime());
            return holidayRepository.save(holiday);
        }
        return null;
    }

    public boolean deleteHoliday(String id) {
        Optional<Holiday> optionalHoliday = holidayRepository.findActiveById(id);
        if (optionalHoliday.isPresent()) {
            Holiday holiday = optionalHoliday.get();
            holiday.setDeleted(1); // Soft delete
            holidayRepository.save(holiday);
            return true;
        }
        return false;
    }
}

