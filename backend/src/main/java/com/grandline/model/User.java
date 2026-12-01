package com.grandline.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "users")
public class User {
    @Id
    private String id;
    @Indexed(unique = true)
    private String email;
    private String fullName;
    private String passwordHash;
    private String profileImage; // small data URL
    private String theme = "dark";
    private boolean notifyTaskReminders = true;
    private boolean notifyStudyReminders = true;
    private String resetTokenHash;
    private Instant resetTokenExpiry;
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public String getProfileImage() { return profileImage; }
    public void setProfileImage(String profileImage) { this.profileImage = profileImage; }
    public String getTheme() { return theme; }
    public void setTheme(String theme) { this.theme = theme; }
    public boolean isNotifyTaskReminders() { return notifyTaskReminders; }
    public void setNotifyTaskReminders(boolean v) { this.notifyTaskReminders = v; }
    public boolean isNotifyStudyReminders() { return notifyStudyReminders; }
    public void setNotifyStudyReminders(boolean v) { this.notifyStudyReminders = v; }
    public String getResetTokenHash() { return resetTokenHash; }
    public void setResetTokenHash(String v) { this.resetTokenHash = v; }
    public Instant getResetTokenExpiry() { return resetTokenExpiry; }
    public void setResetTokenExpiry(Instant v) { this.resetTokenExpiry = v; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
