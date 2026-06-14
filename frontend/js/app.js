// Main Application Script for CineConnect

document.addEventListener('DOMContentLoaded', async () => {
    await updateNavigation();
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    initPage(currentPage);
});

// Update navbar based on login status
async function updateNavigation() {
    const user = await API.checkAuth();
    const navAuth = document.querySelector('.nav-auth');
    
    if (navAuth) {
        if (user) {
            navAuth.innerHTML = `
                <span class="nav-user">Welcome, ${user.name}</span>
                <a href="user-dashboard.html" class="nav-link">Dashboard</a>
                <a href="#" onclick="handleLogout()" class="btn btn-secondary">Logout</a>
            `;
        } else {
            navAuth.innerHTML = `
                <a href="login.html" class="btn btn-secondary">Login</a>
                <a href="register.html" class="btn btn-primary">Sign Up</a>
            `;
        }
    }
}

async function handleLogout() {
    try {
        await API.Auth.logout();
        API.showAlert('Logged out successfully', 'success');
        window.location.href = 'index.html';
    } catch (error) {
        API.showAlert('Logout failed', 'error');
    }
}

// Page initializer mapping
function initPage(pageName) {
    const initializers = {
        'index.html': initHomePage,
        'login.html': initLoginPage,
        'register.html': initRegisterPage,
        'movies.html': initMoviesPage,
        'movie-detail.html': initMovieDetailPage,
        'user-dashboard.html': initDashboardPage,
        'watchlist.html': initWatchlistPage,
        'profile.html': initProfilePage,
        'events.html': initEventsPage,
        'event-create.html': initEventCreatePage,
        'community.html': initCommunityPage,
        'friends.html': initFriendsPage,
        'messages.html': initMessagesPage,
        'notifications.html': initNotificationsPage,
        'write-review.html': initWriteReviewPage,
        'admin-login.html': initAdminLoginPage,
        'admin-dashboard.html': initAdminDashboardPage,
        'admin-movies.html': initAdminMoviesPage,
        'admin-users.html': initAdminUsersPage,
        'admin-reports.html': initAdminReportsPage
    };
    
    const init = initializers[pageName];
    if (init) init();
}

// Home page
async function initHomePage() {
    try {
        // Load trending movies
        const trendingContainer = document.querySelector('.trending-movies.movie-grid');
        if (trendingContainer) {
            try {
                const { movies } = await API.Movie.getTrending();
                if (movies && movies.length > 0) {
                    trendingContainer.innerHTML = movies.slice(0, 5).map(movie => createMovieCard(movie)).join('');
                } else {
                    trendingContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">No movies available yet.</p>';
                }
            } catch (e) {
                trendingContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">Unable to load movies.</p>';
            }
        }
        
        // Load community posts
        const postsContainer = document.querySelector('.posts-grid');
        if (postsContainer) {
            try {
                const { posts } = await API.Post.getRecent();
                if (posts && posts.length > 0) {
                    postsContainer.innerHTML = posts.slice(0, 3).map(post => createHomePostCard(post)).join('');
                } else {
                    postsContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">No community posts yet.</p>';
                }
            } catch (e) {
                postsContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">Unable to load posts.</p>';
            }
        }
    } catch (error) {
        console.error('Error loading home page:', error);
    }
}

function createHomePostCard(post) {
    return `
        <div class="post-card">
            <div class="post-header">
                <img src="https://i.pravatar.cc/150?u=${post.user_id}" alt="${post.author_name}" class="post-avatar">
                <div class="post-user-info">
                    <div class="post-username">${post.author_name}</div>
                    <div class="post-time">${API.timeAgo(post.created_at)}</div>
                </div>
            </div>
            <div class="post-content">${post.content}</div>
            <div class="post-actions">
                <button class="action-btn">❤️ ${post.like_count || 0} Likes</button>
                <button class="action-btn">💬 ${post.comment_count || 0} Comments</button>
            </div>
        </div>
    `;
}

// Login page
function initLoginPage() {
    const form = document.querySelector('.auth-form');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = form.querySelector('input[type="email"]').value;
            const password = form.querySelector('input[type="password"]').value;
            
            try {
                // First logout any existing session to clear old user data
                try {
                    await API.Auth.logout();
                } catch (e) {
                    // Ignore if no session exists
                }
                
                // Now login
                const result = await API.Auth.login(email, password);
                console.log('Login successful:', result.user);
                API.showAlert('Login successful!', 'success');
                
                // Force a fresh page load to ensure session is properly initialized
                setTimeout(() => {
                    window.location.replace('user-dashboard.html');
                }, 1000);
            } catch (error) {
                API.showAlert(error.message, 'error');
            }
        });
    }
}

// Register page
function initRegisterPage() {
    const form = document.querySelector('.auth-form');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = form.querySelector('input[type="text"]').value;
            const email = form.querySelector('input[type="email"]').value;
            const password = form.querySelectorAll('input[type="password"]')[0].value;
            const confirmPassword = form.querySelectorAll('input[type="password"]')[1].value;
            
            if (password !== confirmPassword) {
                API.showAlert('Passwords do not match', 'error');
                return;
            }
            
            try {
                // First logout any existing session to clear old user data
                try {
                    await API.Auth.logout();
                } catch (e) {
                    // Ignore if no session exists
                }
                
                // Now register the new user
                const result = await API.Auth.register(name, email, password);
                console.log('Registration successful:', result.user);
                API.showAlert('Registration successful!', 'success');
                
                // Force a fresh page load to ensure session is properly initialized
                setTimeout(() => {
                    window.location.replace('user-dashboard.html');
                }, 1000);
            } catch (error) {
                API.showAlert(error.message, 'error');
            }
        });
    }
}

// Movies page
async function initMoviesPage() {
    const movieGrid = document.querySelector('.movie-grid');
    const searchInput = document.querySelector('.search-bar input');
    const genreSelect = document.querySelector('.filter-group select');
    const sortSelect = document.querySelectorAll('.filter-group select')[2];
    
    if (genreSelect) {
        try {
            const { genres } = await API.Movie.getAllGenres();
            genreSelect.innerHTML = '<option value="">All Genres</option>' +
                genres.map(g => `<option value="${g.genre_id}">${g.genre_name}</option>`).join('');
        } catch (error) {
            console.error('Error loading genres:', error);
        }
    }
    
    await loadMovies();
    
    if (searchInput) {
        let timeout;
        searchInput.addEventListener('input', () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => loadMovies(searchInput.value), 500);
        });
    }
    
    if (genreSelect) genreSelect.addEventListener('change', () => loadMovies());
    if (sortSelect) sortSelect.addEventListener('change', () => loadMovies());
    
    async function loadMovies(search = '') {
        try {
            let movies;
            if (search) {
                const result = await API.Movie.search(search);
                movies = result.movies;
            } else {
                const params = {};
                if (genreSelect?.value) params.genre = genreSelect.value;
                if (sortSelect?.value) params.sort = sortSelect.value;
                const result = await API.Movie.getAll(params);
                movies = result.movies;
            }
            
            if (movieGrid) {
                movieGrid.innerHTML = movies.map(movie => createMovieCard(movie)).join('');
            }
        } catch (error) {
            console.error('Error loading movies:', error);
        }
    }
}

