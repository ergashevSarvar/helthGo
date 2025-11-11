package uz.education.dto;

public class ApiResponse<T> {
    private int resultCode;
    private String resultNote;
    private T data;

    public ApiResponse() {
    }

    public ApiResponse(int resultCode, String resultNote) {
        this.resultCode = resultCode;
        this.resultNote = resultNote;
    }

    public ApiResponse(int resultCode, String resultNote, T data) {
        this.resultCode = resultCode;
        this.resultNote = resultNote;
        this.data = data;
    }

    // Success response
    public static <T> ApiResponse<T> success(T data, String message) {
        return new ApiResponse<>(0, message, data);
    }

    public static <T> ApiResponse<T> success(String message) {
        return new ApiResponse<>(0, message);
    }

    // Error response
    public static <T> ApiResponse<T> error(int resultCode, String message) {
        return new ApiResponse<>(resultCode, message);
    }

    // Getters and Setters
    public int getResultCode() {
        return resultCode;
    }

    public void setResultCode(int resultCode) {
        this.resultCode = resultCode;
    }

    public String getResultNote() {
        return resultNote;
    }

    public void setResultNote(String resultNote) {
        this.resultNote = resultNote;
    }

    public T getData() {
        return data;
    }

    public void setData(T data) {
        this.data = data;
    }
}
