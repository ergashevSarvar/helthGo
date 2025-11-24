package uz.education.services;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import uz.education.entity.Booking;

@Service
public class WebSocketService {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Send booking update to all connected clients
     */
    public void sendBookingUpdate(Booking booking, String action) {
        try {
            BookingUpdateMessage message = new BookingUpdateMessage();
            message.setType("booking_" + action); // booking_created, booking_updated, booking_deleted
            message.setBooking(booking);
            message.setTimestamp(System.currentTimeMillis());

            // Send to all subscribers of /topic/bookings
            messagingTemplate.convertAndSend("/topic/bookings", message);
        } catch (Exception e) {
            System.err.println("Error sending WebSocket message: " + e.getMessage());
        }
    }

    /**
     * Send booking created notification
     */
    public void notifyBookingCreated(Booking booking) {
        sendBookingUpdate(booking, "created");
    }

    /**
     * Send booking updated notification
     */
    public void notifyBookingUpdated(Booking booking) {
        sendBookingUpdate(booking, "updated");
    }

    /**
     * Send booking deleted notification
     */
    public void notifyBookingDeleted(Booking booking) {
        sendBookingUpdate(booking, "deleted");
    }

    /**
     * Inner class for WebSocket message
     */
    public static class BookingUpdateMessage {
        private String type;
        private Booking booking;
        private Long timestamp;

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public Booking getBooking() {
            return booking;
        }

        public void setBooking(Booking booking) {
            this.booking = booking;
        }

        public Long getTimestamp() {
            return timestamp;
        }

        public void setTimestamp(Long timestamp) {
            this.timestamp = timestamp;
        }
    }
}