// Movie detail page
async function initMovieDetailPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const movieId = urlParams.get('id') || 1;
    const user = await API.checkAuth();
    
    try {
        const { movie } = await API.Movie.getById(movieId);
        
        const posterImg = document.querySelector('.main-content img');
        if (posterImg) {
            posterImg.src = movie.poster_url || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400&h=600';
            posterImg.alt = movie.title;
        }
        
        const titleEl = document.querySelector('.main-content h1');
        if (titleEl) titleEl.textContent = movie.title;
        
        document.title = `${movie.title} - CineConnect`;
        
        const metaEl = document.querySelector('.movie-meta');
        if (metaEl) {
            const yearEl = metaEl.querySelector('.movie-year');
            const ratingEl = metaEl.querySelector('.movie-rating');
            if (yearEl) yearEl.textContent = movie.release_year;
            if (ratingEl) ratingEl.innerHTML = `⭐ ${movie.average_rating}/10`;
        }
        
        const genresEl = document.querySelector('.movie-genres');
        if (genresEl && movie.genres) {
            const genreArray = movie.genres.split(', ');
            genresEl.innerHTML = genreArray.map(g => `<span class="genre-tag">${g}</span>`).join('');
        }
        
        const container = document.querySelector('.main-content .container');
        if (container) {
            const synopsisEl = container.querySelector('p[style]');
            if (synopsisEl && movie.synopsis) synopsisEl.textContent = movie.synopsis;
        }
        
        // Setup action buttons
        const addToWatchlistBtn = document.querySelector('.add-to-watchlist');
        if (addToWatchlistBtn) {
            addToWatchlistBtn.addEventListener('click', async () => {
                if (!user) {
                    API.showAlert('Please login to add to watchlist', 'error');
                    window.location.href = 'login.html';
                    return;
                }
                try {
                    await API.User.addToWatchlist(movieId);
                    API.showAlert('Added to watchlist!', 'success');
                    addToWatchlistBtn.textContent = '✓ In Watchlist';
                    addToWatchlistBtn.disabled = true;
                } catch (error) {
                    API.showAlert(error.message, 'error');
                }
            });
        }
        
        const markWatchedBtn = document.querySelector('.mark-watched');
        if (markWatchedBtn) {
            markWatchedBtn.addEventListener('click', async () => {
                if (!user) {
                    API.showAlert('Please login first', 'error');
                    window.location.href = 'login.html';
                    return;
                }
                try {
                    await API.User.addToWatchlist(movieId, 'completed');
                    API.showAlert('Marked as watched!', 'success');
                    markWatchedBtn.textContent = '✓ Watched';
                    markWatchedBtn.disabled = true;
                } catch (error) {
                    API.showAlert(error.message, 'error');
                }
            });
        }
        
        const writeReviewBtn = document.querySelector('.write-review-btn');
        if (writeReviewBtn) {
            writeReviewBtn.href = `write-review.html?id=${movieId}`;
        }
        
        // Load reviews
        const { reviews } = await API.Movie.getReviews(movieId);
        const reviewsContainer = document.querySelector('.reviews-container, .reviews-section');
        if (reviewsContainer && reviews) {
            reviewsContainer.innerHTML = reviews.length > 0
                ? reviews.map(r => createReviewCard(r)).join('')
                : '<p>No reviews yet. Be the first to review!</p>';
        }
        
        // Load posts/discussions
        const { posts } = await API.Movie.getPosts(movieId);
        const postsContainer = document.querySelector('.discussions-container, .posts-section');
        if (postsContainer && posts) {
            postsContainer.innerHTML = posts.length > 0
                ? posts.map(p => createPostCard(p)).join('')
                : '<p>No discussions yet. Start one!</p>';
        }
        
        // Load events
        const { events } = await API.Movie.getEvents(movieId);
        const eventsContainer = document.querySelector('.events-container, .events-section');
        if (eventsContainer && events) {
            eventsContainer.innerHTML = events.length > 0
                ? events.map(e => createEventCard(e, user)).join('')
                : '<p>No upcoming events for this movie.</p>';
        }
        
        setupTabs();
        console.log('Movie detail page loaded:', movie.title);
        
    } catch (error) {
        console.error('Error loading movie:', error);
    }
}

// Dashboard page
async function initDashboardPage() {
    const user = await API.requireAuth();
    if (!user) return;
    
    const welcomeMsg = document.querySelector('.welcome-message h2');
    if (welcomeMsg) welcomeMsg.textContent = `Welcome back, ${user.name}!`;
    
    try {
        const { stats } = await API.User.getStats(user.user_id);
        const statCards = document.querySelectorAll('.stat-number');
        if (statCards.length >= 4) {
            statCards[0].textContent = stats.movies_watched || 0;
            statCards[1].textContent = stats.reviews_written || 0;
            statCards[2].textContent = stats.friend_count || 0;
            statCards[3].textContent = stats.events_hosted || 0;
        }
        
        const { recommendations } = await API.User.getRecommendations(user.user_id);
        const recContainer = document.querySelector('.recommendations .movie-grid');
        if (recContainer) {
            recContainer.innerHTML = recommendations.slice(0, 4).map(m => createMovieCard(m)).join('');
        }
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

// Watchlist page
async function initWatchlistPage() {
    const user = await API.requireAuth();
    if (!user) return;
    
    const tabs = document.querySelectorAll('.tab');
    await loadWatchlist();
    
    tabs.forEach(tab => {
        tab.addEventListener('click', async () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const text = tab.textContent.toLowerCase();
            let status = null;
            if (text.includes('to watch')) status = 'to-watch';
            else if (text.includes('watching')) status = 'watching';
            else if (text.includes('completed')) status = 'completed';
            await loadWatchlist(status);
        });
    });
    
    async function loadWatchlist(status = null) {
        try {
            const { watchlist } = await API.User.getWatchlist(user.user_id, status);
            const grid = document.querySelector('.tab-content .grid');
            
            // Update tab counts
            const allCount = watchlist.length;
            tabs.forEach(tab => {
                const text = tab.textContent.toLowerCase();
                if (text.includes('all')) {
                    tab.textContent = `All (${allCount})`;
                }
            });
            
            if (grid) {
                grid.innerHTML = watchlist.length > 0
                    ? watchlist.map(w => createWatchlistPageCard(w)).join('')
                    : '<p class="text-center" style="grid-column: 1/-1;">No movies in this category.</p>';
                    
                // Setup remove buttons
                grid.querySelectorAll('.remove-btn').forEach(btn => {
                    btn.addEventListener('click', async () => {
                        const movieId = btn.dataset.movieId;
                        try {
                            await API.User.removeFromWatchlist(movieId);
                            API.showAlert('Removed from watchlist', 'success');
                            loadWatchlist(status);
                        } catch (error) {
                            API.showAlert(error.message, 'error');
                        }
                    });
                });
                
                // Setup status buttons
                grid.querySelectorAll('.status-btn').forEach(btn => {
                    btn.addEventListener('click', async () => {
                        const movieId = btn.dataset.movieId;
                        const newStatus = btn.dataset.status;
                        try {
                            await API.User.updateWatchlistStatus(movieId, newStatus);
                            API.showAlert('Status updated', 'success');
                            loadWatchlist(status);
                        } catch (error) {
                            API.showAlert(error.message, 'error');
                        }
                    });
                });
            }
        } catch (error) {
            console.error('Error loading watchlist:', error);
        }
    }
}

function createWatchlistPageCard(item) {
    const statusClass = item.status === 'completed' ? 'success' : item.status === 'watching' ? 'warning' : 'info';
    const statusLabel = item.status === 'to-watch' ? 'To Watch' : item.status.charAt(0).toUpperCase() + item.status.slice(1);
    
    return `
        <div class="movie-card">
            <img src="${item.poster_url || 'https://via.placeholder.com/300x450?text=' + encodeURIComponent(item.title)}" alt="${item.title}" class="movie-poster">
            <div class="movie-info">
                <h3 class="movie-title">${item.title}</h3>
                <div class="movie-meta">
                    <span class="movie-year">${item.release_year || ''}</span>
                    <div class="movie-rating">⭐ ${item.average_rating || 0}</div>
                </div>
                <span class="badge badge-${statusClass}">${statusLabel}</span>
            </div>
            <div class="movie-actions">
                <a href="movie-detail.html?id=${item.movie_id}" class="btn btn-primary btn-sm w-100">View Details</a>
                ${item.status === 'to-watch' ? 
                    `<button class="btn btn-success btn-sm w-100 status-btn" data-movie-id="${item.movie_id}" data-status="watching">Start Watching</button>` :
                    item.status === 'watching' ?
                    `<button class="btn btn-success btn-sm w-100 status-btn" data-movie-id="${item.movie_id}" data-status="completed">Mark Complete</button>` :
                    ''}
                <button class="btn btn-secondary btn-sm w-100 remove-btn" data-movie-id="${item.movie_id}">Remove</button>
            </div>
        </div>
    `;
}

// Events page
async function initEventsPage() {
    const user = await API.checkAuth();
    
    try {
        // Load upcoming events
        const eventsResult = await API.Event.getUpcoming().catch(() => ({ events: [] }));
        const events = eventsResult.events || [];
        
        const eventsGrid = document.querySelector('.events-grid');
        if (eventsGrid) {
            eventsGrid.innerHTML = events.length > 0
                ? events.map(e => createEventsPageCard(e, user)).join('')
                : '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">No upcoming events. Be the first to create one!</p>';
            setupEventButtons(eventsGrid, user);
        }
        
        // Load my events if user is logged in
        if (user) {
            // Load hosting events
            const hostingResult = await API.Event.getUserHosting(user.user_id).catch(() => ({ events: [] }));
            const hostingGrid = document.querySelector('.hosting-grid');
            if (hostingGrid) {
                const hosting = hostingResult.events || [];
                hostingGrid.innerHTML = hosting.length > 0
                    ? hosting.map(e => createHostingEventCard(e)).join('')
                    : '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">You haven\'t hosted any events yet.</p>';
            }
            
            // Load attending events
            const attendingResult = await API.Event.getUserAttending(user.user_id).catch(() => ({ events: [] }));
            const attendingGrid = document.querySelector('.attending-grid');
            if (attendingGrid) {
                const attending = attendingResult.events || [];
                attendingGrid.innerHTML = attending.length > 0
                    ? attending.map(e => createAttendingEventCard(e)).join('')
                    : '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">You haven\'t joined any events yet.</p>';
                setupLeaveButtons(attendingGrid);
            }
            
            // Load past events
            const pastResult = await API.Event.getPastEvents().catch(() => ({ events: [] }));
            const pastGrid = document.querySelector('.past-grid');
            if (pastGrid) {
                const past = pastResult.events || [];
                pastGrid.innerHTML = past.length > 0
                    ? past.map(e => createPastEventCard(e)).join('')
                    : '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">No past events yet.</p>';
            }
        }
        
        // Setup create event button
        const createBtn = document.querySelector('.section-header .btn-primary');
        if (createBtn) {
            createBtn.addEventListener('click', (e) => {
                if (!user) {
                    e.preventDefault();
                    API.showAlert('Please login to create events', 'error');
                    window.location.href = 'login.html';
                }
            });
        }
        
        setupTabs();
    } catch (error) {
        console.error('Error loading events:', error);
    }
}

function setupEventButtons(container, user) {
    container.querySelectorAll('.join-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            if (!user) {
                API.showAlert('Please login to join events', 'error');
                window.location.href = 'login.html';
                return;
            }
            try {
                await API.Event.join(btn.dataset.eventId);
                API.showAlert('Successfully joined event!', 'success');
                location.reload();
            } catch (error) {
                API.showAlert(error.message, 'error');
            }
        });
    });
}

