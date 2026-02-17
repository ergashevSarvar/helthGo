package uz.education.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "BOOKING", indexes = {
        @Index(columnList = "id", unique = true) }, uniqueConstraints = @UniqueConstraint(columnNames = { "DOCTOR_ID",
                "ORDER_DATE", "ORDER_NUMBER" }))
@NoArgsConstructor
@AllArgsConstructor
public class Booking extends AbstractAuditingEntity {

    @Id
    @UuidGenerator(style = UuidGenerator.Style.RANDOM)
    @Column(name = "id", nullable = false, updatable = false, columnDefinition = "VARCHAR(50)")
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "PATIENT_ID", insertable = false, updatable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    @JsonIgnore
    private User patient;

    @Column(name = "PATIENT_ID", length = 50, nullable = false)
    private String patientId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "DOCTOR_ID", insertable = false, updatable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    @JsonIgnore
    private User doctor;

    @Column(name = "DOCTOR_ID", length = 50, nullable = false)
    private String doctorId;

    @Column(name = "LOW_CATEGORY_ID", nullable = false)
    private Long lowCategoryId;

    @Column(name = "TOP_CATEGORY_ID", nullable = true)
    private Long topCategoryId;

    @Column(name = "CATEGORY_ID", nullable = true)
    private Long categoryId;

    @Column(name = "status", nullable = false)
    private Integer status = 0; // 0 - created, 1 - completed, 2 - cancelled, 3 - arrived, 4 - klininkada

    @Column(name = "status_payment", nullable = false)
    private Integer statusPayment = 0; // 0 - not paid, 1 - paid

    @Column(name = "description", length = 1000)
    private String description = "";

    @Column(name = "payment_type", length = 100)
    private String paymentType = "";

    @Column(name = "price", nullable = false)
    private Integer price = 0;

    @Column(name = "price_cash", nullable = false)
    private Integer priceCash = 0;

    @Column(name = "price_card", nullable = false)
    private Integer priceCard = 0;

    @Column(name = "price_electron", nullable = false)
    private Integer priceElectron = 0;

    @Column(name = "price_click", nullable = false)
    private Integer priceClick = 0;

    @Column(name = "click_check_file", length = 255)
    private String clickCheckFile = "";

    @Column(name = "start_time", columnDefinition = "TIMESTAMP(0) WITHOUT TIME ZONE")
    private LocalDateTime startTime;

    @Column(name = "booking_time", columnDefinition = "TIMESTAMP(0) WITHOUT TIME ZONE")
    private LocalDateTime bookingTime;

    @Column(name = "finished_time", columnDefinition = "TIMESTAMP(0) WITHOUT TIME ZONE")
    private LocalDateTime finishedTime;

    @Column(name = "real_finished_time", columnDefinition = "TIMESTAMP(0) WITHOUT TIME ZONE")
    private LocalDateTime realFinishedTime;

    @Column(name = "arrived_time", columnDefinition = "TIMESTAMP(0) WITHOUT TIME ZONE")
    private LocalDateTime arrivedTime;

    @Column(name = "notes", length = 1000)
    private String notes = "";

    @Column(name = "paymment_type", length = 1000)
    private String paymmentType = ""; // cash, card (electron), payme (electron)

    @Column(name = "book_type", length = 10)
    private String bookType = ""; // PC - computer, TG - telegram

    @ManyToOne(fetch = FetchType.LAZY, optional = true)
    @JoinColumn(name = "PARTNER_ID", insertable = false, updatable = false)
    @OnDelete(action = OnDeleteAction.SET_NULL)
    @JsonIgnore
    private Partner partner;

    @Column(name = "PARTNER_ID", length = 50, nullable = true)
    private String partnerId;

    /**
     * 1-soat oldin eslatma yuborilgan bo'lsa 1, aks holda 0 (qayta xabar
     * yuborilishini oldini olish)
     */
    @Column(name = "alarm1", nullable = false)
    private Integer alarm1 = 0;

