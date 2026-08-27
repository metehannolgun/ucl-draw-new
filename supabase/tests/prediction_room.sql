begin;
do $$ begin
  if (select count(*) from public.matches) <> 16 then raise exception 'Expected 16 matches'; end if;
  if not exists(select 1 from pg_proc where proname='join_room') then raise exception 'join_room missing'; end if;
  if not exists(select 1 from pg_proc where proname='submit_predictions') then raise exception 'submit_predictions missing'; end if;
  begin
    insert into public.predictions(room_id,user_id,match_id,predicted_points) values(gen_random_uuid(),gen_random_uuid(),'gs-barcelona-home',2);
    raise exception 'Invalid points accepted';
  exception when check_violation then null; end;
end $$;
rollback;