function setupLeaveButtons(container) {
    container.querySelectorAll('.leave-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            try {
                await API.Event.leave(btn.dataset.eventId);
                API.showAlert('Left the event', 'success');
                location.reload();
            } catch (error) {
                API.showAlert(error.message, 'error');
            }
        });
    });
}

function createHostingEventCard(event) {
    const eventDate = new Date(event.scheduled_time);
    const capacity = event.capacity || event.max_participants || 10;
    return `
        <div class="event-card" style="background: var(--secondary-color); padding: 1.5rem; border-radius: var(--radius-lg);">
            <h3 style="margin-bottom: 0.5rem;">${event.event_title || event.title}</h3>
            <p style="color: var(--primary-color);">🎬 ${event.movie_title}</p>
            <p>📅 ${eventDate.toLocaleDateString()} at ${eventDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
            <p>👥 ${event.participant_count || 0}/${capacity} participants</p>
            <div style="display: flex; gap: 0.5rem; margin-top: 1rem;">
                <button class="btn btn-outline btn-sm" style="flex: 1;">Edit</button>
                <button class="btn btn-secondary btn-sm" style="flex: 1;">Cancel</button>
            </div>
        </div>
    `;
}

function createAttendingEventCard(event) {
    const eventDate = new Date(event.scheduled_time);
    return `
        <div class="event-card" style="background: var(--secondary-color); padding: 1.5rem; border-radius: var(--radius-lg);">
            <h3 style="margin-bottom: 0.5rem;">${event.event_title || event.title}</h3>
            <p style="color: var(--primary-color);">🎬 ${event.movie_title}</p>
            <p>👤 Hosted by ${event.host_name}</p>
            <p>📅 ${eventDate.toLocaleDateString()} at ${eventDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
            <button class="btn btn-secondary btn-sm w-100 leave-btn" data-event-id="${event.event_id}" style="margin-top: 1rem;">Leave Event</button>
        </div>
    `;
}

function createPastEventCard(event) {
    const eventDate = new Date(event.scheduled_time);
    return `
        <div class="event-card" style="background: var(--secondary-color); padding: 1.5rem; border-radius: var(--radius-lg); opacity: 0.8;">
            <h3 style="margin-bottom: 0.5rem;">${event.event_title || event.title}</h3>
            <p style="color: var(--primary-color);">🎬 ${event.movie_title}</p>
            <p>👤 Hosted by ${event.host_name}</p>
            <p>📅 ${eventDate.toLocaleDateString()}</p>
            <span class="badge badge-secondary" style="margin-top: 0.5rem;">Completed</span>
        </div>
    `;
}

