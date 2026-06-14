-- movie community management system
-- database schema with sample data

drop database if exists movie_community;
create database movie_community;
use movie_community;

-- user table
create table user (
    user_id int auto_increment primary key,
    email varchar(255) unique not null,
    password varchar(255) not null,
    name varchar(100) not null,
    registration_date datetime default current_timestamp
);

-- admin table
create table admin (
    admin_id int auto_increment primary key,
    email varchar(255) unique not null,
    password varchar(255) not null,
    name varchar(100) not null
);

-- genre table
create table genre (
    genre_id int auto_increment primary key,
    genre_name varchar(50) unique not null
);

-- movie table
create table movie (
    movie_id int auto_increment primary key,
    title varchar(255) not null,
    synopsis text,
    release_year year not null,
    poster_url varchar(500),
    average_rating decimal(3,2) default 0.00,
    view_count int default 0
);

-- movie genre relationship (many to many)
create table movie_genre (
    movie_id int,
    genre_id int,
    primary key (movie_id, genre_id),
    foreign key (movie_id) references movie(movie_id) on delete cascade,
    foreign key (genre_id) references genre(genre_id) on delete cascade
);

-- watchlist table
create table watchlist (
    user_id int,
    movie_id int,
    status enum('to-watch', 'watching', 'completed') not null,
    last_updated timestamp default current_timestamp on update current_timestamp,
    primary key (user_id, movie_id),
    foreign key (user_id) references user(user_id) on delete cascade,
    foreign key (movie_id) references movie(movie_id) on delete cascade
);

-- review table
create table review (
    review_id int auto_increment primary key,
    user_id int not null,
    movie_id int not null,
    rating int not null check (rating >= 1 and rating <= 10),
    review_text text not null,
    created_at datetime default current_timestamp,
    foreign key (user_id) references user(user_id) on delete cascade,
    foreign key (movie_id) references movie(movie_id) on delete cascade,
    unique key (user_id, movie_id)
);

-- post table for discussions
create table post (
    post_id int auto_increment primary key,
    user_id int not null,
    movie_id int not null,
    content text not null,
    created_at datetime default current_timestamp,
    foreign key (user_id) references user(user_id) on delete cascade,
    foreign key (movie_id) references movie(movie_id) on delete cascade
);

-- comment table
create table comment (
    comment_id int auto_increment primary key,
    post_id int not null,
    user_id int not null,
    content text not null,
    created_at datetime default current_timestamp,
    foreign key (post_id) references post(post_id) on delete cascade,
    foreign key (user_id) references user(user_id) on delete cascade
);

-- post likes table
create table post_like (
    user_id int,
    post_id int,
    created_at datetime default current_timestamp,
    primary key (user_id, post_id),
    foreign key (user_id) references user(user_id) on delete cascade,
    foreign key (post_id) references post(post_id) on delete cascade
);

-- event table for watch parties
create table event (
    event_id int auto_increment primary key,
    host_id int not null,
    movie_id int not null,
    title varchar(255) not null,
    description text,
    scheduled_time datetime not null,
    capacity int not null check (capacity > 0),
    foreign key (host_id) references user(user_id) on delete cascade,
    foreign key (movie_id) references movie(movie_id) on delete cascade
);

-- event participants table
create table event_participant (
    event_id int,
    user_id int,
    joined_at datetime default current_timestamp,
    primary key (event_id, user_id),
    foreign key (event_id) references event(event_id) on delete cascade,
    foreign key (user_id) references user(user_id) on delete cascade
);

-- friendship table
create table friendship (
    user1_id int,
    user2_id int,
    status enum('pending', 'accepted', 'declined') not null,
    created_at datetime default current_timestamp,
    primary key (user1_id, user2_id),
    foreign key (user1_id) references user(user_id) on delete cascade,
    foreign key (user2_id) references user(user_id) on delete cascade,
    check (user1_id < user2_id)
);

-- message table for private chat
create table message (
    message_id int auto_increment primary key,
    sender_id int not null,
    receiver_id int not null,
    content text not null,
    sent_at datetime default current_timestamp,
    is_read boolean default false,
    foreign key (sender_id) references user(user_id) on delete cascade,
    foreign key (receiver_id) references user(user_id) on delete cascade
);

-- notification table
create table notification (
    notification_id int auto_increment primary key,
    user_id int not null,
    type varchar(50) not null,
    message text not null,
    reference_id int,
    is_seen boolean default false,
    created_at datetime default current_timestamp,
    foreign key (user_id) references user(user_id) on delete cascade
);

-- audit log table for admin actions
create table auditlog (
    log_id int auto_increment primary key,
    admin_id int not null,
    operation varchar(100) not null,
    target_table varchar(100) not null,
    target_record_id int not null,
    timestamp datetime default current_timestamp,
    foreign key (admin_id) references admin(admin_id) on delete cascade
);

-- restricted words for content moderation
create table restricted_word (
    word_id int auto_increment primary key,
    word varchar(100) unique not null
);

-- =====================
-- sample data
-- =====================

-- insert users
insert into user (email, password, name) values
('alice@email.com', 'pass123', 'Alice Johnson'),
('bob@email.com', 'pass123', 'Bob Smith'),
('carol@email.com', 'pass123', 'Carol Davis'),
('dave@email.com', 'pass123', 'Dave Wilson'),
('eve@email.com', 'pass123', 'Eve Brown'),
('frank@email.com', 'pass123', 'Frank Miller'),
('grace@email.com', 'pass123', 'Grace Lee'),
('henry@email.com', 'pass123', 'Henry Clark'),
('iris@email.com', 'pass123', 'Iris Taylor'),
('jack@email.com', 'pass123', 'Jack Anderson');

