package uz.education.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.UuidGenerator;

@Entity
@Table(name = "COURSES", indexes = {@Index(columnList = "id", unique = true)})
@SQLDelete(sql = "update COURSES set isdeleted = 1, updtime=current_timestamp where id = ?")
@NoArgsConstructor
@AllArgsConstructor
public class Courses extends AbstractAuditingEntity {

    @Id
    @UuidGenerator(style = UuidGenerator.Style.RANDOM)
    @Column(name = "id", nullable = false, updatable = false, columnDefinition = "VARCHAR(50)")
    private String id;

    @Column(name = "name_uz", length = 300)
    private String nameUz;

    @Column(name = "name_ru", length = 300)
    private String nameRU;

    @Column(name = "name_oz", length = 300)
    private String nameOz;

    @Column(name = "description_uz", length = 300)
    private String descriptionUz;

    @Column(name = "description_ru", length = 300)
    private String descriptionRu;

    @Column(name = "description_OZ", length = 300)
    private String descriptionOz;

    @Column(name = "state", length = 2)
    private Integer state = 0;

    @Column(name = "photo", length = 200)
    private String photo = "";

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getNameUz() {
        return nameUz;
    }

    public void setNameUz(String nameUz) {
        this.nameUz = nameUz;
    }

    public String getNameRU() {
        return nameRU;
    }

    public void setNameRU(String nameRU) {
        this.nameRU = nameRU;
    }

    public String getNameOz() {
        return nameOz;
    }

    public void setNameOz(String nameOz) {
        this.nameOz = nameOz;
    }

    public String getDescriptionUz() {
        return descriptionUz;
    }

    public void setDescriptionUz(String descriptionUz) {
        this.descriptionUz = descriptionUz;
    }

    public String getDescriptionRu() {
        return descriptionRu;
    }

    public void setDescriptionRu(String descriptionRu) {
        this.descriptionRu = descriptionRu;
    }

    public String getDescriptionOz() {
        return descriptionOz;
    }

    public void setDescriptionOz(String descriptionOz) {
        this.descriptionOz = descriptionOz;
    }

    public Integer getState() {
        return state;
    }

    public void setState(Integer state) {
        this.state = state;
    }

    public String getPhoto() {
        return photo;
    }

    public void setPhoto(String photo) {
        this.photo = photo;
    }
}