function createEventsPageCard(event, user) {
    const capacity = event.capacity || event.max_participants || 10;
    const spotsAvailable = capacity - (event.participant_count || 0);
    const isHost = user && event.host_id === user.user_id;
    const eventDate = new Date(event.scheduled_time);
    const dateStr = eventDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const timeStr = eventDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    
    return `
        <div class="event-card" style="background: var(--secondary-color); padding: 1.5rem; border-radius: var(--radius-lg);">
            <img src="${event.movie_poster || 'https://via.placeholder.com/300x200?text=Event'}" alt="${event.movie_title}" style="width: 100%; height: 150px; object-fit: cover; border-radius: var(--radius-md); margin-bottom: 1rem;">
            <h3 style="margin-bottom: 0.5rem;">${event.event_title || event.title}</h3>
            <p style="color: var(--primary-color); font-weight: 600; margin-bottom: 0.5rem;">🎬 ${event.movie_title}</p>
            <p style="color: var(--text-secondary); margin-bottom: 0.5rem;">👤 Hosted by ${event.host_name}</p>
            <p style="margin-bottom: 0.5rem;">📅 ${dateStr} at ${timeStr}</p>
            <p style="margin-bottom: 1rem;">👥 ${spotsAvailable} spots available</p>
            ${isHost ? 
                `<span class="badge badge-primary">You're hosting</span>` :
                user ? 
                    `<button class="btn btn-primary btn-sm w-100 join-btn" data-event-id="${event.event_id}">Join Event</button>` :
                    `<a href="login.html" class="btn btn-primary btn-sm w-100">Login to Join</a>`
            }
        </div>
    `;
}

// Community page
async function initCommunityPage() {
    console.log('Initializing community page...');
    const user = await API.checkAuth();
    console.log('User:', user);
    
    try {
        // Load movies for filter
        const movieFilter = document.querySelector('.filter-bar .filter-select');
        if (movieFilter) {
            const { movies } = await API.Movie.getAll();
            movieFilter.innerHTML = '<option value="">All Movies</option>' +
                movies.map(m => `<option value="${m.movie_id}">${m.title}</option>`).join('');
        }
        
        // Load posts
        await loadCommunityPosts();
        
        // Setup create post button - use ID selector for reliability
        const createBtn = document.getElementById('create-post-btn') || document.querySelector('.section-header .btn-primary');
        console.log('Create button found:', createBtn);
        
        if (createBtn) {
            createBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Create post button clicked!');
                if (!user) {
                    API.showAlert('Please login to create a post', 'error');
                    window.location.href = 'login.html';
                    return;
                }
                showCreatePostModal();
            });
        } else {
            console.error('Create post button not found!');
        }
        
        // Setup filter change
        if (movieFilter) {
            movieFilter.addEventListener('change', () => loadCommunityPosts(movieFilter.value));
        }
    } catch (error) {
        console.error('Error loading community:', error);
    }
    
    async function loadCommunityPosts(movieId = null) {
        try {
            let posts;
            if (movieId) {
                const result = await API.Movie.getPosts(movieId);
                posts = result.posts;
            } else {
                const result = await API.Post.getRecent();
                posts = result.posts;
            }
            
            const section = document.querySelector('.section');
            if (section) {
                const pagination = section.querySelector('.pagination');
                section.innerHTML = posts.length > 0
                    ? posts.map(p => createCommunityPostCard(p, user)).join('')
                    : '<p class="text-center">No posts yet. Be the first to share!</p>';
                if (pagination) section.appendChild(pagination);
                
                // Setup like buttons
                document.querySelectorAll('.like-btn').forEach(btn => {
                    btn.addEventListener('click', async () => {
                        if (!user) {
                            API.showAlert('Please login to like posts', 'error');
                            return;
                        }
                        const postId = btn.dataset.postId;
                        try {
                            await API.Post.like(postId);
                            loadCommunityPosts(movieId);
                        } catch (error) {
                            API.showAlert(error.message, 'error');
                        }
                    });
                });
                
                // Setup comment submit
                document.querySelectorAll('.comment-input').forEach(input => {
                    const btn = input.nextElementSibling;
                    btn.addEventListener('click', async () => {
                        if (!user) {
                            API.showAlert('Please login to comment', 'error');
                            return;
                        }
                        const postId = input.dataset.postId;
                        const content = input.value.trim();
                        if (!content) return;
                        
                        try {
                            await API.Post.comment(postId, content);
                            input.value = '';
                            loadCommunityPosts(movieId);
                        } catch (error) {
                            API.showAlert(error.message, 'error');
                        }
                    });
                });
            }
        } catch (error) {
            console.error('Error loading posts:', error);
        }
    }
}

function createCommunityPostCard(post, user) {
    return `
        <div class="post-card">
            <div class="post-header">
                <img src="https://i.pravatar.cc/150?u=${post.user_id}" alt="${post.author_name}" class="post-avatar">
                <div class="post-user-info">
                    <div class="post-username">${post.author_name}</div>
                    <div class="post-time">${API.timeAgo(post.created_at)} • ${post.movie_title || 'General'}</div>
                </div>
            </div>
            <div class="post-content">${post.content}</div>
            <div class="post-actions">
                <button class="action-btn like-btn" data-post-id="${post.post_id}">❤️ ${post.like_count || 0} Likes</button>
                <button class="action-btn">💬 ${post.comment_count || 0} Comments</button>
            </div>
            <div class="comments-section" style="margin-top: 1rem; display: flex; gap: 0.5rem;">
                <input type="text" class="form-input comment-input" data-post-id="${post.post_id}" placeholder="Write a comment..." style="flex: 1;">
                <button class="btn btn-primary btn-sm">Post</button>
            </div>
        </div>
    `;
}

function showCreatePostModal() {
    console.log('showCreatePostModal called');
    
    // Remove any existing modal
    const existingModal = document.getElementById('create-post-modal');
    if (existingModal) existingModal.remove();
    
    const modal = document.createElement('div');
    modal.id = 'create-post-modal';
    modal.setAttribute('style', 'position: fixed !important; top: 0 !important; left: 0 !important; width: 100vw !important; height: 100vh !important; z-index: 99999 !important; display: flex !important; align-items: center !important; justify-content: center !important; background: rgba(0,0,0,0.8) !important;');
    modal.innerHTML = `
        <div id="modal-content-box" style="background: #1e1e2e !important; padding: 2rem !important; border-radius: 12px !important; max-width: 500px !important; width: 90% !important; color: white !important; box-shadow: 0 10px 40px rgba(0,0,0,0.5) !important;">
            <h3 style="margin-bottom: 1.5rem !important; color: white !important; font-size: 1.5rem !important;">Create New Post</h3>
            <form id="create-post-form">
                <div style="margin-bottom: 1rem !important;">
                    <label style="display: block !important; margin-bottom: 0.5rem !important; color: #ccc !important;">Select Movie *</label>
                    <select id="post-movie-select" required style="width: 100% !important; padding: 0.75rem !important; border-radius: 8px !important; background: #2a2a3e !important; color: white !important; border: 1px solid #444 !important; font-size: 1rem !important;">
                        <option value="">-- Select a movie --</option>
                    </select>
                </div>
                <div style="margin-bottom: 1rem !important;">
                    <label style="display: block !important; margin-bottom: 0.5rem !important; color: #ccc !important;">Content *</label>
                    <textarea id="post-content" rows="4" placeholder="Share your thoughts about this movie..." required style="width: 100% !important; padding: 0.75rem !important; border-radius: 8px !important; background: #2a2a3e !important; color: white !important; border: 1px solid #444 !important; resize: vertical !important; font-size: 1rem !important;"></textarea>
                </div>
                <div style="display: flex !important; gap: 1rem !important; margin-top: 1.5rem !important;">
                    <button type="submit" style="padding: 0.75rem 1.5rem !important; background: #e50914 !important; color: white !important; border: none !important; border-radius: 8px !important; cursor: pointer !important; font-size: 1rem !important; font-weight: bold !important;">Create Post</button>
                    <button type="button" id="cancel-post-btn" style="padding: 0.75rem 1.5rem !important; background: #444 !important; color: white !important; border: none !important; border-radius: 8px !important; cursor: pointer !important; font-size: 1rem !important;">Cancel</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
    console.log('Modal added to body');
    
    // Close modal on background click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
    
    // Cancel button
    document.getElementById('cancel-post-btn').addEventListener('click', () => modal.remove());
    
    // Load movies
    API.Movie.getAll().then(({ movies }) => {
        console.log('Movies loaded:', movies.length);
        const select = document.getElementById('post-movie-select');
        select.innerHTML = '<option value="">-- Select a movie --</option>' +
            movies.map(m => `<option value="${m.movie_id}">${m.title}</option>`).join('');
    }).catch(err => console.error('Error loading movies:', err));
    
    // Handle submit
    document.getElementById('create-post-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        console.log('Form submitted');
        
        const movieId = document.getElementById('post-movie-select').value;
        const content = document.getElementById('post-content').value.trim();
        
        console.log('Creating post:', { movieId, content });
        
        if (!movieId) {
            API.showAlert('Please select a movie', 'error');
            return;
        }
        
        if (!content) {
            API.showAlert('Please enter some content', 'error');
            return;
        }
        
        try {
            const result = await API.Post.create({
                movie_id: movieId,
                content
            });
            console.log('Post created:', result);
            API.showAlert('Post created successfully!', 'success');
            modal.remove();
            location.reload();
        } catch (error) {
            console.error('Create post error:', error);
            API.showAlert(error.message || 'Failed to create post', 'error');
        }
    });
}

// Friends page
async function initFriendsPage() {
    const user = await API.requireAuth();
    if (!user) return;
    
    try {
        // Load all data
        const [friendsResult, requestsResult, sentResult] = await Promise.all([
            API.Friend.getAll().catch(() => ({ friends: [] })),
            API.Friend.getPendingRequests().catch(() => ({ requests: [] })),
            API.Friend.getSentRequests().catch(() => ({ requests: [] }))
        ]);
        
        const friends = friendsResult.friends || [];
        const requests = requestsResult.requests || [];
        const sent = sentResult.requests || [];
        
        // Update tab counts
        const tabs = document.querySelectorAll('.tab');
        tabs.forEach(tab => {
            if (tab.dataset.tab === 'friends') tab.textContent = `All Friends (${friends.length})`;
            if (tab.dataset.tab === 'requests') tab.textContent = `Friend Requests (${requests.length})`;
            if (tab.dataset.tab === 'sent') tab.textContent = `Sent Requests (${sent.length})`;
        });
        
        // Load friends grid
        const friendsGrid = document.querySelector('.friends-grid');
        if (friendsGrid) {
            friendsGrid.innerHTML = friends.length > 0
                ? friends.map(f => createFriendsPageCard(f)).join('')
                : '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">No friends yet. Find people to connect with!</p>';
            setupFriendButtons(friendsGrid);
        }
        
        // Load requests grid
        const requestsGrid = document.querySelector('.requests-grid');
        if (requestsGrid) {
            requestsGrid.innerHTML = requests.length > 0
                ? requests.map(r => createFriendRequestCard(r)).join('')
                : '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">No pending friend requests.</p>';
            setupRequestButtons(requestsGrid);
        }
        
        // Load sent requests grid
        const sentGrid = document.querySelector('.sent-grid');
        if (sentGrid) {
            sentGrid.innerHTML = sent.length > 0
                ? sent.map(r => createSentRequestCard(r)).join('')
                : '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">No sent requests.</p>';
            setupSentButtons(sentGrid);
        }
        
        setupTabs();
    } catch (error) {
        console.error('Error loading friends:', error);
    }
}