-- insert admins
insert into admin (email, password, name) values
('admin1@movie.com', 'adminpass', 'Admin One'),
('admin2@movie.com', 'adminpass', 'Admin Two');

-- insert genres
insert into genre (genre_name) values
('Action'), ('Comedy'), ('Drama'), ('Sci-Fi'), ('Horror'),
('Romance'), ('Thriller'), ('Adventure'), ('Fantasy'), ('Mystery');

-- insert movies
insert into movie (title, synopsis, release_year, poster_url, average_rating, view_count) values
('The Last Adventure', 'A thrilling adventure about explorers in uncharted territory.', 2023, 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400', 8.5, 1234),
('Laugh Out Loud', 'A comedy that will make you burst with laughter.', 2022, 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=400', 7.5, 892),
('Space Odyssey', 'Journey through the cosmos in this sci-fi epic.', 2024, 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=400', 8.0, 2156),
('Heartstrings', 'A romantic drama about love and sacrifice.', 2021, 'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=400', 6.5, 567),
('Midnight Terror', 'A horror film that will keep you up all night.', 2023, null, 7.0, 743),
('The Silent Witness', 'A gripping thriller about uncovering dark secrets.', 2023, null, 8.2, 1045),
('Beyond Reality', 'A mind-bending fantasy adventure.', 2024, null, 7.8, 923),
('Love in Paris', 'A heartwarming romance set in the city of lights.', 2022, null, 7.2, 634),
('Shadow Detective', 'A mysterious crime thriller with unexpected twists.', 2023, null, 8.5, 1567),
('Comic Relief', 'The funniest comedy of the year.', 2024, null, 6.8, 445);

-- insert movie genre relationships
insert into movie_genre (movie_id, genre_id) values
(1, 1), (1, 8), (2, 2), (3, 4), (3, 1), (4, 6), (4, 3),
(5, 5), (5, 7), (6, 7), (6, 10), (7, 9), (7, 8), (8, 6),
(9, 10), (9, 7), (10, 2);

-- insert watchlist entries
insert into watchlist (user_id, movie_id, status) values
(1, 1, 'completed'), (1, 2, 'watching'), (1, 3, 'to-watch'),
(2, 3, 'completed'), (2, 4, 'watching'), (3, 1, 'completed'),
(3, 5, 'to-watch'), (4, 2, 'completed'), (5, 4, 'watching');

-- insert reviews
insert into review (user_id, movie_id, rating, review_text) values
(1, 1, 9, 'Amazing movie! Great cinematography and acting.'),
(2, 3, 8, 'Mind-blowing visual effects! Loved every scene.'),
(3, 1, 10, 'Best movie I have seen this year!'),
(4, 2, 8, 'Laughed throughout the entire movie.'),
(5, 4, 7, 'Beautiful story about love.');

-- insert posts
insert into post (user_id, movie_id, content) values
(1, 1, 'Just finished watching The Last Adventure. What an incredible journey!'),
(2, 3, 'Space Odyssey has the best visual effects I have ever seen.'),
(3, 1, 'The character development in this movie was phenomenal.');

-- insert comments
insert into comment (post_id, user_id, content) values
(1, 2, 'I completely agree! The ending was powerful.'),
(1, 3, 'The cinematography was award-worthy.'),
(2, 1, 'The zero-gravity scenes were so realistic!');

-- insert post likes
insert into post_like (user_id, post_id) values
(2, 1), (3, 1), (1, 2), (4, 2);

-- insert events
insert into event (host_id, movie_id, title, description, scheduled_time, capacity) values
(1, 1, 'Adventure Watch Party', 'Lets watch this amazing film together!', '2025-01-15 20:00:00', 10),
(2, 3, 'Sci-Fi Marathon', 'Join me for a sci-fi night!', '2025-01-20 19:30:00', 15),
(3, 2, 'Comedy Night', 'Need a good laugh? Join us!', '2025-01-18 21:00:00', 8);

-- insert event participants
insert into event_participant (event_id, user_id) values
(1, 2), (1, 3), (1, 4), (2, 1), (2, 4), (2, 5), (3, 1), (3, 2);

-- insert friendships
insert into friendship (user1_id, user2_id, status) values
(1, 2, 'accepted'), (1, 3, 'accepted'), (1, 4, 'pending'),
(2, 3, 'accepted'), (2, 5, 'accepted'), (3, 4, 'accepted');

-- insert messages
insert into message (sender_id, receiver_id, content, is_read) values
(1, 2, 'Hey Bob, did you watch The Last Adventure yet?', true),
(2, 1, 'Yes! It was amazing. We should discuss it.', true),
(1, 3, 'Carol, join our watch party this weekend!', true),
(3, 1, 'Sure Alice, count me in!', false);

-- insert notifications
insert into notification (user_id, type, message, reference_id, is_seen) values
(1, 'friend_request', 'Bob Smith accepted your friend request', 2, false),
(1, 'comment', 'Carol Davis commented on your post', 1, false),
(2, 'message', 'Alice Johnson sent you a message', 1, true);

-- insert audit logs
insert into auditlog (admin_id, operation, target_table, target_record_id) values
(1, 'ADD_MOVIE', 'movie', 1),
(1, 'ADD_MOVIE', 'movie', 2),
(2, 'DELETE_REVIEW', 'review', 3);

-- insert restricted words
insert into restricted_word (word) values
('spam'), ('inappropriate'), ('offensive');

select 'schema and sample data created successfully!' as status;
