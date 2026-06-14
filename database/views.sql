-- movie community management system
-- views for reports

use movie_community;

-- view: top movies by view count
create view vw_top_movies_by_views as
select 
    m.movie_id,
    m.title,
    m.release_year,
    m.average_rating,
    m.view_count,
    count(r.review_id) as total_reviews
from movie m
left join review r on m.movie_id = r.movie_id
group by m.movie_id
order by m.view_count desc
limit 10;

-- view: top movies by rating
create view vw_top_movies_by_rating as
select 
    m.movie_id,
    m.title,
    m.release_year,
    m.average_rating,
    m.view_count,
    count(r.review_id) as total_reviews
from movie m
left join review r on m.movie_id = r.movie_id
group by m.movie_id
having count(r.review_id) > 0
order by m.average_rating desc
limit 10;

-- view: most active users
create view vw_most_active_users as
select 
    u.user_id,
    u.name,
    u.email,
    count(distinct p.post_id) as posts_count,
    count(distinct c.comment_id) as comments_count,
    count(distinct r.review_id) as reviews_count
from user u
left join post p on u.user_id = p.user_id
left join comment c on u.user_id = c.user_id
left join review r on u.user_id = r.user_id
group by u.user_id
order by (count(distinct p.post_id) + count(distinct c.comment_id) + count(distinct r.review_id)) desc
limit 10;

-- view: popular discussion forums by movie
create view vw_popular_forums as
select 
    m.movie_id,
    m.title as movie_title,
    count(distinct p.post_id) as total_posts,
    count(distinct c.comment_id) as total_comments
from movie m
left join post p on m.movie_id = p.movie_id
left join comment c on p.post_id = c.post_id
group by m.movie_id
having count(distinct p.post_id) > 0
order by total_posts desc
limit 10;

-- view: movie details with genres
create view vw_movie_details as
select 
    m.movie_id,
    m.title,
    m.synopsis,
    m.release_year,
    m.poster_url,
    m.average_rating,
    m.view_count,
    group_concat(g.genre_name separator ', ') as genres
from movie m
left join movie_genre mg on m.movie_id = mg.movie_id
left join genre g on mg.genre_id = g.genre_id
group by m.movie_id;

-- view: upcoming events
create view vw_upcoming_events as
select 
    e.event_id,
    e.title as event_title,
    e.description,
    e.scheduled_time,
    e.capacity,
    m.movie_id,
    m.title as movie_title,
    u.user_id as host_id,
    u.name as host_name,
    count(ep.user_id) as participants_count
from event e
join movie m on e.movie_id = m.movie_id
join user u on e.host_id = u.user_id
left join event_participant ep on e.event_id = ep.event_id
where e.scheduled_time > now()
group by e.event_id
order by e.scheduled_time;

-- view: recent reviews
create view vw_recent_reviews as
select 
    r.review_id,
    r.rating,
    r.review_text,
    r.created_at,
    u.user_id,
    u.name as reviewer_name,
    m.movie_id,
    m.title as movie_title
from review r
join user u on r.user_id = u.user_id
join movie m on r.movie_id = m.movie_id
order by r.created_at desc
limit 50;

-- view: user watchlist summary
create view vw_user_watchlist_summary as
select 
    u.user_id,
    u.name,
    count(case when w.status = 'to-watch' then 1 end) as to_watch_count,
    count(case when w.status = 'watching' then 1 end) as watching_count,
    count(case when w.status = 'completed' then 1 end) as completed_count
from user u
left join watchlist w on u.user_id = w.user_id
group by u.user_id;

-- view: audit log with admin names
create view vw_audit_log_summary as
select 
    al.log_id,
    a.admin_id,
    a.name as admin_name,
    al.operation,
    al.target_table,
    al.target_record_id,
    al.timestamp
from auditlog al
join admin a on al.admin_id = a.admin_id
order by al.timestamp desc;

-- view: friend count per user
create view vw_user_friends as
select 
    u.user_id,
    u.name,
    count(case when f.status = 'accepted' then 1 end) as friend_count
from user u
left join friendship f on u.user_id = f.user1_id or u.user_id = f.user2_id
group by u.user_id;

-- view: unread messages count
create view vw_unread_messages as
select 
    u.user_id,
    u.name,
    count(m.message_id) as unread_count
from user u
left join message m on u.user_id = m.receiver_id and m.is_read = false
group by u.user_id;

-- view: past events (event history)
create view vw_past_events as
select 
    e.event_id,
    e.title as event_title,
    e.description,
    e.scheduled_time,
    e.capacity,
    m.movie_id,
    m.title as movie_title,
    u.user_id as host_id,
    u.name as host_name,
    count(ep.user_id) as participants_count
from event e
join movie m on e.movie_id = m.movie_id
join user u on e.host_id = u.user_id
left join event_participant ep on e.event_id = ep.event_id
where e.scheduled_time <= now()
group by e.event_id
order by e.scheduled_time desc;

-- view: user event history (events attended)
create view vw_user_event_history as
select 
    ep.user_id,
    e.event_id,
    e.title as event_title,
    m.title as movie_title,
    m.movie_id,
    e.scheduled_time,
    u.name as host_name,
    case 
        when e.scheduled_time <= now() then 'attended'
        else 'upcoming'
    end as status
from event_participant ep
join event e on ep.event_id = e.event_id
join movie m on e.movie_id = m.movie_id
join user u on e.host_id = u.user_id
order by e.scheduled_time desc;

select 'all views created successfully!' as status;