function setupFriendButtons(container) {
    container.querySelectorAll('.message-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            window.location.href = `messages.html?user=${btn.dataset.userId}`;
        });
    });
    
    container.querySelectorAll('.remove-friend-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            if (!confirm('Remove this friend?')) return;
            try {
                await API.Friend.remove(btn.dataset.userId);
                API.showAlert('Friend removed', 'success');
                location.reload();
            } catch (error) {
                API.showAlert(error.message, 'error');
            }
        });
    });
}

function setupRequestButtons(container) {
    container.querySelectorAll('.accept-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            try {
                await API.Friend.acceptRequest(btn.dataset.userId);
                API.showAlert('Friend request accepted!', 'success');
                location.reload();
            } catch (error) {
                API.showAlert(error.message, 'error');
            }
        });
    });
    
    container.querySelectorAll('.decline-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            try {
                await API.Friend.declineRequest(btn.dataset.userId);
                API.showAlert('Friend request declined', 'success');
                location.reload();
            } catch (error) {
                API.showAlert(error.message, 'error');
            }
        });
    });
}

function setupSentButtons(container) {
    container.querySelectorAll('.cancel-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            try {
                await API.Friend.cancelRequest(btn.dataset.userId);
                API.showAlert('Request cancelled', 'success');
                location.reload();
            } catch (error) {
                API.showAlert(error.message, 'error');
            }
        });
    });
}

function createSentRequestCard(request) {
    return `
        <div class="movie-card" style="text-align: center;">
            <img src="https://i.pravatar.cc/300?u=${request.user_id}" alt="${request.name}" class="movie-poster" style="height: 250px; border-radius: var(--radius-lg);">
            <div class="movie-info">
                <h3 class="movie-title">${request.name}</h3>
                <span class="badge badge-info">Request Sent</span>
            </div>
            <div class="movie-actions">
                <button class="btn btn-secondary btn-sm w-100 cancel-btn" data-user-id="${request.user_id}">Cancel Request</button>
            </div>
        </div>
    `;
}

function createFriendsPageCard(friend) {
    return `
        <div class="friend-card" style="background: var(--secondary-color); padding: 1.5rem; border-radius: var(--radius-lg); text-align: center;">
            <img src="https://i.pravatar.cc/150?u=${friend.user_id}" alt="${friend.name}" style="width: 80px; height: 80px; border-radius: 50%; margin-bottom: 1rem;">
            <h3 style="margin-bottom: 0.5rem;">${friend.name}</h3>
            <p style="color: var(--text-secondary); margin-bottom: 1rem;">Friends since ${API.formatDate(friend.friends_since)}</p>
            <div style="display: flex; gap: 0.5rem; justify-content: center;">
                <button class="btn btn-primary btn-sm message-btn" data-user-id="${friend.user_id}">Message</button>
                <button class="btn btn-outline btn-sm remove-friend-btn" data-user-id="${friend.user_id}">Remove</button>
            </div>
        </div>
    `;
}

function createFriendRequestCard(request) {
    return `
        <div class="request-card" style="background: var(--secondary-color); padding: 1rem; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.5rem;">
            <div style="display: flex; align-items: center; gap: 1rem;">
                <img src="https://i.pravatar.cc/150?u=${request.user_id}" alt="${request.name}" style="width: 50px; height: 50px; border-radius: 50%;">
                <span style="font-weight: 600;">${request.name}</span>
            </div>
            <div style="display: flex; gap: 0.5rem;">
                <button class="btn btn-primary btn-sm accept-btn" data-user-id="${request.user_id}">Accept</button>
                <button class="btn btn-secondary btn-sm decline-btn" data-user-id="${request.user_id}">Decline</button>
            </div>
        </div>
    `;
}

// Messages page
async function initMessagesPage() {
    const user = await API.requireAuth();
    if (!user) return;
    
    const urlParams = new URLSearchParams(window.location.search);
    const targetUserId = urlParams.get('user');
    
    // Store current receiver for sending messages - initialize from URL if present
    let currentReceiverId = targetUserId ? parseInt(targetUserId) : null;
    
    const conversationsList = document.querySelector('.conversations-list');
    const chatArea = document.querySelector('.chat-messages');
    const chatHeader = document.querySelector('.chat-header');
    const sendBtn = document.querySelector('.send-btn');
    const messageInput = document.querySelector('.message-input');
    
    // Load conversations
    async function loadConversationsList() {
        try {
            const result = await API.Message.getConversations();
            const conversations = result.conversations || [];
            
            // Keep the search input, replace only the content below it
            const searchDiv = conversationsList.querySelector('div');
            const searchHTML = searchDiv ? searchDiv.outerHTML : '';
            
            if (conversations.length > 0) {
                conversationsList.innerHTML = searchHTML + conversations.map(c => `
                    <div class="conversation-item ${c.user_id == targetUserId ? 'active' : ''}" data-user-id="${c.user_id}" style="display: flex; align-items: center; gap: 1rem; padding: 1rem; cursor: pointer; border-bottom: 1px solid var(--secondary-light);">
                        <img src="https://i.pravatar.cc/150?u=${c.user_id}" style="width: 50px; height: 50px; border-radius: 50%;">
                        <div style="flex: 1; min-width: 0;">
                            <div style="font-weight: 600;">${c.name}</div>
                            <div style="color: var(--text-secondary); font-size: 0.9rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${c.last_message || 'No messages'}</div>
                        </div>
                        ${c.unread_count > 0 ? `<span style="background: var(--primary-color); color: white; padding: 2px 8px; border-radius: 10px; font-size: 0.8rem;">${c.unread_count}</span>` : ''}
                    </div>
                `).join('');
            } else {
                conversationsList.innerHTML = searchHTML + '<p style="padding: 1rem; text-align: center; color: var(--text-secondary);">No conversations yet. Start by messaging a friend!</p>';
            }
            
            // Add click handlers
            conversationsList.querySelectorAll('.conversation-item').forEach(item => {
                item.addEventListener('click', () => {
                    conversationsList.querySelectorAll('.conversation-item').forEach(i => {
                        i.classList.remove('active');
                        i.style.background = '';
                    });
                    item.classList.add('active');
                    item.style.background = 'var(--secondary-light)';
                    const clickedUserId = parseInt(item.dataset.userId);
                    currentReceiverId = clickedUserId;
                    loadConversationMessages(clickedUserId);
                });
            });
            
            // If target user specified from URL, load that conversation
            if (targetUserId) {
                currentReceiverId = parseInt(targetUserId);
                loadConversationMessages(parseInt(targetUserId));
            }
        } catch (error) {
            console.error('Error loading conversations:', error);
            conversationsList.innerHTML = '<p style="padding: 1rem; text-align: center; color: var(--text-secondary);">Error loading conversations.</p>';
        }
    }
    
    // Load messages for a conversation
    async function loadConversationMessages(userId) {
        // Ensure userId is an integer
        const userIdInt = parseInt(userId);
        currentReceiverId = userIdInt;
        
        console.log('Loading conversation with user:', userIdInt, 'Current receiver set to:', currentReceiverId);
        
        try {
            const result = await API.Message.getConversation(userIdInt);
            const messages = result.messages || [];
            
            // Update header
            if (messages.length > 0) {
                const otherName = messages[0].sender_id == user.user_id ? messages[0].receiver_name : messages[0].sender_name;
                chatHeader.innerHTML = `
                    <img src="https://i.pravatar.cc/150?u=${userIdInt}" style="width: 40px; height: 40px; border-radius: 50%;">
                    <span style="font-weight: 600;">${otherName}</span>
                `;
            } else {
                // Get user info for new conversations
                try {
                    const userResult = await API.User.getById(userIdInt);
                    const userName = userResult.user?.name || userResult.profile?.name || 'User';
                    chatHeader.innerHTML = `
                        <img src="https://i.pravatar.cc/150?u=${userIdInt}" style="width: 40px; height: 40px; border-radius: 50%;">
                        <span style="font-weight: 600;">${userName}</span>
                    `;
                } catch (e) {
                    console.error('Error getting user info:', e);
                    chatHeader.innerHTML = '<span>Chat</span>';
                }
            }
            
            // Display messages
            if (messages.length > 0) {
                chatArea.innerHTML = messages.map(m => {
                    const isSent = m.sender_id == user.user_id;
                    return `
                        <div style="display: flex; justify-content: ${isSent ? 'flex-end' : 'flex-start'}; margin-bottom: 0.75rem;">
                            <div style="max-width: 70%; padding: 0.75rem 1rem; border-radius: 1rem; background: ${isSent ? 'var(--primary-color)' : 'var(--secondary-light)'}; color: ${isSent ? 'white' : 'var(--text-primary)'};">
                                <p style="margin: 0;">${m.content}</p>
                                <span style="font-size: 0.7rem; opacity: 0.7;">${API.timeAgo(m.sent_at)}</span>
                            </div>
                        </div>
                    `;
                }).join('');
            } else {
                chatArea.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No messages yet. Say hello!</p>';
            }
            
            chatArea.scrollTop = chatArea.scrollHeight;
        } catch (error) {
            console.error('Error loading messages:', error);
            chatArea.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">Error loading messages.</p>';
        }
    }
    
    // Send message
    async function sendMessage() {
        console.log('Sending message to receiver:', currentReceiverId);
        
        if (!currentReceiverId) {
            API.showAlert('Please select a conversation first', 'error');
            return;
        }
        
        const content = messageInput.value.trim();
        if (!content) {
            API.showAlert('Please enter a message', 'error');
            return;
        }
        
        try {
            // Ensure receiver_id is an integer
            const receiverId = parseInt(currentReceiverId);
            console.log('Sending message:', { receiverId, content });
            
            await API.Message.send(receiverId, content);
            messageInput.value = '';
            await loadConversationMessages(receiverId);
            await loadConversationsList(); // Refresh to update last message
            API.showAlert('Message sent!', 'success');
        } catch (error) {
            console.error('Send error:', error);
            API.showAlert('Failed to send message: ' + error.message, 'error');
        }
    }
    
    // Setup send button
    if (sendBtn) {
        sendBtn.addEventListener('click', sendMessage);
    }
    if (messageInput) {
        messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
        });
    }
    
    // Initial load
    await loadConversationsList();
}

