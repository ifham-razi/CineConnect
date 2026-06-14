# 🎬 CineConnect - Movie Community Management System

## Deliverable 3 - Complete System

A full-stack web application for movie enthusiasts to discover movies, share reviews, connect with friends, and organize watch parties.

---

## 📁 Project Structure

```
deliverable-3/
├── backend/                    # Node.js Express Server
│   ├── config/
│   │   └── db.js              # MySQL connection
│   ├── controllers/           # Business logic
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── movieController.js
│   │   ├── reviewController.js
│   │   ├── postController.js
│   │   ├── eventController.js
│   │   ├── friendController.js
│   │   ├── messageController.js
│   │   └── adminController.js
│   ├── routes/                # API endpoints
│   ├── middleware/
│   │   └── auth.js            # Authentication
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── frontend/                  # HTML/CSS/JS Frontend
│   ├── *.html                 # 21 HTML pages
│   ├── styles.css             # Styling
│   └── js/                    # JavaScript files
│       └── api.js             # API integration
│
├── database/                  # SQL Files
│   ├── schema.sql            # Tables + Sample Data
│   ├── views.sql             # Views for Reports
│   ├── procedures.sql        # Stored Procedures
│   ├── functions.sql         # User Functions
│   ├── triggers.sql          # Triggers
│   └── privileges.sql        # GRANT/REVOKE
│
└── README.md
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v8.0 or higher)
- npm

### Step 1: Setup Database

1. Open MySQL command line or MySQL Workbench
2. Run the SQL files in this order:

```sql
-- Run each file in order
source database/schema.sql;
source database/views.sql;
source database/procedures.sql;
source database/functions.sql;
source database/triggers.sql;
source database/privileges.sql;  -- Optional: for user roles
```

### Step 2: Configure Backend

1. Navigate to backend folder:
```bash
cd deliverable-3/backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `config/env.example`):
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=movie_community
DB_PORT=3306
PORT=3000
SESSION_SECRET=your_secret_key
```

### Step 3: Start the Server

```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

### Step 4: Access the Application

- **Frontend**: http://localhost:3000
- **API**: http://localhost:3000/api

---

## 🔑 Default Login Credentials

### Users (Sample)
| Email | Password |
|-------|----------|
| alice@email.com | pass123 |
| bob@email.com | pass123 |
| carol@email.com | pass123 |

### Admin
| Email | Password |
|-------|----------|
| admin1@movie.com | adminpass |
| admin2@movie.com | adminpass |

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | User registration |
| POST | /api/auth/login | User login |
| POST | /api/auth/logout | User logout |
| POST | /api/auth/admin/login | Admin login |
| GET | /api/auth/session | Check session |

### Movies
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/movies | Get all movies |
| GET | /api/movies/trending | Trending movies |
| GET | /api/movies/top-rated | Top rated movies |
| GET | /api/movies/:id | Get movie by ID |
| GET | /api/movies/search/:query | Search movies |

### Reviews
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/reviews | Recent reviews |
| POST | /api/reviews | Create review |
| PUT | /api/reviews/:id | Update review |
| DELETE | /api/reviews/:id | Delete review |

### Posts (Discussions)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/posts | Get posts |
| POST | /api/posts | Create post |
| POST | /api/posts/:id/like | Like post |
| POST | /api/posts/:id/comments | Add comment |

### Events (Watch Parties)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/events | Upcoming events |
| POST | /api/events | Create event |
| POST | /api/events/:id/join | Join event |
| DELETE | /api/events/:id/leave | Leave event |

### Friends
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/friends | Get friends |
| POST | /api/friends/request/:userId | Send request |
| PUT | /api/friends/request/:userId/accept | Accept request |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/messages/conversations | Get conversations |
| GET | /api/messages/conversation/:userId | Get messages |
| POST | /api/messages/send | Send message |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/dashboard/stats | Dashboard stats |
| GET | /api/admin/movies | Manage movies |
| POST | /api/admin/movies | Add movie |
| GET | /api/admin/users | Manage users |
| GET | /api/admin/reports/* | View reports |
| GET | /api/admin/audit-logs | Audit logs |

---

## 🗄️ Database Features

### Views
- `vw_top_movies_by_views` - Top 10 most watched
- `vw_top_movies_by_rating` - Top 10 highest rated
- `vw_most_active_users` - Most active users
- `vw_popular_forums` - Popular discussion forums
- `vw_upcoming_events` - Upcoming watch parties
- `vw_recent_reviews` - Recent reviews
- `vw_audit_log_summary` - Admin action logs

### Stored Procedures
- `sp_update_movie_rating` - Update average rating
- `sp_add_review` - Add review with validation
- `sp_update_watchlist` - Update watchlist status
- `sp_send_friend_request` - Send friend request
- `sp_create_event` - Create watch party
- `sp_join_event` - Join event with validation
- `sp_send_message` - Send message (friends only)
- `sp_get_recommendations` - Get movie recommendations
- `sp_get_friend_recommendations` - Friend-based recommendations

### Functions
- `fn_get_friend_count` - Get friend count
- `fn_are_friends` - Check friendship
- `fn_get_movie_genres` - Get movie genres
- `fn_user_activity_score` - Calculate activity score
- `fn_event_spots_available` - Check event capacity
- `fn_unread_messages` - Unread message count

### Triggers
- Auto-update movie rating on review changes
- Increment view count on watchlist completion
- Create notifications on interactions
- Prevent self-likes and self-friendships
- Validate friendship constraints

### User Roles
- `movie_admin` - Full access
- `movie_user` - Limited access (own data only)
- `movie_readonly` - Read-only for reporting

---

## 👥 Team Members
- 23i2647
- 23i2550
- 23i2551

---

## 📝 License
This project is for educational purposes - Database Systems Course Project.



