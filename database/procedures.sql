-- movie community management system
-- stored procedures

use movie_community;

-- procedure: update movie average rating
delimiter //
create procedure sp_update_movie_rating(in p_movie_id int)
begin
    declare new_avg decimal(3,2);
    
    select avg(rating) into new_avg
    from review
    where movie_id = p_movie_id;
    
    update movie 
    set average_rating = ifnull(new_avg, 0.00)
    where movie_id = p_movie_id;
end //
delimiter ;

-- procedure: add review
delimiter //
create procedure sp_add_review(
    in p_user_id int,
    in p_movie_id int,
    in p_rating int,
    in p_review_text text
)
begin
    declare existing int default 0;
    
    select count(*) into existing
    from review
    where user_id = p_user_id and movie_id = p_movie_id;
    
    if existing > 0 then
        signal sqlstate '45000'
        set message_text = 'user has already reviewed this movie';
    else
        insert into review (user_id, movie_id, rating, review_text)
        values (p_user_id, p_movie_id, p_rating, p_review_text);
        
        call sp_update_movie_rating(p_movie_id);
    end if;
end //
delimiter ;

-- procedure: update watchlist status
delimiter //
create procedure sp_update_watchlist(
    in p_user_id int,
    in p_movie_id int,
    in p_status varchar(20)
)
begin
    insert into watchlist (user_id, movie_id, status)
    values (p_user_id, p_movie_id, p_status)
    on duplicate key update status = p_status;
    
    if p_status = 'completed' then
        update movie 
        set view_count = view_count + 1
        where movie_id = p_movie_id;
    end if;
end //
delimiter ;

-- procedure: send friend request
delimiter //
create procedure sp_send_friend_request(
    in p_sender_id int,
    in p_receiver_id int
)
begin
    declare smaller_id int;
    declare larger_id int;
    declare existing int default 0;
    
    if p_sender_id = p_receiver_id then
        signal sqlstate '45000'
        set message_text = 'cannot send friend request to yourself';
    end if;
    
    if p_sender_id < p_receiver_id then
        set smaller_id = p_sender_id;
        set larger_id = p_receiver_id;
    else
        set smaller_id = p_receiver_id;
        set larger_id = p_sender_id;
    end if;
    
    select count(*) into existing
    from friendship
    where user1_id = smaller_id and user2_id = larger_id;
    
    if existing > 0 then
        signal sqlstate '45000'
        set message_text = 'friendship request already exists';
    else
        insert into friendship (user1_id, user2_id, status)
        values (smaller_id, larger_id, 'pending');
        
        insert into notification (user_id, type, message, reference_id)
        values (p_receiver_id, 'friend_request', 'you have a new friend request', p_sender_id);
    end if;
end //
delimiter ;

-- procedure: respond to friend request
delimiter //
create procedure sp_respond_friend_request(
    in p_user_id int,
    in p_friend_id int,
    in p_response varchar(20)
)
begin
    declare smaller_id int;
    declare larger_id int;
    
    if p_user_id < p_friend_id then
        set smaller_id = p_user_id;
        set larger_id = p_friend_id;
    else
        set smaller_id = p_friend_id;
        set larger_id = p_user_id;
    end if;
    
    update friendship 
    set status = p_response
    where user1_id = smaller_id and user2_id = larger_id and status = 'pending';
end //
delimiter ;

-- procedure: create event (with overlap check)
delimiter //
create procedure sp_create_event(
    in p_host_id int,
    in p_movie_id int,
    in p_title varchar(255),
    in p_description text,
    in p_scheduled_time datetime,
    in p_capacity int
)
begin
    declare overlap_count int default 0;
    
    -- check if host already has an event at this time (within 2 hour window)
    select count(*) into overlap_count
    from event e
    where e.host_id = p_host_id
      and abs(timestampdiff(hour, e.scheduled_time, p_scheduled_time)) < 2;
    
    -- also check events host is participating in
    select overlap_count + count(*) into overlap_count
    from event e
    join event_participant ep on e.event_id = ep.event_id
    where ep.user_id = p_host_id
      and abs(timestampdiff(hour, e.scheduled_time, p_scheduled_time)) < 2;
    
    if overlap_count > 0 then
        signal sqlstate '45000'
        set message_text = 'you already have an event scheduled at this time';
    else
        insert into event (host_id, movie_id, title, description, scheduled_time, capacity)
        values (p_host_id, p_movie_id, p_title, p_description, p_scheduled_time, p_capacity);
        
        select last_insert_id() as event_id;
    end if;
