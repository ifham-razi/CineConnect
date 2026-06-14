-- movie community management system
-- user defined functions

use movie_community;

-- function: get friend count for user
delimiter //
create function fn_get_friend_count(p_user_id int)
returns int
deterministic
reads sql data
begin
    declare friend_count int default 0;
    
    select count(*) into friend_count
    from friendship
    where (user1_id = p_user_id or user2_id = p_user_id) 
      and status = 'accepted';
    
    return friend_count;
end //
delimiter ;

-- function: get movies watched count
delimiter //
create function fn_get_movies_watched(p_user_id int)
returns int
deterministic
reads sql data
begin
    declare watched_count int default 0;
    
    select count(*) into watched_count
    from watchlist
    where user_id = p_user_id and status = 'completed';
    
    return watched_count;
end //
delimiter ;

-- function: check if users are friends
delimiter //
create function fn_are_friends(p_user1_id int, p_user2_id int)
returns boolean
deterministic
reads sql data
begin
    declare are_friends int default 0;
    declare smaller_id int;
    declare larger_id int;
    
    if p_user1_id < p_user2_id then
        set smaller_id = p_user1_id;
        set larger_id = p_user2_id;
    else
        set smaller_id = p_user2_id;
        set larger_id = p_user1_id;
    end if;
    
    select count(*) into are_friends
    from friendship
    where user1_id = smaller_id and user2_id = larger_id and status = 'accepted';
    
    return are_friends > 0;
end //
delimiter ;

-- function: get movie genres as string
delimiter //
create function fn_get_movie_genres(p_movie_id int)
returns varchar(500)
deterministic
reads sql data
begin
    declare genre_list varchar(500) default '';
    
    select group_concat(g.genre_name separator ', ')
    into genre_list
    from movie_genre mg
    join genre g on mg.genre_id = g.genre_id
    where mg.movie_id = p_movie_id;
    
    return ifnull(genre_list, '');
end //
delimiter ;

-- function: calculate user activity score
delimiter //
create function fn_user_activity_score(p_user_id int)
returns int
deterministic
reads sql data
begin
    declare score int default 0;
    declare posts_count int default 0;
    declare comments_count int default 0;
    declare reviews_count int default 0;
    
    select count(*) into posts_count from post where user_id = p_user_id;
    select count(*) into comments_count from comment where user_id = p_user_id;
    select count(*) into reviews_count from review where user_id = p_user_id;
    
    set score = (reviews_count * 3) + (posts_count * 2) + comments_count;
    
    return score;
end //
delimiter ;

-- function: get event spots available
delimiter //
create function fn_event_spots_available(p_event_id int)
returns int
deterministic
reads sql data
begin
    declare max_capacity int default 0;
    declare current_count int default 0;
    
    select capacity into max_capacity
    from event where event_id = p_event_id;
    
    select count(*) into current_count
    from event_participant where event_id = p_event_id;
    
    return max_capacity - current_count;
end //
delimiter ;

-- function: get unread message count
delimiter //
create function fn_unread_messages(p_user_id int)
returns int
deterministic
reads sql data
begin
    declare unread int default 0;
    
    select count(*) into unread
    from message
    where receiver_id = p_user_id and is_read = false;
    
    return unread;
end //
delimiter ;

-- function: get unread notification count
delimiter //
create function fn_unread_notifications(p_user_id int)
returns int
deterministic
reads sql data
begin
    declare unread int default 0;
    
    select count(*) into unread
    from notification
    where user_id = p_user_id and is_seen = false;
    
    return unread;
end //
delimiter ;

-- function: check if user can review movie
delimiter //
create function fn_can_review_movie(p_user_id int, p_movie_id int)
returns boolean
deterministic
reads sql data
begin
    declare has_reviewed int default 0;
    
    select count(*) into has_reviewed
    from review
    where user_id = p_user_id and movie_id = p_movie_id;
    
    return has_reviewed = 0;
end //
delimiter ;

-- function: get days since registration
delimiter //
create function fn_member_days(p_user_id int)
returns int
deterministic
reads sql data
begin
    declare reg_date datetime;
    declare days_count int default 0;
    
    select registration_date into reg_date
    from user where user_id = p_user_id;
    
    if reg_date is not null then
        set days_count = datediff(now(), reg_date);
    end if;
    
    return days_count;
end //
delimiter ;

select 'all functions created successfully!' as status;
