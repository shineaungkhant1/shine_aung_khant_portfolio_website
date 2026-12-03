alter table profile add column photo varchar(400);

alter table projects add column active boolean not null default true;

alter table experience add column active boolean not null default true;

alter table education add column active boolean not null default true;

alter table certifications add column active boolean not null default true;
