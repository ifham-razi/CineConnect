// API Integration for CineConnect

const API_BASE = '/api';

// Helper function for API calls
async function apiCall(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
    };
    
    const response = await fetch(url, { ...defaultOptions, ...options });
    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.message || 'API request failed');
    }
    
    return data;
}

// Auth API
const Auth = {
    async register(name, email, password) {
        return apiCall('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password })
        });
    },
    
    async login(email, password) {
        return apiCall('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
    },
    
    async logout() {
        return apiCall('/auth/logout', { method: 'POST' });
    },
    
    async adminLogin(email, password) {
        return apiCall('/auth/admin/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
    },
    
    async adminLogout() {
        return apiCall('/auth/admin/logout', { method: 'POST' });
    },
    
    async checkSession() {
        return apiCall('/auth/session');
    },
    
    async checkAdminSession() {
        return apiCall('/auth/admin/session');
    }
};

// User API
const User = {
    async getProfile(userId = null) {
        if (userId) {
            return apiCall(`/users/${userId}`);
        }
        return apiCall('/users/profile');
    },
    
    async getById(userId) {
        return apiCall(`/users/${userId}`);
    },
    
    async updateProfile(userId, data) {
        return apiCall(`/users/${userId}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },
    
    async getStats(userId) {
        return apiCall(`/users/${userId}/stats`);
    },
    
    async getWatchlist(userId, status = null) {
        const query = status ? `?status=${status}` : '';
        return apiCall(`/users/${userId}/watchlist${query}`);
    },
    
    async addToWatchlist(movieId, status = 'to-watch') {
        return apiCall('/users/watchlist', {
            method: 'POST',
            body: JSON.stringify({ movie_id: movieId, status })
        });
    },
    
    async updateWatchlistStatus(movieId, status) {
        return apiCall(`/users/watchlist/${movieId}`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });
    },
    
    async removeFromWatchlist(movieId) {
        return apiCall(`/users/watchlist/${movieId}`, { method: 'DELETE' });
    },
    
    async getNotifications() {
        return apiCall('/users/notifications/all');
    },
    
    async markNotificationSeen(notificationId) {
        return apiCall(`/users/notifications/${notificationId}/seen`, { method: 'PUT' });
    },
    
    async markAllNotificationsSeen() {
        return apiCall('/users/notifications/mark-all-seen', { method: 'PUT' });
    },
    
    async markAllNotificationsRead() {
        return this.markAllNotificationsSeen();
    },
    
    async getRecommendations(userId) {
        return apiCall(`/users/${userId}/recommendations`);
    },
    
    async search(query) {
        return apiCall(`/users/search/${encodeURIComponent(query)}`);
    }
};

// Movie API
const Movie = {
    async getAll(params = {}) {
        const query = new URLSearchParams(params).toString();
        return apiCall(`/movies${query ? '?' + query : ''}`);
    },
    
    async getTrending() {
        return apiCall('/movies/trending');
    },
    
    async getTopRated() {
        return apiCall('/movies/top-rated');
    },
    
    async getById(movieId) {
        return apiCall(`/movies/${movieId}`);
    },
    
    async getByGenre(genreId) {
        return apiCall(`/movies/genre/${genreId}`);
    },
    
    async getAllGenres() {
        return apiCall('/movies/meta/genres');
    },
    
    async search(query) {
        return apiCall(`/movies/search/${encodeURIComponent(query)}`);
    },
    
    async getReviews(movieId) {
        return apiCall(`/movies/${movieId}/reviews`);
    },
    
    async getPosts(movieId) {
        return apiCall(`/movies/${movieId}/posts`);
    },
    
    async getEvents(movieId) {
        return apiCall(`/movies/${movieId}/events`);
    }
};

// Review API
const Review = {
    async getRecent() {
        return apiCall('/reviews');
    },
    
    async getById(reviewId) {
        return apiCall(`/reviews/${reviewId}`);
    },
    
    async create(movieId, data) {
        return apiCall('/reviews', {
            method: 'POST',
            body: JSON.stringify({ movie_id: movieId, rating: data.rating, review_text: data.review_text })
        });
    },
    
    async update(reviewId, rating, reviewText) {
        return apiCall(`/reviews/${reviewId}`, {
            method: 'PUT',
            body: JSON.stringify({ rating, review_text: reviewText })
        });
    },
    
    async delete(reviewId) {
        return apiCall(`/reviews/${reviewId}`, { method: 'DELETE' });
    },
    
    async getUserReviews(userId) {
        return apiCall(`/reviews/user/${userId}`);
    },
    
    async canReview(movieId) {
        return apiCall(`/reviews/can-review/${movieId}`);
    }
};

// Post API
const Post = {
    async getRecent(movieId = null) {
        const query = movieId ? `?movie_id=${movieId}` : '';
        return apiCall(`/posts${query}`);
    },
    
    async getById(postId) {
        return apiCall(`/posts/${postId}`);
    },
    
    async create(data) {
        return apiCall('/posts', {
            method: 'POST',
            body: JSON.stringify({ movie_id: data.movie_id, content: data.content })
        });
    },
    
    async update(postId, content) {
        return apiCall(`/posts/${postId}`, {
            method: 'PUT',
            body: JSON.stringify({ content })
        });
    },
    
    async delete(postId) {
        return apiCall(`/posts/${postId}`, { method: 'DELETE' });
    },
    
    async getComments(postId) {
        return apiCall(`/posts/${postId}/comments`);
    },
    
    async addComment(postId, content) {
        return apiCall(`/posts/${postId}/comments`, {
            method: 'POST',
            body: JSON.stringify({ content })
        });
    },
    
    async comment(postId, content) {
        return this.addComment(postId, content);
    },
    
    async deleteComment(commentId) {
        return apiCall(`/posts/comments/${commentId}`, { method: 'DELETE' });
    },
    
    async like(postId) {
        return apiCall(`/posts/${postId}/like`, { method: 'POST' });
    },
    
    async unlike(postId) {
        return apiCall(`/posts/${postId}/like`, { method: 'DELETE' });
    },
    
    async getUserPosts(userId) {
        return apiCall(`/posts/user/${userId}`);
    }
};

// Event API (renamed to avoid conflict with browser's Event class)
const EventAPI = {
    async getUpcoming() {
        return apiCall('/events');
    },
    
    async getById(eventId) {
        return apiCall(`/events/${eventId}`);
    },
    
    async create(data) {
        return apiCall('/events', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },
    
    async update(eventId, data) {
        return apiCall(`/events/${eventId}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },
    
    async delete(eventId) {
        return apiCall(`/events/${eventId}`, { method: 'DELETE' });
    },
    
    async join(eventId) {
        return apiCall(`/events/${eventId}/join`, { method: 'POST' });
    },
    
    async leave(eventId) {
        return apiCall(`/events/${eventId}/leave`, { method: 'DELETE' });
    },
    
    async getParticipants(eventId) {
        return apiCall(`/events/${eventId}/participants`);
    },
    
    async getUserHosting(userId) {
        return apiCall(`/events/user/${userId}/hosting`);
    },
    
    async getUserAttending(userId) {
        return apiCall(`/events/user/${userId}/attending`);
    },
    
    async complete(eventId) {
        return apiCall(`/events/${eventId}/complete`, { method: 'POST' });
    },
    
    async getPastEvents() {
        return apiCall('/events/history/all');
    },
    
    async getUserEventHistory(userId) {
        return apiCall(`/events/history/user/${userId}`);
    }
};

// Friend API
const Friend = {
    async getAll() {
        return apiCall('/friends');
    },
    
    async getPendingRequests() {
        return apiCall('/friends/requests/pending');
    },
    
    async getSentRequests() {
        return apiCall('/friends/requests/sent');
    },
    
    async sendRequest(userId) {
        return apiCall(`/friends/request/${userId}`, { method: 'POST' });
    },
    
    async acceptRequest(userId) {
        return apiCall(`/friends/request/${userId}/accept`, { method: 'PUT' });
    },
    
    async declineRequest(userId) {
        return apiCall(`/friends/request/${userId}/decline`, { method: 'PUT' });
    },
    
    async cancelRequest(userId) {
        return apiCall(`/friends/request/${userId}`, { method: 'DELETE' });
    },
    
    async remove(friendId) {
        return apiCall(`/friends/${friendId}`, { method: 'DELETE' });
    },
    
    async checkStatus(userId) {
        return apiCall(`/friends/status/${userId}`);
    },
    
    async getRecommendations() {
        return apiCall('/friends/recommendations');
    }
};

// Message API
const Message = {
    async getConversations() {
        return apiCall('/messages/conversations');
    },
    
    async getConversation(userId) {
        return apiCall(`/messages/conversation/${parseInt(userId)}`);
    },
    
    async send(receiverId, content) {
        // Ensure receiver_id is an integer
        const receiver = parseInt(receiverId);
        console.log('API.Message.send - receiver_id:', receiver, 'content:', content);
        return apiCall('/messages/send', {
            method: 'POST',
            body: JSON.stringify({ receiver_id: receiver, content: content })
        });
    },
    
    async markAsRead(messageId) {
        return apiCall(`/messages/${messageId}/read`, { method: 'PUT' });
    },
    
    async markAllAsRead(userId) {
        return apiCall(`/messages/conversation/${userId}/read-all`, { method: 'PUT' });
    },
    
    async getUnreadCount() {
        return apiCall('/messages/unread/count');
    },
    
    async delete(messageId) {
        return apiCall(`/messages/${messageId}`, { method: 'DELETE' });
    }
};

// Admin API
const Admin = {
    async getDashboardStats() {
        return apiCall('/admin/dashboard/stats');
    },
    
    async getRecentActivity() {
        return apiCall('/admin/dashboard/recent-activity');
    },
    
    async getMovies(page = 1) {
        return apiCall(`/admin/movies?page=${page}`);
    },
    
    async addMovie(data) {
        return apiCall('/admin/movies', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },
    
    async updateMovie(movieId, data) {
        return apiCall(`/admin/movies/${movieId}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },
    
    async deleteMovie(movieId) {
        return apiCall(`/admin/movies/${movieId}`, { method: 'DELETE' });
    },
    
    async getGenres() {
        return apiCall('/admin/genres');
    },
    
    async addGenre(genreName) {
        return apiCall('/admin/genres', {
            method: 'POST',
            body: JSON.stringify({ genre_name: genreName })
        });
    },
    
    async deleteGenre(genreId) {
        return apiCall(`/admin/genres/${genreId}`, { method: 'DELETE' });
    },
    
    async getUsers(page = 1) {
        return apiCall(`/admin/users?page=${page}`);
    },
    
    async getUserDetails(userId) {
        return apiCall(`/admin/users/${userId}`);
    },
    
    async deleteUser(userId) {
        return apiCall(`/admin/users/${userId}`, { method: 'DELETE' });
    },
    
    async getFlaggedPosts() {
        return apiCall('/admin/moderation/posts');
    },
    
    async deletePost(postId) {
        return apiCall(`/admin/moderation/posts/${postId}`, { method: 'DELETE' });
    },
    
    async getFlaggedReviews() {
        return apiCall('/admin/moderation/reviews');
    },
    
    async deleteReview(reviewId) {
        return apiCall(`/admin/moderation/reviews/${reviewId}`, { method: 'DELETE' });
    },
    
    async deleteComment(commentId) {
        return apiCall(`/admin/moderation/comments/${commentId}`, { method: 'DELETE' });
    },
    
    async getRestrictedWords() {
        return apiCall('/admin/restricted-words');
    },
    
    async addRestrictedWord(word) {
        return apiCall('/admin/restricted-words', {
            method: 'POST',
            body: JSON.stringify({ word })
        });
    },
    
    async deleteRestrictedWord(wordId) {
        return apiCall(`/admin/restricted-words/${wordId}`, { method: 'DELETE' });
    },
    
    async getTopMoviesReport() {
        return apiCall('/admin/reports/top-movies');
    },
    
    async getActiveUsersReport() {
        return apiCall('/admin/reports/active-users');
    },
    
    async getPopularForumsReport() {
        return apiCall('/admin/reports/popular-forums');
    },
    
    async getAuditLogs(params = {}) {
        const query = new URLSearchParams(params).toString();
        return apiCall(`/admin/audit-logs${query ? '?' + query : ''}`);
    }
};

// Utility functions
function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.style.cssText = 'position: fixed; top: 100px; right: 20px; z-index: 9999; padding: 1rem 2rem; border-radius: 8px; animation: fadeInUp 0.3s ease;';
    alertDiv.textContent = message;
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.style.opacity = '0';
        setTimeout(() => alertDiv.remove(), 300);
    }, 3000);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function timeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
    return formatDate(dateString);
}

// Session check functions
async function checkAuth() {
    try {
        const result = await Auth.checkSession();
        if (result.isLoggedIn) {
            return result.user;
        }
        return null;
    } catch (error) {
        return null;
    }
}

async function checkAdminAuth() {
    try {
        const result = await Auth.checkAdminSession();
        if (result.isLoggedIn) {
            return result.admin;
        }
        return null;
    } catch (error) {
        return null;
    }
}

async function requireAuth() {
    const user = await checkAuth();
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }
    return user;
}

async function requireAdminAuth() {
    const admin = await checkAdminAuth();
    if (!admin) {
        window.location.href = 'admin-login.html';
        return null;
    }
    return admin;
}

// Export API object
window.API = {
    Auth,
    User,
    Movie,
    Review,
    Post,
    Event: EventAPI,
    Friend,
    Message,
    Admin,
    checkAuth,
    checkAdminAuth,
    requireAuth,
    requireAdminAuth,
    showAlert,
    formatDate,
    timeAgo
};

console.log('CineConnect API loaded');
