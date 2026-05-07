# Frontend API Contract: AI Persona Video Platform (MVP)

This document lists all API endpoints, HTTP methods, parameters, request and response bodies that the frontend will call.  
These contracts are the source of truth for frontend-backend communication.

---

## Table of Contents

1. [Auth & User Management](#auth--user-management)
2. [Persona Management](#persona-management)
3. [Script Management](#script-management)
4. [Video Job Management](#video-job-management)
5. [Social Media Integration](#social-media-integration)
6. [Notifications](#notifications)
7. [Support & Contact](#support--contact)

---

## Auth & User Management

### Register

- **POST** `/api/v1/auth/register`
- **Body:**
  ```json
  {
    "name": "string",
    "email": "string",
    "password": "string",
    "accept_terms": true
  }
  ```
- **Response:**
  ```json
  {
    "message": "Registration successful. Please verify your email."
  }
  ```

---

### Login

- **POST** `/api/v1/auth/login`
- **Body:**
  ```json
  {
    "email": "string",
    "password": "string"
  }
  ```
- **Response:**
  ```json
  {
    "access_token": "string",
    "user": {
      "id": "string",
      "name": "string",
      "email": "string",
      "role": "user|admin|superadmin"
    },
    "two_step_required": true
  }
  ```

---

### Two Step Verification (2FA)

- **POST** `/api/v1/auth/verify-2fa`
- **Body:**
  ```json
  {
    "email": "string",
    "code": "string"
  }
  ```
- **Response:**
  ```json
  {
    "message": "Verification successful.",
    "access_token": "string"
  }
  ```

---

### Forgot Password

- **POST** `/api/v1/auth/forgot-password`
- **Body:**
  ```json
  {
    "email": "string"
  }
  ```
- **Response:**
  ```json
  {
    "message": "Password reset link sent to your email."
  }
  ```

---

### Reset Password

- **POST** `/api/v1/auth/reset-password`
- **Body:**
  ```json
  {
    "token": "string",
    "email": "string",
    "new_password": "string"
  }
  ```
- **Response:**
  ```json
  {
    "message": "Password reset successful."
  }
  ```

---

### Get User Profile

- **GET** `/api/v1/user/profile`
- **Response:**
  ```json
  {
    "id": "string",
    "name": "string",
    "email": "string",
    "personas": [
      {
        "persona_id": "string",
        "name": "string",
        "image_url": "string",
        "voice_url": "string"
      }
    ],
    "social_accounts": [
      {
        "platform": "instagram",
        "connected": true,
        "username": "string"
      }
    ]
  }
  ```

---

### Update User Profile

- **PUT** `/api/v1/user/profile`
- **Body:**
  ```json
  {
    "name": "string",
    "email": "string"
  }
  ```
- **Response:**
  ```json
  {
    "message": "Profile updated.",
    "user": {
      "id": "string",
      "name": "string",
      "email": "string"
    }
  }
  ```

---

### Change Password

- **PUT** `/api/v1/user/password`
- **Body:**
  ```json
  {
    "current_password": "string",
    "new_password": "string"
  }
  ```
- **Response:**
  ```json
  {
    "message": "Password updated."
  }
  ```

---

## Persona Management

### List Personas

- **GET** `/api/v1/persona`
- **Response:**
  ```json
  [
    {
      "persona_id": "string",
      "name": "string",
      "image_url": "string",
      "voice_url": "string"
    }
  ]
  ```

---

### Upload Persona Image

- **POST** `/api/v1/persona/image`
- **Body:** `multipart/form-data`
  - `image`: file
  - `label`: string (optional)
- **Response:**
  ```json
  {
    "persona_image_id": "string",
    "url": "string"
  }
  ```

---

### Upload Persona Voice

- **POST** `/api/v1/persona/voice`
- **Body:** `multipart/form-data`
  - `audio`: file
  - `phrase`: string (optional)
  - `label`: string (optional)
- **Response:**
  ```json
  {
    "persona_voice_id": "string",
    "url": "string"
  }
  ```

---

### Create/Edit Persona

- **POST** `/api/v1/persona` (create)
- **PUT** `/api/v1/persona` (edit)
- **Body:**
  ```json
  {
    "name": "string",
    "description": "string",
    "category": "string",
    "persona_image_id": "string",
    "persona_voice_id": "string"
  }
  ```
- **Response:**
  ```json
  {
    "persona_id": "string",
    "name": "string",
    "image_url": "string",
    "voice_url": "string"
  }
  ```

---

### Delete Persona

- **DELETE** `/api/v1/persona/{persona_id}`
- **Response:**
  ```json
  {
    "message": "Persona deleted."
  }
  ```

---

## Script Management

### List Scripts

- **GET** `/api/v1/script`
- **Response:**
  ```json
  [
    {
      "script_id": "string",
      "title": "string",
      "content": "string",
      "created_at": "datetime"
    }
  ]
  ```

---

### Create Script (Manual)

- **POST** `/api/v1/script`
- **Body:**
  ```json
  {
    "title": "string",
    "content": "string"
  }
  ```
- **Response:**
  ```json
  {
    "script_id": "string",
    "title": "string",
    "content": "string"
  }
  ```

---

### Generate Script (AI)

- **POST** `/api/v1/script/generate`
- **Body:**
  ```json
  {
    "topic": "string",
    "tone": "string",
    "length": "short|medium|long"
  }
  ```
- **Response:**
  ```json
  {
    "script_id": "string",
    "title": "string",
    "content": "string"
  }
  ```

---

### Delete Script

- **DELETE** `/api/v1/script/{script_id}`
- **Response:**
  ```json
  {
    "message": "Script deleted."
  }
  ```

---

## Video Job Management

### Create Video Generation Job

- **POST** `/api/v1/job/video`
- **Body:**
  ```json
  {
    "persona_id": "string",
    "script_id": "string",
    "video_settings": {
      "aspect_ratio": "16:9|1:1|9:16",
      "background": "string|color|image_url",
      "voice_speed": "normal|fast|slow"
    }
  }
  ```
- **Response:**
  ```json
  {
    "job_id": "string",
    "status": "queued"
  }
  ```

---

### List User Video Jobs

- **GET** `/api/v1/job/video`
- **Response:**
  ```json
  [
    {
      "job_id": "string",
      "status": "queued|processing|completed|failed",
      "created_at": "datetime",
      "video_url": "string|nullable"
    }
  ]
  ```

---

### Get Video Job Status/Details

- **GET** `/api/v1/job/video/{job_id}`
- **Response:**
  ```json
  {
    "job_id": "string",
    "status": "queued|processing|completed|failed",
    "video_url": "string|nullable",
    "error_message": "string|nullable"
  }
  ```

---

## Social Media Integration

### List Social Accounts

- **GET** `/api/v1/social/accounts`
- **Response:**
  ```json
  [
    {
      "platform": "instagram",
      "connected": true,
      "username": "string"
    }
  ]
  ```

---

### Connect Instagram

- **GET** `/api/v1/social/instagram/connect`
- **Response:** Redirect to Instagram OAuth

---

### Publish Video to Instagram

- **POST** `/api/v1/social/instagram/publish`
- **Body:**
  ```json
  {
    "job_id": "string",
    "caption": "string"
  }
  ```
- **Response:**
  ```json
  {
    "message": "Publishing initiated.",
    "publish_status": "pending"
  }
  ```

---

## Notifications

### Get In-App Notifications

- **GET** `/api/v1/notification`
- **Response:**
  ```json
  [
    {
      "notification_id": "string",
      "type": "job_complete|error|info",
      "message": "string",
      "job_id": "string|nullable",
      "created_at": "datetime",
      "read": true
    }
  ]
  ```

---

### Mark Notification as Read

- **POST** `/api/v1/notification/{notification_id}/read`
- **Response:**
  ```json
  {
    "message": "Notification marked as read."
  }
  ```

---

## Support & Contact

### Contact Form

- **POST** `/api/v1/contact`
- **Body:**
  ```json
  {
    "name": "string",
    "email": "string",
    "message": "string"
  }
  ```
- **Response:**
  ```json
  {
    "message": "Your message has been received. We'll get back to you soon."
  }
  ```

---

_This file is the single source of truth for all frontend-backend API contracts. Update if backend API changes!_