    /**
     * 3-soat oldin eslatma yuborilgan bo'lsa 1, aks holda 0 (qayta xabar
     * yuborilishini oldini olish)
     */
    @Column(name = "alarm3", nullable = false)
    private Integer alarm3 = 0;

    @Column(name = "survey_sent", nullable = false, columnDefinition = "int default 0")
    private Integer surveySent = 0;

    @Column(name = "unicod", length = 20)
    private String unicod;

    @Column(name = "order_number")
    private Integer orderNumber;

    /**
     * Kun (sana) — tartib raqam bir kunda bir doctorga takrorlanmasligi uchun (DB
     * unique: doctor_id + order_date + order_number).
     */
    @Column(name = "ORDER_DATE", columnDefinition = "DATE")
    private LocalDate orderDate;

    @Transient
    private List<BookingServiceItem> serviceItems;

    @Transient
    private String patientName;

    @Transient
    private String patientPhone;

    @Transient
    private String patientBirthDate;

    @Transient
    private String patientGender;

    @Transient
    private String serviceNameUz;

    @Transient
    private String serviceNameRu;

    @Column(name = "deleted_user", length = 50)
    private String deletedUser;

    public String getDeletedUser() {
        return deletedUser;
    }

    public void setDeletedUser(String deletedUser) {
        this.deletedUser = deletedUser;
    }

    public Integer getPriceCash() {
        return priceCash;
    }

    public void setPriceCash(Integer priceCash) {
        this.priceCash = priceCash;
    }

    public Integer getPriceCard() {
        return priceCard;
    }

    public void setPriceCard(Integer priceCard) {
        this.priceCard = priceCard;
    }

    public Integer getPriceElectron() {
        return priceElectron;
    }

    public void setPriceElectron(Integer priceElectron) {
        this.priceElectron = priceElectron;
    }

    public Integer getPriceClick() {
        return priceClick;
    }

    public void setPriceClick(Integer priceClick) {
        this.priceClick = priceClick;
    }

    public String getClickCheckFile() {
        return clickCheckFile;
    }

    public void setClickCheckFile(String clickCheckFile) {
        this.clickCheckFile = clickCheckFile;
    }

    public String getPaymmentType() {
        return paymmentType;
    }

    public void setPaymmentType(String paymmentType) {
        this.paymmentType = paymmentType;
    }

    public String getBookType() {
        return bookType;
    }

    public void setBookType(String bookType) {
        this.bookType = bookType;
    }

    public LocalDateTime getBookingTime() {
        return bookingTime;
    }

    public void setBookingTime(LocalDateTime bookingTime) {
        this.bookingTime = bookingTime;
    }

    public LocalDateTime getRealFinishedTime() {
        return realFinishedTime;
    }

    public void setRealFinishedTime(LocalDateTime realFinishedTime) {
        this.realFinishedTime = realFinishedTime;
    }

    public LocalDateTime getArrivedTime() {
        return arrivedTime;
    }

