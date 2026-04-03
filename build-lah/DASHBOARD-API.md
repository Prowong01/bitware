# Dashboard API Reference

Base URL: `api/v1/tenant/dashboard`
All endpoints require **Authorization** (Bearer token + X-Tenant-Id header).

---

## Personal Tasks

### Get Personal Tasks
```
GET /personal-tasks?isDone={boolean?}
```
**Query Params:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| isDone | boolean | No | Filter by completion status |

**Response:** `PersonalTaskResponse[]`
```json
[
  {
    "id": "guid",
    "taskName": "string",
    "isDone": false,
    "dueDateTime": "2026-02-09T08:00:00Z",  // nullable
    "displayOrder": 1,
    "createdAt": "2026-02-09T00:00:00Z",
    "modifiedAt": null  // nullable
  }
]
```

### Create Personal Task
```
POST /personal-tasks
```
**Request Body:**
```json
{
  "taskName": "string",       // required
  "isDone": false,
  "dueDateTime": null,        // optional
  "displayOrder": 1
}
```
**Response:** `boolean`

### Update Personal Task
```
PUT /personal-tasks/{taskId}
```
**Route Params:** `taskId` (guid)

**Request Body:** Same as Create
**Response:** `boolean`

### Delete Personal Task
```
DELETE /personal-tasks/{taskId}
```
**Route Params:** `taskId` (guid)
**Response:** `boolean`

---

## Personal Notes

### Get Personal Notes
```
GET /notes
```
**Response:** `PersonalNoteResponse[]`
```json
[
  {
    "id": "guid",
    "title": "string",
    "content": "string",
    "createdAt": "2026-02-09T00:00:00Z",
    "modifiedAt": null  // nullable
  }
]
```

### Create Personal Note
```
POST /notes
```
**Request Body:**
```json
{
  "title": "string",    // required
  "content": "string"   // required
}
```
**Response:** `boolean`

### Update Personal Note
```
PUT /notes/{noteId}
```
**Route Params:** `noteId` (guid)

**Request Body:** Same as Create
**Response:** `boolean`

### Delete Personal Note
```
DELETE /notes/{noteId}
```
**Route Params:** `noteId` (guid)
**Response:** `boolean`

---

## Notifications

### Get Notifications
```
GET /notifications?isRead={boolean?}&skip={int}&take={int}
```
**Query Params:**
| Param | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| isRead | boolean | No | - | Filter by read status |
| skip | int | No | 0 | Pagination offset |
| take | int | No | 50 | Pagination limit |

**Response:** `UserNotificationResponse[]`
```json
[
  {
    "id": "guid",
    "title": "string",
    "message": "string",
    "notificationType": "string",
    "referenceId": "guid",              // nullable
    "referenceType": "string",          // nullable
    "triggeredByUserId": "guid",        // nullable
    "triggeredByUserName": "string",    // nullable
    "triggeredByUserProfilePictureUrl": "string",  // nullable
    "isRead": false,
    "readAt": null,                     // nullable
    "createdAt": "2026-02-09T00:00:00Z"
  }
]
```

### Mark Notification as Read
```
PUT /notifications/{notificationId}/read
```
**Route Params:** `notificationId` (guid)
**Response:** `boolean`

### Mark All Notifications as Read
```
PUT /notifications/read-all
```
**Response:** `boolean`

### Get Unread Notification Count
```
GET /notifications/unread-count
```
**Response:** `int`

---

## Dashboard Data

### Get Assigned Tasks
Returns tasks assigned to the current user from all project task boards.
```
GET /assigned-tasks
```
**Response:** `AssignedTaskResponse[]`
```json
[
  {
    "id": "guid",
    "taskBoardId": "guid",
    "projectId": "guid",
    "projectCode": "string",
    "projectName": "string",
    "taskBoardName": "string",
    "taskName": "string",
    "isDone": false,
    "dueDateTime": "2026-02-09T08:00:00Z",  // nullable
    "assignees": [
      {
        "userId": "guid",
        "userName": "string",
        "userProfilePictureUrl": "string"
      }
    ],
    "createdAt": "2026-02-09T00:00:00Z"
  }
]
```

### Get Active Projects
Returns active (favourite) projects for the current user.
```
GET /active-projects
```
**Response:** `ActiveProjectResponse[]`
```json
[
  {
    "id": "guid",
    "projectCode": "string",
    "projectName": "string",
    "clientName": "string",
    "projectProgress": 30.5,
    "currentProgress": "Dry Works",
    "projectImageUrl": "string"  // nullable
  }
]
```

---

## Standard Response Wrapper
All responses are wrapped in:
```json
{
  "result": <actual response data>
}
```

## Frontend Service
Frontend service file: `src/app/core/services/api/dashboard.service.ts`
Frontend models file: `src/app/core/models/dashboard/dashboard-model.ts`