// Message bubble helper (kept for compatibility)
function createMessageBubble(message, currentUser) {
    const isSent = message.sender_id === currentUser.user_id;
    return `
        <div style="display: flex; justify-content: ${isSent ? 'flex-end' : 'flex-start'}; margin-bottom: 0.75rem;">
            <div style="max-width: 70%; padding: 0.75rem 1rem; border-radius: 1rem; background: ${isSent ? 'var(--primary-color)' : 'var(--secondary-light)'}; color: ${isSent ? 'white' : 'var(--text-primary)'};">
                <p style="margin: 0;">${message.content}</p>
                <span style="font-size: 0.7rem; opacity: 0.7;">${API.timeAgo(message.sent_at)}</span>
            </div>
        </div>
    `;
}

function createMessageBubble(message, currentUser) {
    const isSent = message.sender_id === currentUser.user_id;
    return `
        <div class="message ${isSent ? 'sent' : 'received'}" style="display: flex; justify-content: ${isSent ? 'flex-end' : 'flex-start'}; margin-bottom: 0.5rem;">
            <div style="max-width: 70%; padding: 0.75rem 1rem; border-radius: 1rem; background: ${isSent ? 'var(--primary-color)' : 'var(--secondary-light)'}; color: ${isSent ? 'white' : 'var(--text-primary)'};">
                <p style="margin: 0;">${message.content}</p>
                <span style="font-size: 0.75rem; opacity: 0.7;">${API.timeAgo(message.sent_at)}</span>
            </div>
        </div>
    `;
}

// Notifications page
async function initNotificationsPage() {
    const user = await API.requireAuth();
    if (!user) return;
    
    const container = document.querySelector('.notifications-list');
    
    try {
        const result = await API.User.getNotifications();
        const notifications = result.notifications || [];
        
        if (container) {
            if (notifications.length > 0) {
                container.innerHTML = notifications.map(n => createNotificationPageItem(n)).join('');
                
                // Mark unread notifications as seen
                for (const n of notifications.filter(n => !n.is_seen)) {
                    try {
                        await API.User.markNotificationSeen(n.notification_id);
                    } catch (e) {
                        console.log('Could not mark notification as seen:', e);
                    }
                }
            } else {
                container.innerHTML = '<p class="text-center" style="color: var(--text-secondary); padding: 2rem;">No notifications yet.</p>';
            }
        }
        
        // Setup mark all as read button
        const markAllBtn = document.querySelector('.mark-all-read');
        if (markAllBtn) {
            markAllBtn.addEventListener('click', async () => {
                try {
                    await API.User.markAllNotificationsRead();
                    API.showAlert('All notifications marked as read', 'success');
                    location.reload();
                } catch (error) {
                    API.showAlert(error.message, 'error');
                }
            });
        }
    } catch (error) {
        console.error('Error loading notifications:', error);
        if (container) {
            container.innerHTML = '<p class="text-center" style="color: var(--text-secondary); padding: 2rem;">Error loading notifications. Please try again.</p>';
        }
    }
}

function createNotificationPageItem(notif) {
    const typeIcons = {
        'friend_request': '👋',
        'friend_accept': '🤝',
        'event_invite': '🎉',
        'event_reminder': '⏰',
        'new_review': '⭐',
        'new_comment': '💬',
        'post_like': '❤️',
        'system': '📢'
    };
    const icon = typeIcons[notif.type] || '🔔';
    
    return `
        <div class="notification-item ${notif.is_seen ? '' : 'unread'}" style="background: ${notif.is_seen ? 'var(--secondary-color)' : 'var(--secondary-light)'}; padding: 1rem; border-radius: var(--radius-md); margin-bottom: 0.5rem; border-left: 3px solid ${notif.is_seen ? 'transparent' : 'var(--primary-color)'};">
            <div style="display: flex; align-items: flex-start; gap: 1rem;">
                <span style="font-size: 1.5rem;">${icon}</span>
                <div style="flex: 1;">
                    <p style="margin: 0 0 0.5rem 0;">${notif.message}</p>
                    <span style="font-size: 0.85rem; color: var(--text-muted);">${API.timeAgo(notif.created_at)}</span>
                </div>
            </div>
        </div>
    `;
}

// Admin login page
function initAdminLoginPage() {
    const form = document.querySelector('.admin-form');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = form.querySelector('input[type="email"]').value;
            const password = form.querySelector('input[type="password"]').value;
            
            try {
                await API.Auth.adminLogin(email, password);
                API.showAlert('Admin login successful!', 'success');
                setTimeout(() => window.location.href = 'admin-dashboard.html', 1000);
            } catch (error) {
                API.showAlert(error.message, 'error');
            }
        });
    }
}

// Admin dashboard page
async function initAdminDashboardPage() {
    const admin = await API.requireAdminAuth();
    if (!admin) return;
    
    try {
        const { stats } = await API.Admin.getDashboardStats();
        const statCards = document.querySelectorAll('.stat-number');
        if (statCards.length >= 4) {
            statCards[0].textContent = stats.totalUsers;
            statCards[1].textContent = stats.totalMovies;
            statCards[2].textContent = stats.totalReviews;
            statCards[3].textContent = stats.activeEvents;
        }
    } catch (error) {
        console.error('Error loading admin dashboard:', error);
    }
}