    public void setArrivedTime(LocalDateTime arrivedTime) {
        this.arrivedTime = arrivedTime;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public User getPatient() {
        return patient;
    }

    public void setPatient(User patient) {
        this.patient = patient;
    }

    public String getPatientId() {
        return patientId;
    }

    public void setPatientId(String patientId) {
        this.patientId = patientId;
    }

    public User getDoctor() {
        return doctor;
    }

    public void setDoctor(User doctor) {
        this.doctor = doctor;
    }

    public String getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(String doctorId) {
        this.doctorId = doctorId;
    }

    public Long getLowCategoryId() {
        return lowCategoryId;
    }

    public void setLowCategoryId(Long lowCategoryId) {
        this.lowCategoryId = lowCategoryId;
    }

    public Long getTopCategoryId() {
        return topCategoryId;
    }

    public void setTopCategoryId(Long topCategoryId) {
        this.topCategoryId = topCategoryId;
    }

    public Long getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Long categoryId) {
        this.categoryId = categoryId;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public Integer getStatusPayment() {
        return statusPayment;
    }

    public void setStatusPayment(Integer statusPayment) {
        this.statusPayment = statusPayment;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getPaymentType() {
        return paymentType;
    }

    public void setPaymentType(String paymentType) {
        this.paymentType = paymentType;
    }

    public Integer getPrice() {
        return price;
    }

    public void setPrice(Integer price) {
        this.price = price;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public LocalDateTime getFinishedTime() {
        return finishedTime;
    }

    public void setFinishedTime(LocalDateTime finishedTime) {
        this.finishedTime = finishedTime;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public Partner getPartner() {
        return partner;
    }

    public void setPartner(Partner partner) {
        this.partner = partner;
    }

    public String getPartnerId() {
        return partnerId;
    }

    public void setPartnerId(String partnerId) {
        this.partnerId = partnerId;
    }

    public List<BookingServiceItem> getServiceItems() {
        return serviceItems;
    }

    public void setServiceItems(List<BookingServiceItem> serviceItems) {
        this.serviceItems = serviceItems;
    }

    public String getPatientName() {
        return patientName;
    }

    public void setPatientName(String patientName) {
        this.patientName = patientName;
    }

    public String getPatientPhone() {
        return patientPhone;
    }

    public void setPatientPhone(String patientPhone) {
        this.patientPhone = patientPhone;
    }

    public String getPatientBirthDate() {
        return patientBirthDate;
    }

    public void setPatientBirthDate(String patientBirthDate) {
        this.patientBirthDate = patientBirthDate;
    }

    public String getPatientGender() {
        return patientGender;
    }

    public void setPatientGender(String patientGender) {
        this.patientGender = patientGender;
    }

    public String getServiceNameUz() {
        return serviceNameUz;
    }

    public void setServiceNameUz(String serviceNameUz) {
        this.serviceNameUz = serviceNameUz;
    }

    public String getServiceNameRu() {
        return serviceNameRu;
    }

    public void setServiceNameRu(String serviceNameRu) {
        this.serviceNameRu = serviceNameRu;
    }

    public Integer getAlarm1() {
        return alarm1 != null ? alarm1 : 0;
    }

    public void setAlarm1(Integer alarm1) {
        this.alarm1 = alarm1 != null ? alarm1 : 0;
    }

    public Integer getAlarm3() {
        return alarm3 != null ? alarm3 : 0;
    }

    public void setAlarm3(Integer alarm3) {
        this.alarm3 = alarm3 != null ? alarm3 : 0;
    }

    public Integer getSurveySent() {
        return surveySent != null ? surveySent : 0;
    }

    public void setSurveySent(Integer surveySent) {
        this.surveySent = surveySent != null ? surveySent : 0;
    }

    public String getUnicod() {
        return unicod;
    }

    public void setUnicod(String unicod) {
        this.unicod = unicod;
    }

    public Integer getOrderNumber() {
        return orderNumber;
    }

    public void setOrderNumber(Integer orderNumber) {
        System.out.println("[Booking] setOrderNumber: id=" + id + ", doctorId=" + doctorId + ", orderNumber="
                + orderNumber + ", orderDate=" + orderDate);
        this.orderNumber = orderNumber;
    }

    public LocalDate getOrderDate() {
        return orderDate;
    }

    public void setOrderDate(LocalDate orderDate) {
        System.out.println("[Booking] setOrderDate: id=" + id + ", doctorId=" + doctorId + ", orderNumber="
                + orderNumber + ", orderDate=" + orderDate);
        this.orderDate = orderDate;
    }

    @PrePersist
    @PreUpdate
    private void checkTime() {
        if (this.startTime != null && this.startTime.getHour() == 0 && this.startTime.getMinute() == 0) {
            this.startTime = this.startTime.withMinute(1);
        }
    }
}
