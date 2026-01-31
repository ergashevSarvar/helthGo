package uz.education.exception;

/**
 * Thrown when a Telegram user is found but has isDeleted=1.
 * Frontend should redirect to profile to complete/reactivate.
 */
public class UserDeletedException extends RuntimeException {
    public UserDeletedException() {
        super("USER_DELETED");
    }
}