// Admin movies page
async function initAdminMoviesPage() {
    const admin = await API.requireAdminAuth();
    if (!admin) return;
    
    // Load genres for the form
    try {
        const { genres } = await API.Admin.getGenres();
        const genreContainer = document.querySelector('#genreContainer > div');
        if (genreContainer && genres) {
            genreContainer.innerHTML = genres.map(g => `
                <label class="form-checkbox">
                    <input type="checkbox" name="genre" value="${g.genre_id}">
                    <span>${g.genre_name}</span>
                </label>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading genres:', error);
    }
    
    // Setup add movie form handler
    const addMovieForm = document.getElementById('addMovieForm');
    if (addMovieForm) {
        addMovieForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const title = document.getElementById('movieTitle').value.trim();
            const synopsis = document.getElementById('movieSynopsis').value.trim();
            const release_year = parseInt(document.getElementById('movieYear').value) || 2024;
            const poster_url = document.getElementById('moviePoster').value.trim();
            
            // Get selected genre IDs
            const genreCheckboxes = addMovieForm.querySelectorAll('input[name="genre"]:checked');
            const genres = Array.from(genreCheckboxes).map(cb => parseInt(cb.value));
            
            if (!title) {
                API.showAlert('Please provide a movie title', 'error');
                return;
            }
            
            try {
                console.log('Adding movie:', { title, synopsis, release_year, poster_url, genres });
                await API.Admin.addMovie({
                    title,
                    synopsis,
                    release_year,
                    poster_url: poster_url || null,
                    genres
                });
                
                API.showAlert('Movie added successfully!', 'success');
                document.getElementById('addMovieModal').classList.remove('active');
                addMovieForm.reset();
                document.getElementById('movieYear').value = '2024'; // Reset year to default
                await loadAdminMovies();
            } catch (error) {
                console.error('Error adding movie:', error);
                API.showAlert(error.message, 'error');
            }
        });
    }
    
    await loadAdminMovies();
}

// Admin users page
async function initAdminUsersPage() {
    const admin = await API.requireAdminAuth();
    if (!admin) return;
    
    try {
        const { users } = await API.Admin.getUsers();
        const tbody = document.querySelector('.users-table tbody');
        if (tbody) {
            tbody.innerHTML = users.map(u => `
                <tr>
                    <td>${u.user_id}</td>
                    <td>${u.name}</td>
                    <td>${u.email}</td>
                    <td>${API.formatDate(u.registration_date)}</td>
                    <td>${u.review_count}</td>
                    <td>
                        <button class="btn btn-sm" onclick="viewUser(${u.user_id})">View</button>
                    </td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

// Admin reports page
async function initAdminReportsPage() {
    const admin = await API.requireAdminAuth();
    if (!admin) return;
    setupTabs();
}

// Profile page
async function initProfilePage() {
    const user = await API.requireAuth();
    if (!user) return;
    
    try {
        const { profile } = await API.User.getProfile(user.user_id);
        const { stats } = await API.User.getStats(user.user_id);
        
        // Update profile header
        const nameEl = document.querySelector('.profile-info h1');
        if (nameEl) nameEl.textContent = profile.name || user.name;
        
        const emailEl = document.querySelector('.profile-info p');
        if (emailEl) emailEl.textContent = `${profile.email || user.email} • Member since ${API.formatDate(profile.registration_date)}`;
        
        // Update stats
        const statValues = document.querySelectorAll('.stat-value');
        if (statValues.length >= 4) {
            statValues[0].textContent = stats.movies_watched || 0;
            statValues[1].textContent = stats.reviews_written || 0;
            statValues[2].textContent = stats.friend_count || 0;
            statValues[3].textContent = stats.events_hosted || 0;
        }
        
        // Load watchlist
        const { watchlist } = await API.User.getWatchlist(user.user_id);
        const watchlistGrid = document.querySelector('.tab-content.active .grid');
        if (watchlistGrid && watchlist) {
            watchlistGrid.innerHTML = watchlist.slice(0, 5).map(w => createProfileWatchlistCard(w)).join('');
        }
        
        // Setup logout button
        const logoutBtn = document.querySelector('.btn-secondary[href="index.html"]');
        if (logoutBtn) {
            logoutBtn.href = '#';
            logoutBtn.onclick = async (e) => {
                e.preventDefault();
                await handleLogout();
            };
        }
        
        // Setup settings form
        const settingsForm = document.querySelector('.tab-content:last-child form');
        if (settingsForm) {
            const nameInput = settingsForm.querySelector('input[type="text"]');
            const emailInput = settingsForm.querySelector('input[type="email"]');
            if (nameInput) nameInput.value = profile.name || user.name;
            if (emailInput) emailInput.value = profile.email || user.email;
            
            settingsForm.classList.add('profile-form');
            settingsForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                try {
                    const data = {
                        name: nameInput.value,
                        email: emailInput.value
                    };
                    const passwordInput = settingsForm.querySelector('input[type="password"]');
                    if (passwordInput && passwordInput.value) {
                        data.password = passwordInput.value;
                    }
                    await API.User.updateProfile(user.user_id, data);
                    API.showAlert('Profile updated!', 'success');
                } catch (error) {
                    API.showAlert(error.message, 'error');
                }
            });
        }
        
        setupTabs();
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

// Event create page
async function initEventCreatePage() {
    const user = await API.requireAuth();
    if (!user) return;
    
    // Load movies into select
    const movieSelect = document.querySelector('.movie-select');
    if (movieSelect) {
        try {
            const { movies } = await API.Movie.getAll();
            movieSelect.innerHTML = '<option value="">Choose a movie...</option>' +
                movies.map(m => `<option value="${m.movie_id}">${m.title}</option>`).join('');
        } catch (error) {
            console.error('Error loading movies:', error);
        }
    }
    
    // Handle form submission
    const form = document.querySelector('.event-form');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const title = form.querySelector('#event-title').value;
            const movieId = form.querySelector('#movie').value;
            const description = form.querySelector('#description').value;
            const date = form.querySelector('#date').value;
            const time = form.querySelector('#time').value;
            const capacity = form.querySelector('#capacity').value;
            
            if (!movieId) {
                API.showAlert('Please select a movie', 'error');
                return;
            }
            
            try {
                await API.Event.create({
                    title,
                    movie_id: parseInt(movieId),
                    description,
                    scheduled_time: `${date} ${time}:00`,
                    capacity: parseInt(capacity)
                });
                API.showAlert('Event created successfully!', 'success');
                setTimeout(() => window.location.href = 'events.html', 1000);
            } catch (error) {
                API.showAlert(error.message, 'error');
            }
        });
    }
}

// Write review page
async function initWriteReviewPage() {
    const user = await API.requireAuth();
    if (!user) return;
    
    const urlParams = new URLSearchParams(window.location.search);
    const movieId = urlParams.get('id') || 1;
    
    // Load movie info
    try {
        const { movie } = await API.Movie.getById(movieId);
        
        const movieImg = document.querySelector('.form-container img');
        if (movieImg) movieImg.src = movie.poster_url || 'https://via.placeholder.com/150x225';
        
        const movieTitle = document.querySelector('.form-container h3');
        if (movieTitle) movieTitle.textContent = `${movie.title} (${movie.release_year})`;
        
        document.title = `Review ${movie.title} - CineConnect`;
    } catch (error) {
        console.error('Error loading movie:', error);
    }
    
    // Setup rating buttons
    const ratingBtns = document.querySelectorAll('.rating-btn');
    const ratingInput = document.getElementById('rating');
    
    ratingBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            ratingBtns.forEach(b => {
                b.classList.remove('btn-primary');
                b.classList.add('btn-outline');
            });
            btn.classList.remove('btn-outline');
            btn.classList.add('btn-primary');
            ratingInput.value = btn.dataset.rating;
        });
    });
    
    // Handle form submission
    const form = document.querySelector('.review-form');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const rating = ratingInput.value;
            const reviewText = form.querySelector('#review').value;
            
            if (!rating) {
                API.showAlert('Please select a rating', 'error');
                return;
            }
            
            if (reviewText.length < 50) {
                API.showAlert('Review must be at least 50 characters', 'error');
                return;
            }
            
            try {
                await API.Review.create(movieId, {
                    rating: parseInt(rating),
                    review_text: reviewText
                });
                API.showAlert('Review submitted successfully!', 'success');
                setTimeout(() => window.location.href = `movie-detail.html?id=${movieId}`, 1000);
            } catch (error) {
                API.showAlert(error.message, 'error');
            }
        });
    }
}