end //
delimiter ;

-- procedure: join event (with overlap check)
delimiter //
create procedure sp_join_event(
    in p_user_id int,
    in p_event_id int
)
begin
    declare current_count int;
    declare max_capacity int;
    declare event_time datetime;
    declare overlap_count int default 0;
    
    -- get event capacity
    select capacity into max_capacity
    from event where event_id = p_event_id;
    
    -- get current participant count
    select count(*) into current_count
    from event_participant where event_id = p_event_id;
    
    -- get the scheduled time of the event user wants to join
    select scheduled_time into event_time
    from event where event_id = p_event_id;
    
    -- check if user already has an event at the same time (within 2 hour window)
    select count(*) into overlap_count
    from event e
    join event_participant ep on e.event_id = ep.event_id
    where ep.user_id = p_user_id
      and abs(timestampdiff(hour, e.scheduled_time, event_time)) < 2;
    
    -- also check events user is hosting
    select overlap_count + count(*) into overlap_count
    from event e
    where e.host_id = p_user_id
      and abs(timestampdiff(hour, e.scheduled_time, event_time)) < 2;
    
    if current_count >= max_capacity then
        signal sqlstate '45000'
        set message_text = 'event is at full capacity';
    elseif overlap_count > 0 then
        signal sqlstate '45000'
        set message_text = 'you already have an event scheduled at this time';
    else
        insert into event_participant (event_id, user_id)
        values (p_event_id, p_user_id);
    end if;
end //
delimiter ;

-- procedure: send message
delimiter //
create procedure sp_send_message(
    in p_sender_id int,
    in p_receiver_id int,
    in p_content text
)
begin
    declare are_friends int default 0;
    declare smaller_id int;
    declare larger_id int;
    
    if p_sender_id < p_receiver_id then
        set smaller_id = p_sender_id;
        set larger_id = p_receiver_id;
    else
        set smaller_id = p_receiver_id;
        set larger_id = p_sender_id;
    end if;
    
    select count(*) into are_friends
    from friendship
    where user1_id = smaller_id and user2_id = larger_id and status = 'accepted';
    
    if are_friends = 0 then
        signal sqlstate '45000'
        set message_text = 'you can only message friends';
    else
        insert into message (sender_id, receiver_id, content)
        values (p_sender_id, p_receiver_id, p_content);
    end if;
end //
delimiter ;

-- procedure: add post
delimiter //
create procedure sp_add_post(
    in p_user_id int,
    in p_movie_id int,
    in p_content text
)
begin
    declare has_bad_word int default 0;
    
    select count(*) into has_bad_word
    from restricted_word
    where lower(p_content) like concat('%', lower(word), '%');
    
    if has_bad_word > 0 then
        signal sqlstate '45000'
        set message_text = 'post contains restricted content';
    else
        insert into post (user_id, movie_id, content)
        values (p_user_id, p_movie_id, p_content);
        
        select last_insert_id() as post_id;
    end if;
end //
delimiter ;

-- procedure: get user stats
delimiter //
create procedure sp_get_user_stats(in p_user_id int)
begin
    select 
        u.name,
        u.email,
        u.registration_date,
        (select count(*) from watchlist where user_id = p_user_id and status = 'completed') as movies_watched,
        (select count(*) from review where user_id = p_user_id) as reviews_written,
        (select count(*) from post where user_id = p_user_id) as posts_created,
        (select count(*) from event where host_id = p_user_id) as events_hosted,
        (select count(*) from friendship f 
         where (f.user1_id = p_user_id or f.user2_id = p_user_id) and f.status = 'accepted') as friend_count
    from user u
    where u.user_id = p_user_id;
