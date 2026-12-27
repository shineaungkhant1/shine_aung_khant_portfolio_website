-- Older Hibernate mappings stored category as an enum or a check limited to
-- Streaming/Commerce/Education/Delivery. Custom names such as Connectivity
-- then fail on save even after categories became a managed list.
do $$
declare
  constraint_name text;
  column_type text;
begin
  for constraint_name in
    select con.conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace nsp on nsp.oid = rel.relnamespace
    where nsp.nspname = 'public'
      and rel.relname = 'projects'
      and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ilike '%category%'
  loop
    execute format('alter table projects drop constraint %I', constraint_name);
  end loop;

  select data_type
    into column_type
  from information_schema.columns
  where table_schema = 'public'
    and table_name = 'projects'
    and column_name = 'category';

  if column_type is null then
    raise exception 'projects.category is missing';
  end if;

  if column_type = 'USER-DEFINED' then
    alter table projects
      alter column category type varchar(255)
      using category::text;
  end if;
end $$;