function createProfileWatchlistCard(item) {
    return `
        <div class="movie-card">
            <img src="${item.poster_url || 'https://via.placeholder.com/300x450'}" alt="${item.title}" class="movie-poster">
            <div class="movie-info">
                <h3 class="movie-title">${item.title}</h3>
                <span class="badge badge-${item.status === 'completed' ? 'success' : item.status === 'watching' ? 'warning' : 'info'}">${item.status}</span>
            </div>
        </div>
    `;
}

// HTML component generators
function createMovieCard(movie) {
    return `
        <div class="movie-card" onclick="window.location.href='movie-detail.html?id=${movie.movie_id}'">
            <img src="${movie.poster_url || 'https://via.placeholder.com/300x450?text=' + encodeURIComponent(movie.title)}" alt="${movie.title}">
            <div class="movie-info">
                <h3>${movie.title}</h3>
                <p>${movie.release_year} • ★ ${movie.average_rating || 0}</p>
                <p class="genre">${movie.genres || ''}</p>
            </div>
        </div>
    `;
}

function createReviewCard(review) {
    return `
        <div class="review-card">
            <div class="review-header">
                <span class="reviewer">${review.reviewer_name || review.name}</span>
                <span class="rating">★ ${review.rating}/10</span>
            </div>
            <p>${review.review_text}</p>
            <span class="date">${API.timeAgo(review.created_at)}</span>
        </div>
    `;
}

function createPostCard(post) {
    return `
        <div class="post-card">
            <div class="post-header">
                <span class="author">${post.author_name}</span>
                <span class="movie">${post.movie_title}</span>
            </div>
            <p>${post.content}</p>
            <div class="post-footer">
                <span>❤️ ${post.like_count || 0}</span>
                <span>💬 ${post.comment_count || 0}</span>
                <span>${API.timeAgo(post.created_at)}</span>
            </div>
        </div>
    `;
}

function createEventCard(event, user = null) {
    const spotsAvailable = event.spots_available || (event.capacity - event.participant_count);
    return `
        <div class="event-card">
            <h3>${event.event_title || event.title}</h3>
            <p class="movie">${event.movie_title}</p>
            <p class="host">Hosted by ${event.host_name}</p>
            <p class="time">📅 ${API.formatDate(event.scheduled_time)}</p>
            <p class="capacity">${spotsAvailable} spots available</p>
            ${user ? `<button class="btn btn-primary" onclick="joinEvent(${event.event_id})">Join</button>` : ''}
        </div>
    `;
}

function createWatchlistCard(item) {
    return `
        <div class="watchlist-card">
            <img src="${item.poster_url || 'https://via.placeholder.com/200x300'}" alt="${item.title}">
            <div class="info">
                <h3>${item.title}</h3>
                <span class="status status-${item.status}">${item.status}</span>
                <div class="actions">
                    <select onchange="updateWatchlistStatus(${item.movie_id}, this.value)">
                        <option value="to-watch" ${item.status === 'to-watch' ? 'selected' : ''}>To Watch</option>
                        <option value="watching" ${item.status === 'watching' ? 'selected' : ''}>Watching</option>
                        <option value="completed" ${item.status === 'completed' ? 'selected' : ''}>Completed</option>
                    </select>
                    <button onclick="removeFromWatchlist(${item.movie_id})">Remove</button>
                </div>
            </div>
        </div>
    `;
}

function createFriendCard(friend) {
    return `
        <div class="friend-card">
            <div class="friend-info">
                <h4>${friend.name}</h4>
                <p>Friends since ${API.formatDate(friend.friends_since)}</p>
            </div>
            <div class="actions">
                <button onclick="window.location.href='messages.html?user=${friend.user_id}'">Message</button>
                <button onclick="removeFriend(${friend.user_id})">Remove</button>
            </div>
        </div>
    `;
}

function createRequestCard(request) {
    return `
        <div class="request-card">
            <span>${request.name}</span>
            <div class="actions">
                <button class="btn btn-primary" onclick="acceptFriendRequest(${request.user_id})">Accept</button>
                <button class="btn btn-secondary" onclick="declineFriendRequest(${request.user_id})">Decline</button>
            </div>
        </div>
    `;
}

function createConversationItem(conv) {
    return `
        <div class="conversation-item" onclick="openConversation(${conv.user_id})">
            <div class="info">
                <h4>${conv.name}</h4>
                <p>${conv.last_message}</p>
            </div>
            ${conv.unread_count > 0 ? `<span class="badge">${conv.unread_count}</span>` : ''}
        </div>
    `;
}

function createNotificationItem(notif) {
    return `
        <div class="notification-item ${notif.is_seen ? '' : 'unread'}">
            <span class="type">${notif.type}</span>
            <p>${notif.message}</p>
            <span class="time">${API.timeAgo(notif.created_at)}</span>
        </div>
    `;
}

// Tab handler
function setupTabs() {
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const target = tab.dataset.tab;
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === target) content.classList.add('active');
            });
        });
    });
}

// Global action handlers
async function updateWatchlistStatus(movieId, status) {
    try {
        await API.User.updateWatchlistStatus(movieId, status);
        API.showAlert('Watchlist updated', 'success');
    } catch (error) {
        API.showAlert(error.message, 'error');
    }
}

async function removeFromWatchlist(movieId) {
    try {
        await API.User.removeFromWatchlist(movieId);
        API.showAlert('Removed from watchlist', 'success');
        location.reload();
    } catch (error) {
        API.showAlert(error.message, 'error');
    }
}

async function joinEvent(eventId) {
    try {
        await API.Event.join(eventId);
        API.showAlert('Successfully joined event!', 'success');
        location.reload();
    } catch (error) {
        API.showAlert(error.message, 'error');
    }
}

async function acceptFriendRequest(userId) {
    try {
        await API.Friend.acceptRequest(userId);
        API.showAlert('Friend request accepted!', 'success');
        location.reload();
    } catch (error) {
        API.showAlert(error.message, 'error');
    }
}

async function declineFriendRequest(userId) {
    try {
        await API.Friend.declineRequest(userId);
        API.showAlert('Friend request declined', 'success');
        location.reload();
    } catch (error) {
        API.showAlert(error.message, 'error');
    }
}

async function removeFriend(friendId) {
    if (!confirm('Are you sure you want to remove this friend?')) return;
    
    try {
        await API.Friend.remove(friendId);
        API.showAlert('Friend removed', 'success');
        location.reload();
    } catch (error) {
        API.showAlert(error.message, 'error');
    }
}

async function loadAdminMovies() {
    try {
        const { movies } = await API.Admin.getMovies();
        const tbody = document.querySelector('.data-table tbody');
        if (tbody) {
            tbody.innerHTML = movies.map(m => `
                <tr>
                    <td>#${m.movie_id}</td>
                    <td><img src="${m.poster_url || 'https://via.placeholder.com/50x75'}" alt="Movie" style="width: 50px; height: 75px; border-radius: 4px;"></td>
                    <td><strong>${m.title}</strong></td>
                    <td>${m.release_year}</td>
                    <td>${m.genres ? m.genres.split(',').map(g => `<span class="badge badge-secondary">${g.trim()}</span>`).join(' ') : 'N/A'}</td>
                    <td>⭐ ${m.average_rating || '0.0'}</td>
                    <td>${m.view_count || 0}</td>
                    <td class="table-actions">
                        <button class="btn btn-outline btn-sm" onclick="editMovie(${m.movie_id})">Edit</button>
                        <button class="btn btn-secondary btn-sm" onclick="deleteMovie(${m.movie_id})">Delete</button>
                    </td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading movies:', error);
    }
}

async function deleteMovie(movieId) {
    if (!confirm('Are you sure you want to delete this movie?')) return;
    
    try {
        await API.Admin.deleteMovie(movieId);
        API.showAlert('Movie deleted', 'success');
        loadAdminMovies();
    } catch (error) {
        API.showAlert(error.message, 'error');
    }
}

console.log('CineConnect App initialized');
