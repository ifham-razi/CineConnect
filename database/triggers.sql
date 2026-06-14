-- movie community management system
-- triggers

use movie_community;

-- trigger: update movie rating after review insert
delimiter //
create trigger trg_review_after_insert
after insert on review
for each row
begin
    declare new_avg decimal(3,2);
    
    select avg(rating) into new_avg
    from review
    where movie_id = new.movie_id;
    
    update movie 
    set average_rating = ifnull(new_avg, 0.00)
    where movie_id = new.movie_id;
end //
delimiter ;

-- trigger: update movie rating after review update
delimiter //
create trigger trg_review_after_update
after update on review
for each row
begin
    declare new_avg decimal(3,2);
    
    select avg(rating) into new_avg
    from review
    where movie_id = new.movie_id;
    
    update movie 
    set average_rating = ifnull(new_avg, 0.00)
    where movie_id = new.movie_id;
end //
delimiter ;

-- trigger: update movie rating after review delete
delimiter //
create trigger trg_review_after_delete
after delete on review
for each row
begin
    declare new_avg decimal(3,2);
    
    select avg(rating) into new_avg
    from review
    where movie_id = old.movie_id;
    
    update movie 
    set average_rating = ifnull(new_avg, 0.00)
    where movie_id = old.movie_id;
end //
delimiter ;

-- trigger: increment view count when watchlist completed
delimiter //
create trigger trg_watchlist_after_update
after update on watchlist
for each row
begin
    if new.status = 'completed' and old.status != 'completed' then
        update movie 
        set view_count = view_count + 1
        where movie_id = new.movie_id;
    end if;
end //
delimiter ;

-- trigger: increment view count on new completed entry
delimiter //
create trigger trg_watchlist_after_insert
after insert on watchlist
for each row
begin
    if new.status = 'completed' then
        update movie 
        set view_count = view_count + 1
        where movie_id = new.movie_id;
    end if;
end //
delimiter ;

-- trigger: notify on new comment
delimiter //
create trigger trg_comment_after_insert
after insert on comment
for each row
begin
    declare post_author_id int;
    
    select user_id into post_author_id
    from post where post_id = new.post_id;
    
    if post_author_id != new.user_id then
        insert into notification (user_id, type, message, reference_id)
        values (post_author_id, 'comment', 'someone commented on your post', new.post_id);
    end if;
end //
delimiter ;

-- trigger: notify on post like
delimiter //
create trigger trg_post_like_after_insert
after insert on post_like
for each row
begin
    declare post_author_id int;
    
    select user_id into post_author_id
    from post where post_id = new.post_id;
    
    if post_author_id != new.user_id then
        insert into notification (user_id, type, message, reference_id)
        values (post_author_id, 'like', 'someone liked your post', new.post_id);
    end if;
end //
delimiter ;

-- trigger: notify host when someone joins event
delimiter //
create trigger trg_event_participant_after_insert
after insert on event_participant
for each row
begin
    declare event_host_id int;
    
    select host_id into event_host_id
    from event where event_id = new.event_id;
    
    if event_host_id != new.user_id then
        insert into notification (user_id, type, message, reference_id)
        values (event_host_id, 'event_join', 'someone joined your event', new.event_id);
    end if;
end //
delimiter ;

-- trigger: prevent self friendship
delimiter //
create trigger trg_friendship_before_insert
before insert on friendship
for each row
begin
    if new.user1_id = new.user2_id then
        signal sqlstate '45000'
        set message_text = 'cannot create friendship with yourself';
    end if;
    
    if new.user1_id > new.user2_id then
        signal sqlstate '45000'
        set message_text = 'user1_id must be less than user2_id';
    end if;
end //
delimiter ;

-- trigger: prevent host joining own event
delimiter //
create trigger trg_event_participant_before_insert
before insert on event_participant
for each row
begin
    declare event_host_id int;
    
    select host_id into event_host_id
    from event where event_id = new.event_id;
    
    if event_host_id = new.user_id then
        signal sqlstate '45000'
        set message_text = 'host cannot join their own event';
    end if;
end //
delimiter ;

select 'all triggers created successfully!' as status;