end //
delimiter ;

-- procedure: get movie recommendations
delimiter //
create procedure sp_get_recommendations(in p_user_id int)
begin
    select m.movie_id, m.title, m.synopsis, m.release_year, 
           m.poster_url, m.average_rating, m.view_count
    from movie m
    where m.movie_id not in (
        select movie_id from watchlist 
        where user_id = p_user_id and status = 'completed'
    )
    order by m.average_rating desc, m.view_count desc
    limit 10;
end //
delimiter ;

-- procedure: get trending movies
delimiter //
create procedure sp_get_trending()
begin
    select m.movie_id, m.title, m.poster_url, m.average_rating, m.view_count
    from movie m
    order by m.view_count desc
    limit 10;
end //
delimiter ;

-- procedure: get friend-based movie recommendations
-- recommends movies that user's friends have watched and rated highly
delimiter //
create procedure sp_get_friend_recommendations(in p_user_id int)
begin
    select distinct m.movie_id, m.title, m.synopsis, m.release_year, 
           m.poster_url, m.average_rating, m.view_count,
           count(distinct r.user_id) as friends_who_liked
    from movie m
    -- get movies reviewed by friends with high ratings
    join review r on m.movie_id = r.movie_id and r.rating >= 7
    -- join with friendships where user is involved
    join friendship f on (
        (f.user1_id = p_user_id and f.user2_id = r.user_id) or
        (f.user2_id = p_user_id and f.user1_id = r.user_id)
    ) and f.status = 'accepted'
    -- exclude movies user has already completed
    where m.movie_id not in (
        select movie_id from watchlist 
        where user_id = p_user_id and status = 'completed'
    )
    group by m.movie_id
    order by friends_who_liked desc, m.average_rating desc
    limit 10;
end //
delimiter ;

-- procedure: complete event and update participants' watchlists
-- marks the event movie as completed for all participants
delimiter //
create procedure sp_complete_event(in p_event_id int)
begin
    declare v_movie_id int;
    
    -- get the movie for this event
    select movie_id into v_movie_id
    from event where event_id = p_event_id;
    
    -- update watchlist for all participants (add or update to completed)
    insert into watchlist (user_id, movie_id, status)
    select ep.user_id, v_movie_id, 'completed'
    from event_participant ep
    where ep.event_id = p_event_id
    on duplicate key update status = 'completed';
    
    -- also update for the host
    insert into watchlist (user_id, movie_id, status)
    select e.host_id, v_movie_id, 'completed'
    from event e
    where e.event_id = p_event_id
    on duplicate key update status = 'completed';
    
    -- notify participants that the event was completed
    insert into notification (user_id, type, message, reference_id)
    select ep.user_id, 'event_completed', 
           concat('watch party completed! ', (select title from movie where movie_id = v_movie_id), ' added to your watched list'),
           p_event_id
    from event_participant ep
    where ep.event_id = p_event_id;
end //
delimiter ;

-- procedure: check event time overlap for a user
delimiter //
create procedure sp_check_event_overlap(
    in p_user_id int,
    in p_scheduled_time datetime,
    out p_has_overlap boolean
)
begin
    declare overlap_count int default 0;
    
    -- check participating events
    select count(*) into overlap_count
    from event e
    join event_participant ep on e.event_id = ep.event_id
    where ep.user_id = p_user_id
      and abs(timestampdiff(hour, e.scheduled_time, p_scheduled_time)) < 2;
    
    -- check hosting events
    select overlap_count + count(*) into overlap_count
    from event e
    where e.host_id = p_user_id
      and abs(timestampdiff(hour, e.scheduled_time, p_scheduled_time)) < 2;
    
    set p_has_overlap = (overlap_count > 0);
end //
delimiter ;

select 'all stored procedures created successfully!' as status;
