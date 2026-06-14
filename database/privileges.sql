-- movie community management system
-- user roles and privileges (grant/revoke)

use movie_community;

-- note: run these commands as root user
-- create database users if they don't exist

-- drop existing users (if any)
drop user if exists 'movie_admin'@'localhost';
drop user if exists 'movie_user'@'localhost';

-- create admin user with full access
create user 'movie_admin'@'localhost' identified by 'admin123';

-- create regular user with limited access
create user 'movie_user'@'localhost' identified by 'user123';

-- grant all privileges to admin
grant all privileges on movie_community.* to 'movie_admin'@'localhost';

-- grant select on all tables to regular user
grant select on movie_community.user to 'movie_user'@'localhost';
grant select on movie_community.movie to 'movie_user'@'localhost';
grant select on movie_community.genre to 'movie_user'@'localhost';
grant select on movie_community.review to 'movie_user'@'localhost';
grant select on movie_community.post to 'movie_user'@'localhost';
grant select on movie_community.comment to 'movie_user'@'localhost';
grant select on movie_community.event to 'movie_user'@'localhost';

-- grant insert/update/delete on user's own data tables
grant select, insert, update, delete on movie_community.watchlist to 'movie_user'@'localhost';
grant select, insert, update, delete on movie_community.review to 'movie_user'@'localhost';
grant select, insert, delete on movie_community.post to 'movie_user'@'localhost';
grant select, insert, delete on movie_community.comment to 'movie_user'@'localhost';
grant select, insert, delete on movie_community.post_like to 'movie_user'@'localhost';
grant select, insert, delete on movie_community.event_participant to 'movie_user'@'localhost';
grant select, insert, update on movie_community.friendship to 'movie_user'@'localhost';
grant select, insert, update on movie_community.message to 'movie_user'@'localhost';
grant select, update on movie_community.notification to 'movie_user'@'localhost';

-- grant execute on procedures to regular user
grant execute on procedure movie_community.sp_add_review to 'movie_user'@'localhost';
grant execute on procedure movie_community.sp_update_watchlist to 'movie_user'@'localhost';
grant execute on procedure movie_community.sp_send_friend_request to 'movie_user'@'localhost';
grant execute on procedure movie_community.sp_send_message to 'movie_user'@'localhost';
grant execute on procedure movie_community.sp_add_post to 'movie_user'@'localhost';
grant execute on procedure movie_community.sp_join_event to 'movie_user'@'localhost';

-- grant select on views
grant select on movie_community.vw_top_movies_by_views to 'movie_user'@'localhost';
grant select on movie_community.vw_top_movies_by_rating to 'movie_user'@'localhost';
grant select on movie_community.vw_movie_details to 'movie_user'@'localhost';
grant select on movie_community.vw_upcoming_events to 'movie_user'@'localhost';
grant select on movie_community.vw_recent_reviews to 'movie_user'@'localhost';

-- apply changes
flush privileges;

-- to revoke privileges (example):
-- revoke delete on movie_community.review from 'movie_user'@'localhost';

-- to show grants for a user:
-- show grants for 'movie_user'@'localhost';

select 'user roles and privileges configured!' as status;
